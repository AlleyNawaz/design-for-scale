export interface LabNote {
  status: string;
  detail: string;
  failed: boolean;
}

function note(status: string, detail: string, failed = false): LabNote {
  return { status, detail, failed };
}

export const HTTP_LIFECYCLE_STAGES = [
  'tcp-connect',
  'tls-handshake',
  'parse-request',
  'route',
  'middleware',
  'handler',
  'serialize',
  'write-response',
] as const;

export type HttpLifecycleStage = (typeof HTTP_LIFECYCLE_STAGES)[number];

export function advanceHttpLifecycle(stage: HttpLifecycleStage, reuseConnection: boolean): {
  stage: HttpLifecycleStage;
  detail: string;
  done: boolean;
} {
  const index = HTTP_LIFECYCLE_STAGES.indexOf(stage);
  if (index === HTTP_LIFECYCLE_STAGES.length - 1) {
    return {
      stage,
      detail: reuseConnection
        ? 'Response written. The teaching connection stays open for keep-alive reuse.'
        : 'Response written. The teaching connection closes because keep-alive is off.',
      done: true,
    };
  }
  const next = HTTP_LIFECYCLE_STAGES[index + 1];
  const details: Record<HttpLifecycleStage, string> = {
    'tcp-connect': 'The server accepts a TCP connection or reuses an idle keep-alive socket.',
    'tls-handshake': 'TLS negotiates keys. A plaintext HTTP listener skips this stage.',
    'parse-request': 'The parser reads the request line, headers, and body under a size limit.',
    route: 'The router matches method and path. An unknown path returns 404.',
    middleware: 'Middleware can authenticate, limit size, and attach a request id.',
    handler: 'The handler runs business logic and may wait on a database or queue.',
    serialize: 'The response body is serialized. Errors use a stable contract.',
    'write-response': 'Bytes leave the process. Timeouts and cancellation can stop the write.',
  };
  return { stage: next, detail: details[next], done: false };
}

export const MIDDLEWARE_STEPS = ['request-id', 'size-limit', 'authn', 'authz', 'handler', 'error-map'] as const;

export function runMiddlewarePipeline(input: {
  bodyBytes: number;
  maxBytes: number;
  authenticated: boolean;
  role: 'viewer' | 'editor' | 'admin';
  requiredRole: 'viewer' | 'editor' | 'admin';
}): LabNote & { trace: string[] } {
  const rank = { viewer: 1, editor: 2, admin: 3 };
  const trace = ['request-id attached'];
  if (input.bodyBytes > input.maxBytes) {
    return { ...note('413', 'Request body exceeded the size limit. The handler did not run.', true), trace: [...trace, 'size-limit rejected'] };
  }
  trace.push('size-limit passed');
  if (!input.authenticated) {
    return { ...note('401', 'Authentication failed. Authorization was not attempted.', true), trace: [...trace, 'authn rejected'] };
  }
  trace.push('authn passed');
  if (rank[input.role] < rank[input.requiredRole]) {
    return { ...note('403', 'The caller is authenticated and lacks the required role.', true), trace: [...trace, 'authz rejected'] };
  }
  trace.push('authz passed', 'handler ran', 'error-map idle');
  return { ...note('200', 'The teaching request passed the pipeline and reached the handler.'), trace };
}

export function designRestContract(input: {
  method: string;
  path: string;
  statusOnSuccess: number;
}): LabNote {
  const method = input.method.toUpperCase();
  if (!['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return note('rejected', 'Unknown method. The contract accepts GET, POST, PUT, PATCH, and DELETE.', true);
  }
  if (!input.path.startsWith('/')) {
    return note('rejected', 'A resource path must start with a slash.', true);
  }
  if (method === 'GET' && input.statusOnSuccess === 201) {
    return note('rejected', 'GET does not create a resource. Use 200 for a successful read.', true);
  }
  if (method === 'POST' && input.statusOnSuccess === 200) {
    return note('accepted-with-note', 'POST create usually returns 201 and a Location header. 200 can be valid for an action that does not create.');
  }
  return note('contract-ok', `${method} ${input.path} with success status ${input.statusOnSuccess} is a usable teaching contract.`);
}

export function versionApi(input: { clientVersion: 'v1' | 'v2'; serverLatest: 'v1' | 'v2'; removedField: boolean }): LabNote {
  if (input.clientVersion === 'v1' && input.serverLatest === 'v2' && input.removedField) {
    return note('breaking', 'v1 clients still expect the removed field. Keep a compatibility window or a sunset date.', true);
  }
  if (input.clientVersion === input.serverLatest) {
    return note('compatible', 'The client and the latest teaching contract match.');
  }
  return note('compatible-window', 'The older client can continue if the change is additive.');
}

export function takeRateLimitToken(input: { tokens: number; capacity: number; refill: number }): {
  tokens: number;
  allowed: boolean;
  status: string;
} {
  if (input.tokens <= 0) {
    return { tokens: 0, allowed: false, status: '429 with Retry-After. The teaching bucket is empty.' };
  }
  return {
    tokens: Math.min(input.capacity, input.tokens - 1 + input.refill),
    allowed: true,
    status: 'Request allowed. One teaching token was consumed, then a refill tick was applied.',
  };
}

export function authenticateLogin(input: { email: string; password: string; storedHash: string; storedSalt: string }): LabNote {
  if (!input.email.includes('@')) return note('rejected', 'Email format is invalid.', true);
  if (input.password.length < 8) return note('rejected', 'Password is too short for this teaching policy.', true);
  const teachingHash = teachingPasswordHash(input.password, input.storedSalt);
  if (teachingHash !== input.storedHash) {
    return note('rejected', 'Credentials do not match. The response does not say which field failed.', true);
  }
  return note('session', 'Login succeeded. The teaching session id is random and the password is not stored.');
}

export function teachingPasswordHash(password: string, salt: string): string {
  let hash = 0;
  const text = `${salt}:${password}`;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 33 + text.charCodeAt(i)) >>> 0;
  }
  return `teach-${hash.toString(16)}`;
}

export function authorizeRbac(input: { role: 'viewer' | 'editor' | 'admin'; action: 'read' | 'write' | 'delete' }): LabNote {
  const allowed: Record<typeof input.role, Array<typeof input.action>> = {
    viewer: ['read'],
    editor: ['read', 'write'],
    admin: ['read', 'write', 'delete'],
  };
  if (!allowed[input.role].includes(input.action)) {
    return note('403', `${input.role} cannot ${input.action}. Authorization stays on the server.`, true);
  }
  return note('allowed', `${input.role} may ${input.action}.`);
}

export interface TeachingJwt {
  alg: string;
  sub: string;
  exp: number;
  signature: string;
}

export function verifyTeachingJwt(token: TeachingJwt, now: number, secret: string): LabNote {
  if (token.alg === 'none') {
    return note('rejected', 'alg none is rejected. An unsigned token is not a session.', true);
  }
  if (token.alg !== 'HS256') {
    return note('rejected', 'This teaching verifier accepts only HS256.', true);
  }
  if (!token.sub) return note('rejected', 'The subject claim is missing.', true);
  if (token.exp <= now) return note('rejected', 'The token is expired.', true);
  if (token.signature !== teachingPasswordHash(`${token.sub}:${token.exp}`, secret)) {
    return note('rejected', 'The signature does not match the teaching secret.', true);
  }
  return note('verified', `Subject ${token.sub} is accepted. This is not a real JWT library.`);
}

export function signTeachingJwt(sub: string, exp: number, secret: string): TeachingJwt {
  return { alg: 'HS256', sub, exp, signature: teachingPasswordHash(`${sub}:${exp}`, secret) };
}

export interface PoolState {
  size: number;
  inUse: number;
  waiting: number;
  maxWaiters: number;
}

export function checkoutConnection(pool: PoolState): { pool: PoolState; note: LabNote } {
  if (pool.inUse < pool.size) {
    return {
      pool: { ...pool, inUse: pool.inUse + 1 },
      note: note('checked-out', `In use ${pool.inUse + 1} of ${pool.size}.`),
    };
  }
  if (pool.waiting < pool.maxWaiters) {
    return {
      pool: { ...pool, waiting: pool.waiting + 1 },
      note: note('waiting', 'The pool is full. The request waits for a free connection.'),
    };
  }
  return { pool, note: note('exhausted', 'The wait queue is full. The request fails instead of waiting forever.', true) };
}

export function releaseConnection(pool: PoolState): PoolState {
  if (pool.waiting > 0) return { ...pool, waiting: pool.waiting - 1 };
  return { ...pool, inUse: Math.max(0, pool.inUse - 1) };
}

export function explainOrmQuery(mode: 'n-plus-one' | 'eager' | 'raw'): LabNote & { queries: number } {
  if (mode === 'n-plus-one') {
    return { queries: 4, ...note('slow-pattern', 'One query loads three orders, then one query per order loads items. That is four teaching queries.', true) };
  }
  if (mode === 'eager') {
    return { queries: 2, ...note('batched', 'One query loads orders and one query loads items for those order ids.') };
  }
  return { queries: 1, ...note('raw-sql', 'A single parameterized query can join or fetch the needed rows. The caller still owns mapping.') };
}

export function runTransaction(input: { debitOk: boolean; creditOk: boolean }): LabNote & { committed: boolean } {
  if (input.debitOk && input.creditOk) {
    return { committed: true, ...note('committed', 'Both steps succeeded. The teaching transaction commits.') };
  }
  return { committed: false, ...note('rolled-back', 'A failed step rolls the teaching transaction back. Partial state is discarded.', true) };
}

export function countNPlusOne(orderCount: number, eager: boolean): { queries: number; detail: string } {
  if (orderCount < 0) return { queries: 0, detail: 'Order count cannot be negative.' };
  if (eager) return { queries: orderCount === 0 ? 1 : 2, detail: 'Eager loading uses one query for orders and one for related rows.' };
  return { queries: 1 + orderCount, detail: 'Lazy per-row loading uses one query plus one query for each order.' };
}

export interface JobState {
  queued: string[];
  processing: string | null;
  done: string[];
  dead: string[];
}

export function enqueueJob(state: JobState, id: string): JobState {
  if (!id.trim() || state.queued.includes(id) || state.done.includes(id)) return state;
  return { ...state, queued: [...state.queued, id] };
}

export function dequeueJob(state: JobState): JobState {
  if (state.processing || state.queued.length === 0) return state;
  const [next, ...rest] = state.queued;
  return { ...state, queued: rest, processing: next };
}

export function completeJob(state: JobState): JobState {
  if (!state.processing) return state;
  return { ...state, processing: null, done: [...state.done, state.processing] };
}

export function failJobWithRetry(input: { attempts: number; maxAttempts: number; jobId: string }): LabNote & { deadLetter: boolean; delayMs: number } {
  if (input.attempts >= input.maxAttempts) {
    return { deadLetter: true, delayMs: 0, ...note('dead-letter', `${input.jobId} moved to the dead-letter queue after ${input.attempts} attempts.`, true) };
  }
  const delayMs = Math.min(8000, 250 * 2 ** input.attempts);
  return { deadLetter: false, delayMs, ...note('retry', `${input.jobId} will retry after ${delayMs} ms of teaching backoff.`) };
}

export function applyIdempotency(store: Record<string, string>, key: string, result: string): {
  store: Record<string, string>;
  result: string;
  replay: boolean;
  note: LabNote;
} {
  if (!key.trim()) {
    return { store, result: '', replay: false, note: note('rejected', 'An empty idempotency key is rejected.', true) };
  }
  if (store[key]) {
    return { store, result: store[key], replay: true, note: note('replay', `Key ${key} returned the original teaching result.`) };
  }
  return { store: { ...store, [key]: result }, result, replay: false, note: note('stored', `Key ${key} stored the first teaching result.`) };
}

export function compareCacheStrategy(strategy: 'cache-aside' | 'write-through' | 'write-behind', write: boolean): LabNote {
  if (strategy === 'cache-aside' && write) {
    return note('invalidate', 'Cache-aside writes the database and then invalidates the key. A stale read can happen if invalidation is skipped.');
  }
  if (strategy === 'write-through') {
    return note('both', 'Write-through updates the cache and the database together. The write waits for both.');
  }
  if (strategy === 'write-behind') {
    return note('queued', 'Write-behind updates the cache first and writes the database later. A crash can lose the queued write.');
  }
  return note('read', 'Cache-aside reads the cache. A miss loads the database and fills the cache.');
}

export function invalidateCache(input: { ttlExpired: boolean; keyDeleted: boolean; stampede: boolean }): LabNote {
  if (input.stampede && input.ttlExpired) {
    return note('stampede', 'Many callers miss the same expired key. Singleflight or a lock should coalesce the refill.', true);
  }
  if (input.keyDeleted) return note('miss', 'The key was deleted. The next read loads the source of truth.');
  if (input.ttlExpired) return note('expired', 'TTL expired. The teaching cache treats the value as stale.');
  return note('hit', 'The key is still present. The teaching cache returns the stored value.');
}

export function inspectUpload(input: { filename: string; mime: string; bytes: number; maxBytes: number }): LabNote {
  const allowed = ['image/png', 'image/jpeg', 'application/pdf'];
  if (input.bytes <= 0 || input.bytes > input.maxBytes) {
    return note('rejected', 'File size is outside the teaching limit.', true);
  }
  if (!allowed.includes(input.mime)) {
    return note('rejected', 'MIME type is not on the allowlist. The extension is not trusted by itself.', true);
  }
  if (input.filename.includes('..') || input.filename.includes('/') || input.filename.includes('\\')) {
    return note('rejected', 'The filename looks like a path. The stored key must be generated, not copied from the client name.', true);
  }
  return note('accepted', 'The teaching upload passed size, MIME, and filename checks. A real system still scans and stores outside the web root.');
}

export type BreakerState = 'closed' | 'open' | 'half-open';

export function tripCircuit(input: { state: BreakerState; failures: number; threshold: number; probeOk?: boolean }): {
  state: BreakerState;
  failures: number;
  note: LabNote;
} {
  if (input.state === 'open') {
    return { state: 'half-open', failures: input.failures, note: note('half-open', 'The open window ended. The next call is a probe.') };
  }
  if (input.state === 'half-open') {
    if (input.probeOk) return { state: 'closed', failures: 0, note: note('closed', 'The probe succeeded. The breaker closed.') };
    return { state: 'open', failures: input.threshold, note: note('open', 'The probe failed. The breaker opened again.', true) };
  }
  const failures = input.failures + 1;
  if (failures >= input.threshold) {
    return { state: 'open', failures, note: note('open', `Failure threshold ${input.threshold} reached. Later calls fail fast.`, true) };
  }
  return { state: 'closed', failures, note: note('closed', `Failure ${failures} of ${input.threshold}. The breaker stays closed.`) };
}

export function shedLoad(input: { inFlight: number; limit: number; priority: 'low' | 'high' }): LabNote {
  if (input.inFlight >= input.limit && input.priority === 'low') {
    return note('shed', 'Low-priority work is rejected so high-priority work can continue.', true);
  }
  if (input.inFlight >= input.limit) {
    return note('admitted', 'High-priority work is still admitted at the teaching limit.');
  }
  return note('admitted', 'Capacity remains. The request is admitted.');
}

export function applyTimeout(input: { elapsedMs: number; timeoutMs: number; completed: boolean }): LabNote {
  if (input.completed && input.elapsedMs <= input.timeoutMs) {
    return note('completed', 'The teaching call finished inside the timeout.');
  }
  if (input.elapsedMs > input.timeoutMs) {
    return note('timeout', 'The call exceeded the timeout. The outcome is unknown and a retry needs idempotency.', true);
  }
  return note('waiting', 'The call is still inside the timeout window.');
}

export function recordObservation(input: { requestId: string; durationMs: number; error: boolean }): LabNote & { fields: string[] } {
  if (!input.requestId.trim()) {
    return { fields: [], ...note('rejected', 'A request without an id cannot be traced later.', true) };
  }
  const fields = [`request_id=${input.requestId}`, `duration_ms=${input.durationMs}`, `error=${input.error}`];
  return { fields, ...note(input.error ? 'error' : 'ok', `Structured teaching log: ${fields.join(' ')}`) };
}

export function diagnoseLatency(input: { dbMs: number; cacheMs: number; externalMs: number; cacheHit: boolean }): LabNote {
  const total = (input.cacheHit ? input.cacheMs : input.dbMs) + input.externalMs;
  if (input.externalMs > input.dbMs && input.externalMs > input.cacheMs) {
    return note('external', `Teaching latency is dominated by the external call at ${total} ms.`, input.externalMs > 400);
  }
  if (!input.cacheHit && input.dbMs > 200) {
    return note('database', `A cache miss waited on the database. Teaching total ${total} ms.`, true);
  }
  return note('within-budget', `Teaching total ${total} ms. These numbers are inputs, not measured production latency.`);
}

export function scaleHorizontally(input: { rps: number; perInstance: number; current: number }): {
  needed: number;
  note: LabNote;
} {
  if (input.perInstance <= 0) return { needed: input.current, note: note('rejected', 'Per-instance capacity must be positive.', true) };
  const needed = Math.max(1, Math.ceil(input.rps / input.perInstance));
  if (needed > input.current) {
    return { needed, note: note('scale-out', `Teaching estimate needs ${needed} instances. This is not a measured capacity test.`) };
  }
  return { needed, note: note('enough', `Current ${input.current} instances cover the teaching estimate of ${needed}.`) };
}

export function isolateTenant(input: { callerTenant: string; rowTenant: string; queryHasTenantPredicate: boolean }): LabNote {
  if (!input.queryHasTenantPredicate) {
    return note('leak-risk', 'The query omitted the tenant predicate. Cross-tenant rows can leak.', true);
  }
  if (input.callerTenant !== input.rowTenant) {
    return note('denied', 'The row belongs to another tenant. The server hides it.', true);
  }
  return note('isolated', 'The caller tenant matches the row tenant and the query is tenant-aware.');
}

export function advanceDeploy(stage: 'build' | 'test' | 'migrate' | 'rollout' | 'health', failHealth: boolean): LabNote & { next: string } {
  if (stage === 'build') return { next: 'test', ...note('built', 'The teaching artifact is built. No real deploy ran.') };
  if (stage === 'test') return { next: 'migrate', ...note('tested', 'Teaching tests passed. Production traffic is unchanged.') };
  if (stage === 'migrate') return { next: 'rollout', ...note('migrated', 'The teaching migration is planned as expand, backfill, and contract.') };
  if (stage === 'rollout') return { next: 'health', ...note('rolling', 'A rolling teaching rollout starts one instance at a time.') };
  if (failHealth) return { next: 'rollback', ...note('unhealthy', 'Health check failed. The teaching rollout stops and rolls back.', true) };
  return { next: 'done', ...note('healthy', 'Health checks passed. The teaching rollout completes.') };
}

export function planMigration(input: { additive: boolean; dualWrite: boolean; dropOld: boolean }): LabNote {
  if (input.dropOld && !input.dualWrite) {
    return note('unsafe', 'Dropping the old column before a compatibility window can break the previous release.', true);
  }
  if (!input.additive) {
    return note('expand-first', 'Start with an additive change. Backfill, then switch readers, then remove the old shape.');
  }
  return note('compatible', 'The additive teaching plan can run while old and new code overlap.');
}

export function traceRequest(spans: Array<{ name: string; ms: number }>): LabNote & { total: number; slowest: string } {
  if (spans.length === 0) return { total: 0, slowest: 'none', ...note('empty', 'No teaching spans were recorded.', true) };
  const total = spans.reduce((sum, span) => sum + span.ms, 0);
  const slowest = [...spans].sort((a, b) => b.ms - a.ms)[0];
  return {
    total,
    slowest: slowest.name,
    ...note('traced', `Teaching trace total ${total} ms. Slowest span: ${slowest.name} ${slowest.ms} ms.`),
  };
}

export function exploreApiThreat(threat: 'idor' | 'sqli' | 'ssrf' | 'mass-assign'): LabNote {
  if (threat === 'idor') return note('defense', 'Authorize the object on the server for this caller. Do not trust a hidden form field.', true);
  if (threat === 'sqli') return note('defense', 'Use parameterized queries. String concatenation of user input is rejected.', true);
  if (threat === 'ssrf') return note('defense', 'Allowlist outbound hosts and block link-local and metadata addresses.', true);
  return note('defense', 'Bind only allowlisted fields. A role or price must not come from the raw request body.', true);
}

export function reviewSystemDesign(input: { stateless: boolean; idempotentWrites: boolean; timeoutSet: boolean }): LabNote {
  if (!input.stateless) return note('rework', 'Sticky in-memory session state makes horizontal scale harder.', true);
  if (!input.idempotentWrites) return note('rework', 'Writes that clients may retry need an idempotency rule.', true);
  if (!input.timeoutSet) return note('rework', 'A missing timeout can hold workers and connections until the process saturates.', true);
  return note('acceptable-sketch', 'The teaching sketch is stateless, times out, and makes retries safe. It is still an interview sketch, not a production deploy.');
}
