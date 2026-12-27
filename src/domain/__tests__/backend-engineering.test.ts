import { describe, expect, it } from 'vitest';
import {
  BACKEND_CHALLENGES,
  BACKEND_COURSE_MODULES,
  BACKEND_ENGINEERING_SIMULATION_LABEL,
  BACKEND_LABS,
  BACKEND_PATHS,
  advanceDeploy,
  advanceHttpLifecycle,
  applyIdempotency,
  applyTimeout,
  authenticateLogin,
  authorizeRbac,
  checkoutConnection,
  compareCacheStrategy,
  countNPlusOne,
  designRestContract,
  diagnoseLatency,
  emptyBackendEngineeringProgress,
  enqueueJob,
  explainOrmQuery,
  exploreApiThreat,
  failJobWithRetry,
  inspectUpload,
  invalidateCache,
  isolateTenant,
  markBackendLab,
  planMigration,
  recordObservation,
  reviewSystemDesign,
  runMiddlewarePipeline,
  runTransaction,
  scaleHorizontally,
  shedLoad,
  signTeachingJwt,
  takeRateLimitToken,
  teachingPasswordHash,
  traceRequest,
  tripCircuit,
  verifyTeachingJwt,
  versionApi,
} from '@/domain/backend-engineering';

describe('backend engineering engines', () => {
  it('lists thirty laboratories, twenty modules, and ten paths', () => {
    expect(BACKEND_LABS).toHaveLength(30);
    expect(BACKEND_COURSE_MODULES).toHaveLength(20);
    expect(BACKEND_PATHS).toHaveLength(10);
    expect(BACKEND_CHALLENGES).toHaveLength(3);
    expect(BACKEND_ENGINEERING_SIMULATION_LABEL).toMatch(/does not connect to a real database/);
  });

  it('advances HTTP, middleware, REST, versioning, and rate limits', () => {
    expect(advanceHttpLifecycle('tcp-connect', true).stage).toBe('tls-handshake');
    expect(advanceHttpLifecycle('write-response', true).detail).toMatch(/keep-alive/);
    expect(runMiddlewarePipeline({ bodyBytes: 400, maxBytes: 256, authenticated: true, role: 'editor', requiredRole: 'editor' }).status).toBe('413');
    expect(runMiddlewarePipeline({ bodyBytes: 20, maxBytes: 256, authenticated: false, role: 'editor', requiredRole: 'editor' }).status).toBe('401');
    expect(runMiddlewarePipeline({ bodyBytes: 20, maxBytes: 256, authenticated: true, role: 'viewer', requiredRole: 'editor' }).status).toBe('403');
    expect(designRestContract({ method: 'GET', path: '/tasks', statusOnSuccess: 201 }).failed).toBe(true);
    expect(versionApi({ clientVersion: 'v1', serverLatest: 'v2', removedField: true }).failed).toBe(true);
    expect(takeRateLimitToken({ tokens: 0, capacity: 2, refill: 0 }).allowed).toBe(false);
  });

  it('keeps authentication, authorization, and JWT checks on the teaching server', () => {
    const hash = teachingPasswordHash('correct-horse', 'salt-a');
    expect(authenticateLogin({ email: 'learner@example.test', password: 'wrong-secret', storedHash: hash, storedSalt: 'salt-a' }).failed).toBe(true);
    expect(authenticateLogin({ email: 'learner@example.test', password: 'correct-horse', storedHash: hash, storedSalt: 'salt-a' }).status).toBe('session');
    expect(authorizeRbac({ role: 'viewer', action: 'write' }).failed).toBe(true);
    const token = signTeachingJwt('user-1', 200, 'teach-secret');
    expect(verifyTeachingJwt({ ...token, alg: 'none' }, 100, 'teach-secret').failed).toBe(true);
    expect(verifyTeachingJwt(token, 100, 'teach-secret').status).toBe('verified');
    expect(exploreApiThreat('sqli').detail).toMatch(/parameterized/);
  });

  it('models pools, ORM queries, transactions, and N+1 counts', () => {
    const first = checkoutConnection({ size: 1, inUse: 0, waiting: 0, maxWaiters: 0 });
    expect(first.pool.inUse).toBe(1);
    expect(checkoutConnection(first.pool).note.failed).toBe(true);
    expect(explainOrmQuery('n-plus-one').queries).toBe(4);
    expect(explainOrmQuery('eager').queries).toBe(2);
    expect(runTransaction({ debitOk: true, creditOk: false }).committed).toBe(false);
    expect(countNPlusOne(3, false).queries).toBe(4);
    expect(countNPlusOne(3, true).queries).toBe(2);
  });

  it('models jobs, retries, idempotency, cache, and uploads', () => {
    expect(enqueueJob({ queued: [], processing: null, done: [], dead: [] }, 'email-1').queued).toEqual(['email-1']);
    expect(failJobWithRetry({ attempts: 3, maxAttempts: 3, jobId: 'report-1' }).deadLetter).toBe(true);
    const stored = applyIdempotency({}, 'pay-1', 'charged-once');
    expect(applyIdempotency(stored.store, 'pay-1', 'charged-twice').replay).toBe(true);
    expect(compareCacheStrategy('write-behind', true).status).toBe('queued');
    expect(invalidateCache({ ttlExpired: true, keyDeleted: false, stampede: true }).failed).toBe(true);
    expect(inspectUpload({ filename: '../secret.pdf', mime: 'application/pdf', bytes: 10, maxBytes: 100 }).failed).toBe(true);
  });

  it('models reliability, observability, scale, tenancy, deploy, and design', () => {
    expect(tripCircuit({ state: 'closed', failures: 1, threshold: 2 }).state).toBe('open');
    expect(shedLoad({ inFlight: 8, limit: 8, priority: 'low' }).failed).toBe(true);
    expect(applyTimeout({ elapsedMs: 140, timeoutMs: 100, completed: false }).failed).toBe(true);
    expect(recordObservation({ requestId: '', durationMs: 10, error: false }).failed).toBe(true);
    expect(diagnoseLatency({ dbMs: 220, cacheMs: 12, externalMs: 40, cacheHit: false }).status).toBe('database');
    expect(scaleHorizontally({ rps: 300, perInstance: 100, current: 2 }).needed).toBe(3);
    expect(isolateTenant({ callerTenant: 'tenant-a', rowTenant: 'tenant-b', queryHasTenantPredicate: true }).failed).toBe(true);
    expect(isolateTenant({ callerTenant: 'tenant-a', rowTenant: 'tenant-a', queryHasTenantPredicate: false }).status).toBe('leak-risk');
    expect(advanceDeploy('health', true).next).toBe('rollback');
    expect(planMigration({ additive: true, dualWrite: false, dropOld: true }).failed).toBe(true);
    expect(traceRequest([]).failed).toBe(true);
    expect(reviewSystemDesign({ stateless: false, idempotentWrites: true, timeoutSet: true }).failed).toBe(true);
  });

  it('records laboratory evidence without inventing extra ids', () => {
    const next = markBackendLab(emptyBackendEngineeringProgress(), 'http-lifecycle');
    expect(next.completedLabIds).toEqual(['http-lifecycle']);
    expect(markBackendLab(next, 'http-lifecycle').completedLabIds).toHaveLength(1);
  });
});
