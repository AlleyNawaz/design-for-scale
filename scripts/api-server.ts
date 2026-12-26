import { createServer } from 'node:http';
import { randomSecret } from '../src/platform/crypto';
import { createPlatformRuntime } from '../src/platform/runtime';
import { handlePlatformRequest } from '../src/platform/router';

const port = Number(process.env.DFS_API_PORT ?? 8787);
const bootstrapSecret = process.env.DFS_LOCAL_BOOTSTRAP_SECRET || randomSecret('dfs_local');
const runtime = createPlatformRuntime({
  mode: 'local',
  allowLoopbackWebhooks: process.env.DFS_ALLOW_LOOPBACK_WEBHOOKS === '1',
  bootstrapSecret,
});

const allowedOrigins = new Set([
  'http://127.0.0.1:5173',
  'http://localhost:5173',
  'http://127.0.0.1:4173',
  'http://localhost:4173',
]);

const server = createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, X-DFS-Operator-Secret');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  }
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  const body = Buffer.concat(chunks).toString('utf8');
  const url = new URL(req.url ?? '/', `http://127.0.0.1:${port}`);
  const headers: Record<string, string> = {};
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') headers[key.toLowerCase()] = value;
  }

  const response = await handlePlatformRequest(runtime, {
    method: req.method ?? 'GET',
    path: url.pathname,
    query: url.searchParams,
    headers,
    body,
    ip: req.socket.remoteAddress ?? '127.0.0.1',
  });

  res.statusCode = response.status;
  for (const [key, value] of Object.entries(response.headers)) res.setHeader(key, value);
  res.end(response.body);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Design for Scale local API listening on http://127.0.0.1:${port}`);
  console.log('This process is local only. It is not a hosted production API.');
  if (!process.env.DFS_LOCAL_BOOTSTRAP_SECRET) {
    console.log('A one-time local operator secret was generated for this process. Set DFS_LOCAL_BOOTSTRAP_SECRET to reuse one.');
    console.log(bootstrapSecret);
  }
});
