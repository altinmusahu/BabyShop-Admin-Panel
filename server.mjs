// Production server: serves `dist` and forwards `/api/*` to the .NET API (`API_URL`, read at start).
//
// Why a proxy: on Railway the admin and the API sit on two `*.up.railway.app` hosts, which browsers
// treat as two different sites (`up.railway.app` is a public suffix). The API's SameSite=Lax
// `access_token` cookie is then never sent on `fetch`, so every call after login answers 401.
// Through this proxy the browser only ever talks to the admin's own origin: the cookie is
// first-party, exactly as with the Vite proxy in development.
//
//   API_URL=https://babyshop-backend-production.up.railway.app PORT=3000 node server.mjs
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import http from 'node:http';
import https from 'node:https';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./dist/', import.meta.url));
const port = Number(process.env.PORT ?? 3000);

if (!process.env.API_URL) {
  console.error('API_URL is missing: set it to the origin of the .NET API.');
  process.exit(1);
}
// The proxy keeps the request path (`/api/…`), so the target is the API's origin without `/api`.
const api = new URL(process.env.API_URL.replace(/\/+$/, '').replace(/\/api$/, ''));
const transport = api.protocol === 'https:' ? https : http;

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

// Hop-by-hop headers belong to one connection and are not forwarded.
const hopByHop = new Set([
  'connection',
  'keep-alive',
  'proxy-connection',
  'transfer-encoding',
  'upgrade',
  'te',
  'trailer',
  'host',
]);

function forwardable(headers) {
  return Object.fromEntries(Object.entries(headers).filter(([name]) => !hopByHop.has(name)));
}

function proxy(request, response) {
  const upstream = transport.request(
    {
      protocol: api.protocol,
      hostname: api.hostname,
      port: api.port || undefined,
      method: request.method,
      path: request.url,
      headers: {
        ...forwardable(request.headers),
        host: api.host,
        'x-forwarded-host': request.headers.host ?? '',
        'x-forwarded-proto': 'https',
      },
    },
    (answer) => {
      // Set-Cookie comes back without a Domain, so the browser stores it for the admin's origin.
      response.writeHead(answer.statusCode ?? 502, forwardable(answer.headers));
      answer.pipe(response);
    },
  );

  upstream.on('error', (error) => {
    console.error(`API unreachable: ${error.message}`);
    if (!response.headersSent) {
      response.writeHead(502, { 'content-type': 'application/problem+json' });
    }
    response.end(JSON.stringify({ status: 502, title: 'Bad Gateway' }));
  });
  request.pipe(upstream);
}

async function file(path) {
  try {
    const info = await stat(path);
    return info.isFile() ? path : null;
  } catch {
    return null;
  }
}

async function serveStatic(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { allow: 'GET, HEAD' }).end();
    return;
  }

  const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://admin').pathname);
  const candidate = normalize(join(root, pathname));
  // `..` must never leave `dist`.
  const inside = candidate.startsWith(root) || `${candidate}${sep}` === root;
  const found = (inside && (await file(candidate))) || null;
  // Single-page app: every unknown path is a client route, answered with index.html.
  const path = found ?? join(root, 'index.html');
  const hashed = found !== null && pathname.startsWith('/assets/');

  response.writeHead(200, {
    'content-type': types[extname(path).toLowerCase()] ?? 'application/octet-stream',
    // Vite fingerprints /assets: cache them for good; always revalidate the rest.
    'cache-control': hashed ? 'public, max-age=31536000, immutable' : 'no-cache',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
  });
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  createReadStream(path).pipe(response);
}

http
  .createServer((request, response) => {
    if (request.url === '/api' || request.url?.startsWith('/api/')) {
      proxy(request, response);
      return;
    }
    serveStatic(request, response).catch((error) => {
      console.error(error);
      if (!response.headersSent) response.writeHead(500);
      response.end();
    });
  })
  .listen(port, '0.0.0.0', () => {
    console.log(`babyin admin on :${port}, /api → ${api.origin}`);
  });
