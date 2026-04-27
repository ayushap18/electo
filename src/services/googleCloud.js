// @ts-check

import { publicGoogleServiceStatus } from './googleRegistry.js';

export const BIGQUERY_EVENT_SCHEMA = [
  { name: 'event_timestamp', type: 'TIMESTAMP', mode: 'REQUIRED', description: 'Server timestamp for the aggregate product event.' },
  { name: 'event_name', type: 'STRING', mode: 'REQUIRED', description: 'Low-cardinality event such as assistant_call or pwa_install_prompt.' },
  { name: 'jurisdiction', type: 'STRING', mode: 'NULLABLE', description: 'Selected jurisdiction ID, not a user address.' },
  { name: 'persona', type: 'STRING', mode: 'NULLABLE', description: 'Selected learning persona.' },
  { name: 'mode', type: 'STRING', mode: 'NULLABLE', description: 'local, gemini, demo, or error.' },
  { name: 'duration_ms', type: 'INTEGER', mode: 'NULLABLE', description: 'API duration in milliseconds.' },
  { name: 'status_code', type: 'INTEGER', mode: 'NULLABLE', description: 'HTTP status code.' },
  { name: 'cache_hit', type: 'BOOLEAN', mode: 'NULLABLE', description: 'Whether the response came from cache.' },
  { name: 'app_version', type: 'STRING', mode: 'NULLABLE', description: 'Application version string.' }
];

/** @param {unknown} value */
function safeString(value) {
  return String(value || '').replace(/[^a-zA-Z0-9_.:-]/g, '').slice(0, 80);
}

/**
 * Sanitizes an event before BigQuery export. The schema intentionally excludes raw
 * questions, names, addresses, phone numbers, party preferences, and vote choices.
 * @param {Record<string, unknown>} event
 */
export function sanitizeAnalyticsEvent(event = {}) {
  return {
    event_timestamp: typeof event.event_timestamp === 'string' ? event.event_timestamp : new Date().toISOString(),
    event_name: safeString(event.event_name || event.name || 'audit_event'),
    jurisdiction: safeString(event.jurisdiction),
    persona: safeString(event.persona),
    mode: safeString(event.mode),
    duration_ms: Number.isFinite(Number(event.duration_ms)) ? Math.max(0, Math.round(Number(event.duration_ms))) : null,
    status_code: Number.isFinite(Number(event.status_code)) ? Math.round(Number(event.status_code)) : null,
    cache_hit: typeof event.cache_hit === 'boolean' ? event.cache_hit : null,
    app_version: safeString(event.app_version || '1.2.0-final')
  };
}

/**
 * Builds the BigQuery insertAll request body with deterministic insert IDs.
 * @param {Record<string, unknown>[]} events
 */
export function buildBigQueryInsertRequest(events = []) {
  return {
    kind: 'bigquery#tableDataInsertAllRequest',
    skipInvalidRows: true,
    ignoreUnknownValues: false,
    rows: events.slice(0, 100).map((event, index) => ({
      insertId: `${Date.now()}-${index}-${safeString(event.event_name || event.name || 'event')}`,
      json: sanitizeAnalyticsEvent(event)
    }))
  };
}

/**
 * Exports aggregate product metrics to BigQuery when service-account or OAuth bearer
 * credentials are provided. Without credentials it returns a complete demo payload.
 * @param {{events?: Record<string, unknown>[], env?: NodeJS.ProcessEnv, timeoutMs?: number}} [options]
 */
export async function exportMetricsToBigQuery({ events = [], env = process.env, timeoutMs = 7000 } = {}) {
  const project = env.GOOGLE_CLOUD_PROJECT || '';
  const dataset = env.BIGQUERY_DATASET || '';
  const table = env.BIGQUERY_TABLE || '';
  const token = env.GOOGLE_CLOUD_ACCESS_TOKEN || '';
  const body = buildBigQueryInsertRequest(events.length ? events : [{ event_name: 'demo_bigquery_export', mode: 'demo' }]);

  if (!project || !dataset || !table || !token) {
    return {
      demo: true,
      configured: false,
      schema: BIGQUERY_EVENT_SCHEMA,
      requestPreview: body,
      message: 'Set GOOGLE_CLOUD_PROJECT, BIGQUERY_DATASET, BIGQUERY_TABLE, and GOOGLE_CLOUD_ACCESS_TOKEN to export aggregate metrics to BigQuery.'
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const url = `https://bigquery.googleapis.com/bigquery/v2/projects/${encodeURIComponent(project)}/datasets/${encodeURIComponent(dataset)}/tables/${encodeURIComponent(table)}/insertAll`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.insertErrors) {
      return { demo: false, configured: true, exported: false, status: response.status, error: 'BigQuery insertAll failed.', details: payload.insertErrors || payload.error || null };
    }
    return { demo: false, configured: true, exported: true, rows: body.rows.length };
  } catch (error) {
    return { demo: false, configured: true, exported: false, error: error instanceof Error ? error.message : 'BigQuery export failed.' };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Returns browser-safe Firebase config. It never returns service-account JSON,
 * private keys, OAuth refresh tokens, or admin credentials.
 * @param {{env?: NodeJS.ProcessEnv}} [options]
 */
export function getFirebaseClientConfig({ env = process.env } = {}) {
  const config = {
    apiKey: env.FIREBASE_WEB_API_KEY || '',
    authDomain: env.FIREBASE_AUTH_DOMAIN || '',
    projectId: env.FIREBASE_PROJECT_ID || '',
    appId: env.FIREBASE_APP_ID || '',
    measurementId: env.FIREBASE_MEASUREMENT_ID || ''
  };
  return {
    configured: Boolean(config.apiKey && config.projectId && config.appId),
    config: Object.fromEntries(Object.entries(config).filter(([, value]) => Boolean(value))),
    rulesFile: 'firestore.rules',
    indexesFile: 'firestore.indexes.json',
    privacyNote: 'Firebase is optional and limited to app hosting, consented preferences, or aggregate audit snapshots.'
  };
}

/**
 * Deployment metadata for a Google Cloud Functions proxy around the same Node handler.
 */
export function getCloudFunctionsSpec() {
  return {
    functionName: 'ballotguideHttp',
    runtime: 'nodejs20',
    entryPoint: 'ballotguideHttp',
    trigger: 'https',
    source: 'functions/index.js',
    preserves: ['security headers', 'input validation', 'rate limiting', 'server-side Google keys', 'demo fallback mode'],
    exampleDeploy: 'gcloud functions deploy ballotguideHttp --gen2 --runtime=nodejs20 --region=us-central1 --source=functions --entry-point=ballotguideHttp --trigger-http --allow-unauthenticated'
  };
}

/**
 * Invokes a configured Cloud Function webhook. Used for optional scheduled exports or
 * admin refresh workflows, not for ordinary voter questions.
 * @param {{payload?: Record<string, unknown>, env?: NodeJS.ProcessEnv, timeoutMs?: number}} [options]
 */
export async function invokeCloudFunction({ payload = {}, env = process.env, timeoutMs = 7000 } = {}) {
  const url = env.GOOGLE_CLOUD_FUNCTION_URL || '';
  const token = env.ADMIN_EXPORT_TOKEN || '';
  if (!url) {
    return { demo: true, invoked: false, spec: getCloudFunctionsSpec(), message: 'Set GOOGLE_CLOUD_FUNCTION_URL to invoke a deployed Cloud Function.' };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(token ? { 'x-admin-token': token } : {})
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    return { demo: false, invoked: response.ok, status: response.status };
  } catch (error) {
    return { demo: false, invoked: false, error: error instanceof Error ? error.message : 'Cloud Function invocation failed.' };
  } finally {
    clearTimeout(timer);
  }
}

export function googleCloudReadiness() {
  return {
    googleServices: publicGoogleServiceStatus(),
    bigQuerySchema: BIGQUERY_EVENT_SCHEMA,
    firebase: getFirebaseClientConfig(),
    cloudFunctions: getCloudFunctionsSpec()
  };
}
