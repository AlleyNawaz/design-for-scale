import {
  curriculumOverview,
  getPath,
  getPublicCase,
  getPublicLesson,
  getPublicProject,
  isPublishedLessonId,
  listCourses,
  listGlossary,
  listPaths,
  listPublishedCases,
  listPublishedLessons,
  listPublishedProjects,
  listTopics,
} from './catalog';
import { randomId, randomSecret, sha256Hex, timingSafeEqualHex, tokenPrefix } from './crypto';
import { ApiError, errorResponse, jsonResponse, parseJsonObject, requireString } from './errors';
import { fetchPublicGithubRepo, GITHUB_INTEGRATION_STATE } from './github';
import { buildOpenApiDocument } from './openapi';
import { compareText, paginate, parsePageQuery } from './pagination';
import type { PlatformRuntime } from './runtime';
import { progressKey } from './store';
import {
  API_SCOPES,
  WEBHOOK_EVENTS,
  type ApiScope,
  type PlatformRequest,
  type PlatformResponse,
  type TokenRecord,
  type WebhookEventName,
} from './types';
import { assertSafeWebhookUrl } from './webhook-url';
import { flushWebhookDeliveries } from './webhooks';

const MAX_BODY_BYTES = 32_768;
const PUBLISHED_LESSON_ID = /^LES-\d{3}$/;

interface AuthContext {
  token: TokenRecord;
  userId: string;
}

function header(request: PlatformRequest, name: string): string {
  return request.headers[name.toLowerCase()] ?? '';
}

function matchPath(pattern: string, path: string): Record<string, string> | null {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = path.split('/').filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < patternParts.length; i += 1) {
    const expected = patternParts[i];
    const actual = pathParts[i];
    if (expected.startsWith('{') && expected.endsWith('}')) {
      params[expected.slice(1, -1)] = decodeURIComponent(actual);
    } else if (expected !== actual) {
      return null;
    }
  }
  return params;
}

function rateHeaders(result: { limit: number; remaining: number; resetAt: number }): Record<string, string> {
  return {
    'x-ratelimit-limit': String(result.limit),
    'x-ratelimit-remaining': String(result.remaining),
    'x-ratelimit-reset': String(Math.ceil(result.resetAt / 1000)),
  };
}

function parseScopes(value: unknown): ApiScope[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new ApiError(400, 'validation_error', 'Request validation failed.', [
      { field: 'scopes', message: 'scopes must be a non-empty array.' },
    ]);
  }
  const scopes: ApiScope[] = [];
  for (const item of value) {
    if (typeof item !== 'string' || !API_SCOPES.includes(item as ApiScope)) {
      throw new ApiError(400, 'validation_error', 'Request validation failed.', [
        { field: 'scopes', message: `Unknown scope: ${String(item)}.` },
      ]);
    }
    if (!scopes.includes(item as ApiScope)) scopes.push(item as ApiScope);
  }
  return scopes;
}

async function authenticate(runtime: PlatformRuntime, request: PlatformRequest): Promise<AuthContext> {
  const authorization = header(request, 'authorization');
  if (!authorization.startsWith('Bearer ')) {
    runtime.store.metrics.authFailureCount += 1;
    throw new ApiError(401, 'unauthenticated', 'Provide a bearer personal access token.');
  }
  const secret = authorization.slice('Bearer '.length).trim();
  if (!secret.startsWith('dfs_pat_')) {
    runtime.store.metrics.authFailureCount += 1;
    throw new ApiError(401, 'invalid_token', 'The personal access token is invalid.');
  }
  const hash = await sha256Hex(secret);
  const tokenId = runtime.store.tokenHashes.get(hash);
  const token = tokenId ? runtime.store.tokens.get(tokenId) : undefined;
  if (!token || !timingSafeEqualHex(token.hash, hash)) {
    runtime.store.metrics.authFailureCount += 1;
    throw new ApiError(401, 'invalid_token', 'The personal access token is invalid.');
  }
  if (token.revokedAt) {
    runtime.store.metrics.authFailureCount += 1;
    throw new ApiError(401, 'token_revoked', 'The personal access token has been revoked.');
  }
  if (token.expiresAt && Date.parse(token.expiresAt) <= runtime.now()) {
    runtime.store.metrics.authFailureCount += 1;
    throw new ApiError(401, 'token_expired', 'The personal access token has expired.');
  }
  token.lastUsedAt = new Date(runtime.now()).toISOString();
  return { token, userId: token.userId };
}

function requireScope(auth: AuthContext, scope: ApiScope): void {
  if (!auth.token.scopes.includes(scope)) {
    throw new ApiError(403, 'insufficient_scope', `This token does not include the ${scope} scope.`);
  }
}

function requireOperator(runtime: PlatformRuntime, request: PlatformRequest): void {
  const provided = header(request, 'x-dfs-operator-secret');
  if (!runtime.bootstrapSecret || !provided || provided !== runtime.bootstrapSecret) {
    throw new ApiError(401, 'unauthenticated', 'Operator authentication is required.');
  }
}

function publicToken(token: TokenRecord) {
  return {
    id: token.id,
    name: token.name,
    prefix: token.prefix,
    scopes: token.scopes,
    createdAt: token.createdAt,
    expiresAt: token.expiresAt,
    revokedAt: token.revokedAt,
    lastUsedAt: token.lastUsedAt,
  };
}

async function issueToken(
  runtime: PlatformRuntime,
  userId: string,
  name: string,
  scopes: ApiScope[],
  expiresInSeconds: number | null,
) {
  const secret = randomSecret('dfs_pat');
  const nowIso = new Date(runtime.now()).toISOString();
  const token: TokenRecord = {
    id: randomId('tok'),
    userId,
    name,
    prefix: tokenPrefix(secret),
    hash: await sha256Hex(secret),
    scopes,
    createdAt: nowIso,
    expiresAt: expiresInSeconds ? new Date(runtime.now() + expiresInSeconds * 1000).toISOString() : null,
    revokedAt: null,
    lastUsedAt: null,
  };
  runtime.store.tokens.set(token.id, token);
  runtime.store.tokenHashes.set(token.hash, token.id);
  return { token: publicToken(token), secret };
}

function enqueueEvent(
  runtime: PlatformRuntime,
  userId: string,
  type: WebhookEventName,
  data: Record<string, string | number>,
) {
  runtime.store.outbox.push({
    id: randomId('evt'),
    userId,
    type,
    createdAt: new Date(runtime.now()).toISOString(),
    data,
    processed: false,
  });
}

function filterByQuery<T>(items: T[], q: string, fields: Array<(item: T) => string>): T[] {
  if (!q) return items;
  const needle = q.toLowerCase();
  return items.filter((item) => fields.some((field) => field(item).toLowerCase().includes(needle)));
}

async function routeRequest(
  runtime: PlatformRuntime,
  request: PlatformRequest,
  requestId: string,
): Promise<PlatformResponse> {
  const method = request.method.toUpperCase();
  const path = request.path.replace(/\/+$/, '') || '/';

  if (path.startsWith('/api/') && !path.startsWith('/api/v1/') && path !== '/api/v1') {
    throw new ApiError(404, 'unsupported_api_version', 'This API version is not supported. Use /api/v1.');
  }

  if (request.body.length > MAX_BODY_BYTES) {
    throw new ApiError(413, 'payload_too_large', 'Request body exceeds 32 KB.');
  }

  const contentType = header(request, 'content-type');
  if ((method === 'POST' || method === 'PATCH') && request.body && !contentType.includes('application/json')) {
    throw new ApiError(415, 'unsupported_media_type', 'Use Content-Type: application/json.');
  }

  const isWrite = method !== 'GET';
  const isSearch = Boolean(request.query.get('q'));
  const authHeader = header(request, 'authorization');
  const limit = path.startsWith('/api/v1/github/')
    ? runtime.rateLimits.githubPerMinute
    : path.includes('/tokens') && method === 'POST'
      ? runtime.rateLimits.tokenCreatePerMinute
      : path.includes('/webhooks')
        ? runtime.rateLimits.webhookPerMinute
        : isSearch
          ? runtime.rateLimits.searchPerMinute
          : isWrite
            ? runtime.rateLimits.writePerMinute
            : authHeader
              ? runtime.rateLimits.authenticatedPerMinute
              : runtime.rateLimits.anonymousPerMinute;
  const limitKey = `${authHeader || request.ip}:${method}:${path.split('/').slice(0, 5).join('/')}:${isWrite ? 'write' : 'read'}`;
  const limited = runtime.limiter.hit(limitKey, limit);
  const limitHeaders = rateHeaders(limited);
  if (!limited.allowed) {
    runtime.store.metrics.rateLimitCount += 1;
    throw Object.assign(new ApiError(429, 'rate_limited', 'Too many requests. Retry later.'), {
      headers: { ...limitHeaders, 'retry-after': String(limited.retryAfterSeconds) },
    });
  }

  const ok = (payload: unknown, status = 200) =>
    jsonResponse(status, payload, { ...limitHeaders, 'x-request-id': requestId });

  if (method === 'GET' && path === '/api/v1/health') {
    return ok({
      status: 'ok',
      version: 'v1',
      mode: runtime.mode,
      hostedProductionApi: false,
    });
  }
  if (method === 'GET' && path === '/api/v1/openapi.json') {
    return ok(buildOpenApiDocument());
  }
  if (method === 'GET' && path === '/api/v1/curriculum') {
    return ok({ data: { ...curriculumOverview(), courses: listCourses() } });
  }
  if (method === 'GET' && path === '/api/v1/lessons') {
    const page = parsePageQuery(request.query, ['id', 'title'], 'id');
    const difficulty = request.query.get('difficulty');
    const courseId = request.query.get('courseId');
    if (difficulty && !['Beginner', 'Intermediate', 'Advanced', 'Expert'].includes(difficulty)) {
      throw new ApiError(400, 'invalid_filter', 'difficulty is not a supported value.');
    }
    let items = listPublishedLessons();
    if (difficulty) items = items.filter((item) => item.difficulty === difficulty);
    if (courseId) items = items.filter((item) => item.courseId === courseId);
    items = filterByQuery(items, page.q, [(item) => item.title, (item) => item.summary, (item) => item.id]);
    items = [...items].sort((left, right) =>
      compareText(page.sort === 'title' ? left.title : left.id, page.sort === 'title' ? right.title : right.id, page.order),
    );
    return ok(paginate(items, page.page, page.pageSize));
  }
  {
    const params = matchPath('/api/v1/lessons/{id}', path);
    if (method === 'GET' && params) {
      if (!PUBLISHED_LESSON_ID.test(params.id) || !isPublishedLessonId(params.id)) {
        throw new ApiError(404, 'not_found', 'Published lesson not found.');
      }
      const lesson = await getPublicLesson(params.id);
      if (!lesson) throw new ApiError(404, 'not_found', 'Published lesson not found.');
      return ok({ data: lesson });
    }
  }
  if (method === 'GET' && path === '/api/v1/paths') {
    const page = parsePageQuery(request.query, ['id', 'title'], 'id');
    let items = listPaths();
    items = filterByQuery(items, page.q, [(item) => item.title, (item) => item.objective, (item) => item.id]);
    items = [...items].sort((left, right) =>
      compareText(page.sort === 'title' ? left.title : left.id, page.sort === 'title' ? right.title : right.id, page.order),
    );
    return ok(paginate(items, page.page, page.pageSize));
  }
  {
    const params = matchPath('/api/v1/paths/{id}', path);
    if (method === 'GET' && params) {
      const item = getPath(params.id);
      if (!item) throw new ApiError(404, 'not_found', 'Learning path not found.');
      return ok({ data: item });
    }
  }
  if (method === 'GET' && path === '/api/v1/topics') {
    const page = parsePageQuery(request.query, ['id', 'title'], 'id');
    let items = listTopics();
    items = filterByQuery(items, page.q, [(item) => item.title, (item) => item.subsectionTitle, (item) => item.id]);
    items = [...items].sort((left, right) =>
      compareText(page.sort === 'title' ? left.title : left.id, page.sort === 'title' ? right.title : right.id, page.order),
    );
    return ok(paginate(items, page.page, page.pageSize));
  }
  if (method === 'GET' && path === '/api/v1/cases') {
    const page = parsePageQuery(request.query, ['id', 'title'], 'id');
    const domain = request.query.get('domain');
    let items = listPublishedCases();
    if (domain) items = items.filter((item) => item.domain === domain);
    items = filterByQuery(items, page.q, [(item) => item.title, (item) => item.shortDescription, (item) => item.id]);
    items = [...items].sort((left, right) =>
      compareText(page.sort === 'title' ? left.title : left.id, page.sort === 'title' ? right.title : right.id, page.order),
    );
    return ok(paginate(items, page.page, page.pageSize));
  }
  {
    const params = matchPath('/api/v1/cases/{id}', path);
    if (method === 'GET' && params) {
      const item = getPublicCase(params.id);
      if (!item) throw new ApiError(404, 'not_found', 'Published case study not found.');
      return ok({ data: item });
    }
  }
  if (method === 'GET' && path === '/api/v1/projects') {
    const page = parsePageQuery(request.query, ['id', 'title'], 'id');
    const difficulty = request.query.get('difficulty');
    let items = listPublishedProjects();
    if (difficulty) items = items.filter((item) => item.difficulty === difficulty);
    items = filterByQuery(items, page.q, [(item) => item.title, (item) => item.shortDescription, (item) => item.id]);
    items = [...items].sort((left, right) =>
      compareText(page.sort === 'title' ? left.title : left.id, page.sort === 'title' ? right.title : right.id, page.order),
    );
    return ok(paginate(items, page.page, page.pageSize));
  }
  {
    const params = matchPath('/api/v1/projects/{id}', path);
    if (method === 'GET' && params) {
      const item = getPublicProject(params.id);
      if (!item) throw new ApiError(404, 'not_found', 'Published studio project not found.');
      return ok({ data: item });
    }
  }
  if (method === 'GET' && path === '/api/v1/glossary') {
    const page = parsePageQuery(request.query, ['term'], 'term');
    let items = listGlossary();
    items = filterByQuery(items, page.q, [(item) => item.term, (item) => item.definition]);
    items = [...items].sort((left, right) => compareText(left.term, right.term, page.order));
    return ok(paginate(items, page.page, page.pageSize));
  }
  {
    const params = matchPath('/api/v1/github/repositories/{owner}/{name}', path);
    if (method === 'GET' && params) {
      const data = await fetchPublicGithubRepo(params.owner, params.name, runtime.fetchImpl);
      return ok({ data });
    }
  }
  if (method === 'GET' && path === '/api/v1/integrations') {
    return ok({
      data: [
        {
          ...GITHUB_INTEGRATION_STATE,
          connected: false,
        },
      ],
    });
  }
  if (method === 'POST' && path === '/api/v1/local/bootstrap') {
    requireOperator(runtime, request);
    const body = parseJsonObject(request.body);
    const userId = requireString(body, 'userId', { min: 2, max: 64 });
    const displayName = requireString(body, 'displayName', { min: 2, max: 80 });
    const scopes = body.scopes === undefined ? [...API_SCOPES] : parseScopes(body.scopes);
    if (!runtime.store.users.has(userId)) {
      runtime.store.users.set(userId, {
        id: userId,
        displayName,
        createdAt: new Date(runtime.now()).toISOString(),
      });
    }
    const issued = await issueToken(runtime, userId, 'bootstrap', scopes, null);
    return ok({ data: issued }, 201);
  }
  if (method === 'GET' && path === '/api/v1/operator/metrics') {
    requireOperator(runtime, request);
    const latencies = runtime.store.metrics.latencyMs;
    const avg = latencies.length ? latencies.reduce((sum, value) => sum + value, 0) / latencies.length : 0;
    return ok({
      data: {
        requestCount: runtime.store.metrics.requestCount,
        errorCount: runtime.store.metrics.errorCount,
        authFailureCount: runtime.store.metrics.authFailureCount,
        rateLimitCount: runtime.store.metrics.rateLimitCount,
        webhookSuccessCount: runtime.store.metrics.webhookSuccessCount,
        webhookFailureCount: runtime.store.metrics.webhookFailureCount,
        averageLatencyMs: Number(avg.toFixed(2)),
        byEndpoint: runtime.store.metrics.byEndpoint,
        rateLimitScope: 'process-local',
      },
    });
  }

  const auth = await authenticate(runtime, request);

  if (method === 'GET' && path === '/api/v1/me') {
    requireScope(auth, 'profile:read');
    const user = runtime.store.users.get(auth.userId);
    if (!user) throw new ApiError(404, 'not_found', 'Profile not found.');
    return ok({ data: { id: user.id, displayName: user.displayName } });
  }
  if (method === 'GET' && path === '/api/v1/me/progress') {
    requireScope(auth, 'progress:read');
    const page = parsePageQuery(request.query, ['lessonId', 'updatedAt'], 'lessonId');
    let items = [...runtime.store.progress.values()].filter((item) => item.userId === auth.userId);
    items = filterByQuery(items, page.q, [(item) => item.lessonId, (item) => item.status]);
    items = [...items].sort((left, right) =>
      compareText(
        page.sort === 'updatedAt' ? left.updatedAt : left.lessonId,
        page.sort === 'updatedAt' ? right.updatedAt : right.lessonId,
        page.order,
      ),
    );
    return ok(
      paginate(
        items.map(({ userId: _userId, ...record }) => record),
        page.page,
        page.pageSize,
      ),
    );
  }
  if (method === 'POST' && path === '/api/v1/me/progress') {
    requireScope(auth, 'progress:read');
    const body = parseJsonObject(request.body);
    const lessonId = requireString(body, 'lessonId', { min: 7, max: 7 });
    const status = requireString(body, 'status', { min: 8, max: 16 });
    if (!isPublishedLessonId(lessonId)) {
      throw new ApiError(400, 'validation_error', 'Request validation failed.', [
        { field: 'lessonId', message: 'lessonId must be a published lesson.' },
      ]);
    }
    if (!['not_started', 'in_progress', 'completed'].includes(status)) {
      throw new ApiError(400, 'validation_error', 'Request validation failed.', [
        { field: 'status', message: 'status must be not_started, in_progress, or completed.' },
      ]);
    }
    const record = {
      userId: auth.userId,
      lessonId,
      status: status as 'not_started' | 'in_progress' | 'completed',
      updatedAt: new Date(runtime.now()).toISOString(),
    };
    runtime.store.progress.set(progressKey(auth.userId, lessonId), record);
    enqueueEvent(runtime, auth.userId, 'learning.progress.updated', { lessonId, status });
    await flushWebhookDeliveries(runtime);
    const { userId: _userId, ...publicRecord } = record;
    return ok({ data: publicRecord });
  }
  if (method === 'GET' && path === '/api/v1/me/notes') {
    requireScope(auth, 'notes:read');
    const page = parsePageQuery(request.query, ['updatedAt', 'title'], 'updatedAt');
    let items = [...runtime.store.notes.values()].filter((item) => item.userId === auth.userId);
    items = filterByQuery(items, page.q, [(item) => item.title, (item) => item.body]);
    items = [...items].sort((left, right) =>
      compareText(page.sort === 'title' ? left.title : left.updatedAt, page.sort === 'title' ? right.title : right.updatedAt, page.order),
    );
    return ok(paginate(items.map(({ userId: _userId, ...note }) => note), page.page, page.pageSize));
  }
  if (method === 'POST' && path === '/api/v1/me/notes') {
    requireScope(auth, 'notes:write');
    const body = parseJsonObject(request.body);
    const nowIso = new Date(runtime.now()).toISOString();
    const note = {
      id: randomId('note'),
      userId: auth.userId,
      title: requireString(body, 'title', { min: 2, max: 120 }),
      body: requireString(body, 'body', { min: 1, max: 4000 }),
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    runtime.store.notes.set(note.id, note);
    const { userId: _userId, ...publicNote } = note;
    return ok({ data: publicNote }, 201);
  }
  {
    const params = matchPath('/api/v1/me/notes/{id}', path);
    if (params) {
      const note = runtime.store.notes.get(params.id);
      if (!note || note.userId !== auth.userId) throw new ApiError(404, 'not_found', 'Note not found.');
      if (method === 'GET') {
        requireScope(auth, 'notes:read');
        const { userId: _userId, ...publicNote } = note;
        return ok({ data: publicNote });
      }
      if (method === 'PATCH') {
        requireScope(auth, 'notes:write');
        const body = parseJsonObject(request.body);
        if (body.title !== undefined) note.title = requireString(body, 'title', { min: 2, max: 120 });
        if (body.body !== undefined) note.body = requireString(body, 'body', { min: 1, max: 4000 });
        note.updatedAt = new Date(runtime.now()).toISOString();
        const { userId: _userId, ...publicNote } = note;
        return ok({ data: publicNote });
      }
      if (method === 'DELETE') {
        requireScope(auth, 'notes:write');
        runtime.store.notes.delete(note.id);
        return ok({ data: { id: note.id, deleted: true } });
      }
    }
  }
  if (method === 'GET' && path === '/api/v1/me/bookmarks') {
    requireScope(auth, 'bookmarks:read');
    const page = parsePageQuery(request.query, ['createdAt', 'targetId'], 'createdAt');
    let items = [...runtime.store.bookmarks.values()].filter((item) => item.userId === auth.userId);
    items = [...items].sort((left, right) =>
      compareText(
        page.sort === 'targetId' ? left.targetId : left.createdAt,
        page.sort === 'targetId' ? right.targetId : right.createdAt,
        page.order,
      ),
    );
    return ok(paginate(items.map(({ userId: _userId, ...bookmark }) => bookmark), page.page, page.pageSize));
  }
  if (method === 'POST' && path === '/api/v1/me/bookmarks') {
    requireScope(auth, 'bookmarks:write');
    const body = parseJsonObject(request.body);
    const targetType = requireString(body, 'targetType', { min: 4, max: 16 });
    const targetId = requireString(body, 'targetId', { min: 3, max: 80 });
    if (!['lesson', 'case', 'project'].includes(targetType)) {
      throw new ApiError(400, 'validation_error', 'Request validation failed.', [
        { field: 'targetType', message: 'targetType must be lesson, case, or project.' },
      ]);
    }
    const bookmark = {
      id: randomId('bmk'),
      userId: auth.userId,
      targetType: targetType as 'lesson' | 'case' | 'project',
      targetId,
      createdAt: new Date(runtime.now()).toISOString(),
    };
    runtime.store.bookmarks.set(bookmark.id, bookmark);
    const { userId: _userId, ...publicBookmark } = bookmark;
    return ok({ data: publicBookmark }, 201);
  }
  {
    const params = matchPath('/api/v1/me/bookmarks/{id}', path);
    if (method === 'DELETE' && params) {
      requireScope(auth, 'bookmarks:write');
      const bookmark = runtime.store.bookmarks.get(params.id);
      if (!bookmark || bookmark.userId !== auth.userId) throw new ApiError(404, 'not_found', 'Bookmark not found.');
      runtime.store.bookmarks.delete(bookmark.id);
      return ok({ data: { id: bookmark.id, deleted: true } });
    }
  }
  if (method === 'GET' && path === '/api/v1/me/tokens') {
    requireScope(auth, 'profile:read');
    const items = [...runtime.store.tokens.values()]
      .filter((token) => token.userId === auth.userId)
      .map(publicToken);
    return ok({ data: items });
  }
  if (method === 'POST' && path === '/api/v1/me/tokens') {
    requireScope(auth, 'profile:read');
    const body = parseJsonObject(request.body);
    const name = requireString(body, 'name', { min: 2, max: 80 });
    const scopes = parseScopes(body.scopes);
    for (const scope of scopes) {
      if (!auth.token.scopes.includes(scope)) {
        throw new ApiError(403, 'insufficient_scope', 'A token cannot grant a scope it does not already have.');
      }
    }
    let expiresInSeconds: number | null = null;
    if (body.expiresInSeconds !== undefined) {
      if (typeof body.expiresInSeconds !== 'number' || !Number.isInteger(body.expiresInSeconds) || body.expiresInSeconds < 60) {
        throw new ApiError(400, 'validation_error', 'Request validation failed.', [
          { field: 'expiresInSeconds', message: 'expiresInSeconds must be an integer of at least 60.' },
        ]);
      }
      expiresInSeconds = body.expiresInSeconds;
    }
    const issued = await issueToken(runtime, auth.userId, name, scopes, expiresInSeconds);
    return ok({ data: issued }, 201);
  }
  {
    const params = matchPath('/api/v1/me/tokens/{id}', path);
    if (method === 'DELETE' && params) {
      requireScope(auth, 'profile:read');
      const token = runtime.store.tokens.get(params.id);
      if (!token || token.userId !== auth.userId) throw new ApiError(404, 'not_found', 'Token not found.');
      token.revokedAt = new Date(runtime.now()).toISOString();
      return ok({ data: publicToken(token) });
    }
  }
  if (method === 'GET' && path === '/api/v1/me/webhooks') {
    requireScope(auth, 'webhooks:manage');
    const items = [...runtime.store.webhooks.values()]
      .filter((endpoint) => endpoint.userId === auth.userId)
      .map((endpoint) => ({
        id: endpoint.id,
        url: endpoint.url,
        description: endpoint.description,
        events: endpoint.events,
        secretPrefix: endpoint.secretPrefix,
        active: endpoint.active,
        createdAt: endpoint.createdAt,
        updatedAt: endpoint.updatedAt,
      }));
    return ok({ data: items });
  }
  if (method === 'POST' && path === '/api/v1/me/webhooks') {
    requireScope(auth, 'webhooks:manage');
    const body = parseJsonObject(request.body);
    const url = requireString(body, 'url', { min: 8, max: 300 });
    assertSafeWebhookUrl(url, runtime.allowLoopbackWebhooks);
    const description = typeof body.description === 'string' ? body.description.trim().slice(0, 160) : '';
    if (!Array.isArray(body.events) || body.events.length === 0) {
      throw new ApiError(400, 'validation_error', 'Request validation failed.', [
        { field: 'events', message: 'events must be a non-empty array.' },
      ]);
    }
    const events: WebhookEventName[] = [];
    for (const event of body.events) {
      if (typeof event !== 'string' || !WEBHOOK_EVENTS.includes(event as WebhookEventName)) {
        throw new ApiError(400, 'validation_error', 'Request validation failed.', [
          { field: 'events', message: `Unsupported event: ${String(event)}.` },
        ]);
      }
      events.push(event as WebhookEventName);
    }
    const secret = randomSecret('dfs_whsec');
    const nowIso = new Date(runtime.now()).toISOString();
    const endpoint = {
      id: randomId('wh'),
      userId: auth.userId,
      url,
      description,
      events,
      secretHash: await sha256Hex(secret),
      secretPrefix: tokenPrefix(secret),
      active: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    runtime.store.webhooks.set(endpoint.id, endpoint);
    runtime.store.webhookSecrets.set(endpoint.id, secret);
    return ok(
      {
        data: {
          id: endpoint.id,
          url: endpoint.url,
          description: endpoint.description,
          events: endpoint.events,
          secretPrefix: endpoint.secretPrefix,
          active: endpoint.active,
          secret,
        },
      },
      201,
    );
  }
  {
    const params = matchPath('/api/v1/me/webhooks/{id}', path);
    if (method === 'DELETE' && params) {
      requireScope(auth, 'webhooks:manage');
      const endpoint = runtime.store.webhooks.get(params.id);
      if (!endpoint || endpoint.userId !== auth.userId) throw new ApiError(404, 'not_found', 'Webhook not found.');
      runtime.store.webhooks.delete(endpoint.id);
      runtime.store.webhookSecrets.delete(endpoint.id);
      return ok({ data: { id: endpoint.id, deleted: true } });
    }
  }
  {
    const params = matchPath('/api/v1/me/webhooks/{id}/rotate', path);
    if (method === 'POST' && params) {
      requireScope(auth, 'webhooks:manage');
      const endpoint = runtime.store.webhooks.get(params.id);
      if (!endpoint || endpoint.userId !== auth.userId) throw new ApiError(404, 'not_found', 'Webhook not found.');
      const secret = randomSecret('dfs_whsec');
      endpoint.secretHash = await sha256Hex(secret);
      endpoint.secretPrefix = tokenPrefix(secret);
      endpoint.updatedAt = new Date(runtime.now()).toISOString();
      runtime.store.webhookSecrets.set(endpoint.id, secret);
      return ok({ data: { id: endpoint.id, secretPrefix: endpoint.secretPrefix, secret } });
    }
  }
  {
    const params = matchPath('/api/v1/me/webhooks/{id}/deliveries', path);
    if (method === 'GET' && params) {
      requireScope(auth, 'webhooks:manage');
      const endpoint = runtime.store.webhooks.get(params.id);
      if (!endpoint || endpoint.userId !== auth.userId) throw new ApiError(404, 'not_found', 'Webhook not found.');
      const items = [...runtime.store.deliveries.values()].filter((delivery) => delivery.endpointId === endpoint.id);
      return ok({ data: items });
    }
  }
  if (method === 'POST' && path === '/api/v1/me/project-submissions') {
    requireScope(auth, 'projects:read');
    const body = parseJsonObject(request.body);
    const projectId = requireString(body, 'projectId', { min: 4, max: 80 });
    const summary = requireString(body, 'summary', { min: 8, max: 500 });
    if (!getPublicProject(projectId)) {
      throw new ApiError(400, 'validation_error', 'Request validation failed.', [
        { field: 'projectId', message: 'projectId must be a published studio project.' },
      ]);
    }
    const record = {
      id: randomId('sub'),
      userId: auth.userId,
      projectId,
      summary,
      createdAt: new Date(runtime.now()).toISOString(),
    };
    runtime.store.submissions.set(record.id, record);
    enqueueEvent(runtime, auth.userId, 'project.submission.created', { submissionId: record.id, projectId });
    await flushWebhookDeliveries(runtime);
    const { userId: _userId, ...publicRecord } = record;
    return ok({ data: publicRecord }, 201);
  }
  if (method === 'POST' && path === '/api/v1/me/assessments') {
    requireScope(auth, 'progress:read');
    const body = parseJsonObject(request.body);
    const assessmentId = requireString(body, 'assessmentId', { min: 3, max: 80 });
    if (typeof body.score !== 'number' || body.score < 0 || body.score > 100) {
      throw new ApiError(400, 'validation_error', 'Request validation failed.', [
        { field: 'score', message: 'score must be a number between 0 and 100.' },
      ]);
    }
    const record = {
      id: randomId('asm'),
      userId: auth.userId,
      assessmentId,
      score: body.score,
      createdAt: new Date(runtime.now()).toISOString(),
    };
    runtime.store.assessments.set(record.id, record);
    enqueueEvent(runtime, auth.userId, 'assessment.completed', {
      assessmentId,
      score: record.score,
    });
    await flushWebhookDeliveries(runtime);
    const { userId: _userId, ...publicRecord } = record;
    return ok({ data: publicRecord }, 201);
  }

  throw new ApiError(404, 'not_found', 'Endpoint not found.');
}

export async function handlePlatformRequest(
  runtime: PlatformRuntime,
  request: PlatformRequest,
): Promise<PlatformResponse> {
  const started = runtime.now();
  const requestId = randomId('req');
  const endpoint = `${request.method.toUpperCase()} ${request.path}`;
  runtime.store.metrics.requestCount += 1;
  runtime.store.metrics.byEndpoint[endpoint] = (runtime.store.metrics.byEndpoint[endpoint] ?? 0) + 1;
  try {
    const response = await routeRequest(runtime, request, requestId);
    runtime.store.metrics.latencyMs.push(Math.max(0, runtime.now() - started));
    if (runtime.store.metrics.latencyMs.length > 500) runtime.store.metrics.latencyMs.shift();
    return {
      ...response,
      headers: { ...response.headers, 'x-request-id': requestId },
    };
  } catch (error) {
    runtime.store.metrics.errorCount += 1;
    runtime.store.metrics.latencyMs.push(Math.max(0, runtime.now() - started));
    const apiError =
      error instanceof ApiError
        ? error
        : new ApiError(500, 'internal_error', 'The API could not complete this request.');
    const extra = (error as { headers?: Record<string, string> }).headers ?? {};
    return errorResponse(requestId, apiError, { ...extra, 'x-request-id': requestId });
  }
}

export async function platformFetch(
  runtime: PlatformRuntime,
  path: string,
  init: {
    method?: string;
    token?: string;
    operatorSecret?: string;
    body?: unknown;
    ip?: string;
    headers?: Record<string, string>;
  } = {},
): Promise<{ status: number; headers: Record<string, string>; json: unknown }> {
  const url = new URL(path, 'http://local.test');
  const headers: Record<string, string> = { ...(init.headers ?? {}) };
  if (init.token) headers.authorization = `Bearer ${init.token}`;
  if (init.operatorSecret) headers['x-dfs-operator-secret'] = init.operatorSecret;
  if (init.body !== undefined) headers['content-type'] = 'application/json';
  const response = await handlePlatformRequest(runtime, {
    method: init.method ?? 'GET',
    path: url.pathname,
    query: url.searchParams,
    headers,
    body: init.body === undefined ? '' : JSON.stringify(init.body),
    ip: init.ip ?? '127.0.0.1',
  });
  return { status: response.status, headers: response.headers, json: JSON.parse(response.body) };
}
