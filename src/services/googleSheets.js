// @ts-check

const SHEETS_VALUES_ENDPOINT = 'https://sheets.googleapis.com/v4/spreadsheets';

/**
 * Fetches rows from a configured Google Sheet using the REST values.get endpoint.
 * @param {{spreadsheetId?: string, range?: string, apiKey?: string, timeoutMs?: number}} options Options.
 * @returns {Promise<{demo: boolean, values: unknown[][], range?: string, error?: string, message?: string}>} Sheet rows or demo guidance.
 */
export async function getSheetData({ spreadsheetId = process.env.GOOGLE_SHEETS_ID, range = process.env.GOOGLE_SHEETS_RANGE || 'Research!A1:F200', apiKey = process.env.GOOGLE_SHEETS_API_KEY, timeoutMs = 7000 } = {}) {
  if (!spreadsheetId || !apiKey) {
    return {
      demo: true,
      values: [],
      message: 'Set GOOGLE_SHEETS_API_KEY, GOOGLE_SHEETS_ID, and optionally GOOGLE_SHEETS_RANGE to load research or translation rows from Google Sheets.'
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const url = `${SHEETS_VALUES_ENDPOINT}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return { demo: false, values: [], error: `Google Sheets request failed with ${response.status}.` };
    const data = await response.json();
    return { demo: false, values: data.values || [], range: data.range || range };
  } catch (error) {
    return { demo: false, values: [], error: error instanceof Error ? error.message : 'Google Sheets request failed.' };
  } finally {
    clearTimeout(timer);
  }
}
