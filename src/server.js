import { createServer as createHttpServer } from 'node:http';
import { promises as fs } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { answerElectionQuestion, publicKnowledgeSnapshot } from './core/assistant.js';
import { loadEnvFile, getPort } from './config.js';
import { fetchVoterInfo, listCivicElections } from './services/civic.js';
import { buildDefaultCalendarLinks } from './services/calendar.js';
import { applySecurityHeaders, corsAllowed, sendJson, setCorsHeaders } from './utils/security.js';
import { createRateLimiter } from './utils/rateLimit.js';
import { validateAssistantInput, validateCivicInput } from './utils/validation.js';

loadEnvFile();

const __filename = fileURLToPath(import.meta.url);
const __dirname = resolve(__filename, '..');
const PUBLIC_DIR = resolve(__dirname, '../public');
const MAX_BODY_BYTES = 100 * 1024;

const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.webmanifest', 'application/manifest+json; charset=utf-8'],
  ['.svg', 'image/svg+xml; charset=utf-8'],
  ['.png', 'image/png'],
  ['.ico', 'image/x-icon']
]);

function readBody(req) {
  return new Promise((resolveBody, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request body too large.'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) return resolveBody({});
      try {
        resolveBody(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(Object.assign(new Error('Invalid JSON body.'), { statusCode: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function safeStaticPath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const requested = decoded === '/' ? '/index.html' : decoded;
  const fullPath = normalize(join(PUBLIC_DIR, requested));
  if (!fullPath.startsWith(PUBLIC_DIR)) return null;
  return fullPath;
}

async function serveStatic(req, res) {
  const fullPath = safeStaticPath(req.url || '/');
  if (!fullPath) return sendJson(res, 403, { error: 'Forbidden.' });

  try {
    const stat = await fs.stat(fullPath);
    if (!stat.isFile()) return sendJson(res, 404, { error: 'Not found.' });
    const extension = extname(fullPath);
    const contentType = contentTypes.get(extension) || 'application/octet-stream';
    const body = await fs.readFile(fullPath);
    res.writeHead(200, {
      'content-type': contentType,
      'cache-control': extension === '.html' ? 'no-store' : 'public, max-age=3600'
    });
    res.end(body);
  } catch {
    sendJson(res, 404, { error: 'Not found.' });
  }
}

function routeKey(req) {
  const url = new URL(req.url || '/', 'http://localhost');
  return { method: req.method || 'GET', pathname: url.pathname, searchParams: url.searchParams };
}

export function createServer({ rateLimiter = createRateLimiter() } = {}) {
  return createHttpServer(async (req, res) => {
    applySecurityHeaders(res);
    setCorsHeaders(req, res);

    if (!corsAllowed(req)) return sendJson(res, 403, { error: 'Origin is not allowed.' });
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const { method, pathname, searchParams } = routeKey(req);

    try {
      if (pathname.startsWith('/api/')) {
        const rate = rateLimiter(req);
        if (!rate.ok) {
          res.setHeader('Retry-After', String(rate.retryAfter));
          return sendJson(res, 429, { error: 'Too many requests. Please try again shortly.' });
        }
      }

      if (method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, {
          ok: true,
          name: 'election-process-assistant',
          googleServices: {
            gemini: Boolean(process.env.GEMINI_API_KEY),
            civicInformation: Boolean(process.env.GOOGLE_CIVIC_API_KEY),
            calendarLinks: true
          }
        });
      }

      if (method === 'GET' && pathname === '/api/knowledge') {
        return sendJson(res, 200, publicKnowledgeSnapshot());
      }

      if (method === 'POST' && pathname === '/api/assistant') {
        const body = await readBody(req);
        const validation = validateAssistantInput(body);
        if (!validation.ok) return sendJson(res, validation.status, { error: validation.error });
        const answer = await answerElectionQuestion(validation.data);
        return sendJson(res, 200, answer);
      }

      if (method === 'GET' && pathname === '/api/civic/elections') {
        const result = await listCivicElections();
        return sendJson(res, 200, result);
      }

      if (method === 'POST' && pathname === '/api/civic/voter-info') {
        const body = await readBody(req);
        const validation = validateCivicInput(body);
        if (!validation.ok) return sendJson(res, validation.status, { error: validation.error });
        const result = await fetchVoterInfo(validation.data);
        return sendJson(res, result.error ? 502 : 200, result);
      }

      if (method === 'GET' && pathname === '/api/calendar-links') {
        const electionDate = searchParams.get('electionDate') || '';
        return sendJson(res, 200, { calendarLinks: buildDefaultCalendarLinks(electionDate) });
      }

      if (pathname.startsWith('/api/')) {
        return sendJson(res, 404, { error: 'API route not found.' });
      }

      return serveStatic(req, res);
    } catch (error) {
      const status = error.statusCode || 500;
      return sendJson(res, status, { error: status === 500 ? 'Unexpected server error.' : error.message });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = getPort();
  createServer().listen(port, () => {
    console.log(`Election Process Assistant running on http://localhost:${port}`);
  });
}
