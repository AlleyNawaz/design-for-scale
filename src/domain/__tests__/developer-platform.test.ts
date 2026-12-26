import { describe, expect, it } from 'vitest';
import { listPublishedLessons } from '@/platform/catalog';
import { createPlatformRuntime } from '@/platform/runtime';
import { platformFetch } from '@/platform/router';
import { DesignForScaleClient } from '@/platform/sdk';
import { buildOpenApiDocument } from '@/platform/openapi';
import { DOCUMENTED_ROUTES } from '@/platform/routes';
import { verifyWebhookSignature } from '@/platform/webhooks';
import { assertSafeWebhookUrl } from '@/platform/webhook-url';

const OPERATOR = 'test-operator-secret';

function runtime(overrides: Parameters<typeof createPlatformRuntime>[0] = {}) {
  return createPlatformRuntime({
    mode: 'test',
    bootstrapSecret: OPERATOR,
    allowLoopbackWebhooks: true,
    sleep: async () => undefined,
    ...overrides,
  });
}

async function bootstrap(rt: ReturnType<typeof runtime>, userId: string, scopes?: string[]) {
  const response = await platformFetch(rt, '/api/v1/local/bootstrap', {
    method: 'POST',
    operatorSecret: OPERATOR,
    body: { userId, displayName: userId, ...(scopes ? { scopes } : {}) },
  });
  expect(response.status).toBe(201);
  return (response.json as { data: { secret: string; token: { id: string } } }).data;
}

describe('local developer platform API', () => {
  it('serves published curriculum without private learner fields', async () => {
    const rt = runtime();
    const health = await platformFetch(rt, '/api/v1/health');
    expect(health.status).toBe(200);
    expect(health.json).toMatchObject({ hostedProductionApi: false });

    const curriculum = await platformFetch(rt, '/api/v1/curriculum');
    expect(curriculum.status).toBe(200);
    expect((curriculum.json as { data: { publishedLessonCount: number } }).data.publishedLessonCount).toBe(135);

    const lessons = await platformFetch(rt, '/api/v1/lessons?page=1&pageSize=5');
    expect(lessons.status).toBe(200);
    const payload = lessons.json as { data: Array<{ id: string }>; pagination: { total: number; pageSize: number } };
    expect(payload.pagination.total).toBe(135);
    expect(payload.data).toHaveLength(5);
    expect(JSON.stringify(payload)).not.toMatch(/dfs-learning-v2|correctIndex|dfs-knowledge-v1/);

    const lesson = await platformFetch(rt, '/api/v1/lessons/LES-001');
    expect(lesson.status).toBe(200);
    const detail = lesson.json as { data: { quiz: Array<Record<string, unknown>>; id: string } };
    expect(detail.data.id).toBe('LES-001');
    expect(detail.data.quiz[0]).not.toHaveProperty('correctIndex');
    expect(detail.data.quiz[0]).not.toHaveProperty('explanation');

    const unpublished = await platformFetch(rt, '/api/v1/lessons/LES-133');
    expect(unpublished.status).toBe(404);
    const draftCase = await platformFetch(rt, '/api/v1/cases/ecs-draft-video-pipeline');
    expect(draftCase.status).toBe(404);
    const draftProject = await platformFetch(rt, '/api/v1/projects/stu-draft-video-pipeline');
    expect(draftProject.status).toBe(404);
  });

  it('rejects invalid pagination, filters, and unsupported versions', async () => {
    const rt = runtime();
    expect((await platformFetch(rt, '/api/v1/lessons?page=0')).status).toBe(400);
    expect((await platformFetch(rt, '/api/v1/lessons?pageSize=51')).status).toBe(400);
    expect((await platformFetch(rt, '/api/v1/lessons?sort=secret')).status).toBe(400);
    expect((await platformFetch(rt, '/api/v1/lessons?difficulty=Impossible')).status).toBe(400);
    const empty = await platformFetch(rt, '/api/v1/lessons?q=zzzz-no-such-lesson');
    expect(empty.status).toBe(200);
    expect((empty.json as { data: unknown[] }).data).toHaveLength(0);
    const version = await platformFetch(rt, '/api/v2/lessons');
    expect(version.status).toBe(404);
    expect((version.json as { error: { code: string } }).error.code).toBe('unsupported_api_version');
  });

  it('enforces token auth, scopes, expiry, revocation, and ownership', async () => {
    let now = Date.parse('2026-12-26T00:00:00.000Z');
    const rt = runtime({ now: () => now });
    const alice = await bootstrap(rt, 'learner-a');
    const bob = await bootstrap(rt, 'learner-b');

    expect((await platformFetch(rt, '/api/v1/me')).status).toBe(401);
    expect((await platformFetch(rt, '/api/v1/me', { token: 'dfs_pat_invalid' })).status).toBe(401);

    const me = await platformFetch(rt, '/api/v1/me', { token: alice.secret });
    expect(me.status).toBe(200);
    expect((me.json as { data: { id: string } }).data.id).toBe('learner-a');

    const created = await platformFetch(rt, '/api/v1/me/notes', {
      method: 'POST',
      token: alice.secret,
      body: { title: 'Cache note', body: 'Protect private cache keys.' },
    });
    expect(created.status).toBe(201);
    const noteId = (created.json as { data: { id: string } }).data.id;

    const stolen = await platformFetch(rt, `/api/v1/me/notes/${noteId}`, { token: bob.secret });
    expect(stolen.status).toBe(404);

    const limited = await platformFetch(rt, '/api/v1/me/tokens', {
      method: 'POST',
      token: alice.secret,
      body: { name: 'notes-reader', scopes: ['notes:read'] },
    });
    const readSecret = (limited.json as { data: { secret: string; token: { id: string } } }).data.secret;
    const denied = await platformFetch(rt, '/api/v1/me/notes', {
      method: 'POST',
      token: readSecret,
      body: { title: 'Nope', body: 'Should fail' },
    });
    expect(denied.status).toBe(403);

    const expiring = await platformFetch(rt, '/api/v1/me/tokens', {
      method: 'POST',
      token: alice.secret,
      body: { name: 'short', scopes: ['profile:read'], expiresInSeconds: 60 },
    });
    const expiringSecret = (expiring.json as { data: { secret: string } }).data.secret;
    now += 61_000;
    expect((await platformFetch(rt, '/api/v1/me', { token: expiringSecret })).status).toBe(401);

    const revokeId = (limited.json as { data: { token: { id: string } } }).data.token.id;
    expect((await platformFetch(rt, `/api/v1/me/tokens/${revokeId}`, { method: 'DELETE', token: alice.secret })).status).toBe(200);
    expect((await platformFetch(rt, '/api/v1/me/notes', { token: readSecret })).status).toBe(401);

    const stored = [...rt.store.tokens.values()];
    expect(stored.every((token) => !JSON.stringify(token).includes(alice.secret))).toBe(true);
    expect((await platformFetch(rt, '/api/v1/operator/metrics', { token: alice.secret })).status).toBe(401);
  });

  it('rate limits anonymous reads inside one process', async () => {
    const rt = runtime({ rateLimits: { anonymousPerMinute: 2 } });
    expect((await platformFetch(rt, '/api/v1/health', { ip: '10.0.0.8' })).status).toBe(200);
    expect((await platformFetch(rt, '/api/v1/health', { ip: '10.0.0.8' })).status).toBe(200);
    const blocked = await platformFetch(rt, '/api/v1/health', { ip: '10.0.0.8' });
    expect(blocked.status).toBe(429);
    expect(blocked.headers['retry-after']).toBeTruthy();
    expect(blocked.headers['x-ratelimit-limit']).toBe('2');
  });

  it('signs webhooks, retries, and records duplicate-safe event IDs', async () => {
    const received: Array<{ body: string; headers: Record<string, string> }> = [];
    let attempts = 0;
    const rt = runtime({
      fetchImpl: async (_url, init) => {
        attempts += 1;
        const headers = Object.fromEntries(new Headers(init?.headers).entries());
        received.push({ body: String(init?.body ?? ''), headers });
        if (attempts === 1) return new Response('fail', { status: 500 });
        return new Response('ok', { status: 200 });
      },
    });
    const alice = await bootstrap(rt, 'learner-a');
    const created = await platformFetch(rt, '/api/v1/me/webhooks', {
      method: 'POST',
      token: alice.secret,
      body: { url: 'http://127.0.0.1:9999/hook', events: ['learning.progress.updated'] },
    });
    expect(created.status).toBe(201);
    const secret = (created.json as { data: { secret: string; id: string } }).data.secret;
    const webhookId = (created.json as { data: { id: string } }).data.id;

    const progress = await platformFetch(rt, '/api/v1/me/progress', {
      method: 'POST',
      token: alice.secret,
      body: { lessonId: 'LES-001', status: 'completed' },
    });
    expect(progress.status).toBe(200);
    expect(attempts).toBe(2);
    expect(received).toHaveLength(2);
    expect(received[0].headers['x-dfs-webhook-id']).toBe(received[1].headers['x-dfs-webhook-id']);

    const valid = await verifyWebhookSignature({
      secret,
      timestamp: received[1].headers['x-dfs-webhook-timestamp'],
      rawBody: received[1].body,
      signatureHeader: received[1].headers['x-dfs-webhook-signature'],
      nowSeconds: Math.floor(rt.now() / 1000),
    });
    expect(valid).toBe(true);
    const invalid = await verifyWebhookSignature({
      secret,
      timestamp: received[1].headers['x-dfs-webhook-timestamp'],
      rawBody: received[1].body,
      signatureHeader: 'v1=deadbeef',
      nowSeconds: Math.floor(rt.now() / 1000),
    });
    expect(invalid).toBe(false);

    const deliveries = await platformFetch(rt, `/api/v1/me/webhooks/${webhookId}/deliveries`, { token: alice.secret });
    expect((deliveries.json as { data: Array<{ status: string; attempts: number }> }).data[0]).toMatchObject({
      status: 'delivered',
      attempts: 2,
    });
  });

  it('rejects unsafe webhook URLs and keeps GitHub disconnected', async () => {
    expect(() => assertSafeWebhookUrl('http://example.com/hook', false)).toThrow();
    expect(() => assertSafeWebhookUrl('https://127.0.0.1/hook', false)).toThrow();
    expect(() => assertSafeWebhookUrl('https://169.254.169.254/latest', false)).toThrow();
    const rt = runtime({
      fetchImpl: async () =>
        new Response(JSON.stringify({ full_name: 'octocat/Hello-World', private: false, html_url: 'https://github.com/octocat/Hello-World' }), {
          status: 200,
        }),
    });
    const integrations = await platformFetch(rt, '/api/v1/integrations');
    expect(integrations.json).toMatchObject({ data: [{ provider: 'github', connected: false }] });
    const repo = await platformFetch(rt, '/api/v1/github/repositories/octocat/Hello-World');
    expect(repo.status).toBe(200);
    expect((repo.json as { data: { verifiedImplementation: boolean } }).data.verifiedImplementation).toBe(false);
  });

  it('keeps OpenAPI aligned with implemented routes and published lesson count', async () => {
    const spec = buildOpenApiDocument();
    expect(Object.keys(spec.paths).sort()).toEqual([...new Set(DOCUMENTED_ROUTES.map((route) => route.path))].sort());
    expect(listPublishedLessons()).toHaveLength(135);
    const rt = runtime();
    const openapi = await platformFetch(rt, '/api/v1/openapi.json');
    expect(openapi.status).toBe(200);
    const started = Date.now();
    for (let i = 0; i < 20; i += 1) {
      await platformFetch(rt, '/api/v1/lessons?page=1&pageSize=20');
    }
    const elapsed = Date.now() - started;
    expect(elapsed).toBeGreaterThanOrEqual(0);
    expect(rt.store.metrics.requestCount).toBeGreaterThan(20);
  });

  it('lets the local SDK read lessons through an injected fetch', async () => {
    const rt = runtime();
    const client = new DesignForScaleClient({
      baseUrl: 'http://local.test',
      fetchImpl: async (input) => {
        const url = new URL(String(input));
        const response = await platformFetch(rt, `${url.pathname}${url.search}`);
        return new Response(JSON.stringify(response.json), { status: response.status });
      },
    });
    const payload = (await client.listLessons({ page: '1', pageSize: '2' })) as { data: unknown[] };
    expect(payload.data).toHaveLength(2);
  });
});
