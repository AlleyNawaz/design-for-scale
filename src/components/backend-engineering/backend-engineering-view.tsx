import { useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  BACKEND_CHALLENGES,
  BACKEND_COURSE_MODULES,
  BACKEND_ENGINEERING_SIMULATION_LABEL,
  BACKEND_JOURNEY,
  BACKEND_LABS,
  BACKEND_LESSON_LINKS,
  BACKEND_PATHS,
  advanceDeploy,
  advanceHttpLifecycle,
  applyIdempotency,
  applyTimeout,
  authenticateLogin,
  authorizeRbac,
  checkoutConnection,
  compareCacheStrategy,
  completeJob,
  countNPlusOne,
  designRestContract,
  diagnoseLatency,
  dequeueJob,
  enqueueJob,
  explainOrmQuery,
  exploreApiThreat,
  failJobWithRetry,
  inspectUpload,
  invalidateCache,
  isolateTenant,
  loadBackendEngineeringProgress,
  markBackendLab,
  masteryFromBackendEngineering,
  planMigration,
  recordObservation,
  releaseConnection,
  reviewSystemDesign,
  runMiddlewarePipeline,
  runTransaction,
  saveBackendEngineeringProgress,
  scaleHorizontally,
  shedLoad,
  signTeachingJwt,
  takeRateLimitToken,
  teachingPasswordHash,
  traceRequest,
  tripCircuit,
  verifyTeachingJwt,
  versionApi,
  type BackendEngineeringProgress,
  type BackendLabId,
  type BreakerState,
  type HttpLifecycleStage,
  type JobState,
  type PoolState,
} from '@/domain/backend-engineering';

const SECTIONS = [
  'Learn',
  'Request',
  'API',
  'Security',
  'Data',
  'Jobs',
  'Performance',
  'Storage',
  'Reliability',
  'Observe',
  'Scale',
  'Tenancy',
  'Ops',
  'Design',
  'Paths',
  'Interview',
  'Sources',
] as const;

type Section = (typeof SECTIONS)[number];

export function BackendEngineeringView({
  onOpenLesson,
  onOpenCase,
  onOpenStudio,
  onOpenDatabase,
  onOpenSecurity,
  onOpenTesting,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenDatabase: () => void;
  onOpenSecurity: () => void;
  onOpenTesting: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [progress, setProgress] = useState<BackendEngineeringProgress>(() => loadBackendEngineeringProgress());
  const mastery = masteryFromBackendEngineering(progress);
  const persist = (next: BackendEngineeringProgress) => {
    setProgress(next);
    saveBackendEngineeringProgress(next);
  };
  const complete = (id: BackendLabId) => persist(markBackendLab(progress, id));

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Backend engineering</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Study server runtimes, API contracts, data access, and production backend work. {BACKEND_ENGINEERING_SIMULATION_LABEL}
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Backend engineering sections">
          {SECTIONS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={section === item}
              onClick={() => setSection(item)}
              className={`pressable rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium ${
                section === item
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-4 text-sm">
          {section === 'Learn' ? (
            <LearnSection
              onOpenLesson={onOpenLesson}
              onOpenDatabase={onOpenDatabase}
              onOpenSecurity={onOpenSecurity}
              onOpenTesting={onOpenTesting}
              onOpenNotes={onOpenNotes}
              onOpenCurriculum={onOpenCurriculum}
            />
          ) : null}
          {section === 'Request' ? (
            <>
              <HttpLifecycleLab onComplete={() => complete('http-lifecycle')} />
              <MiddlewareLab onComplete={() => complete('middleware')} />
            </>
          ) : null}
          {section === 'API' ? (
            <>
              <RestContractLab onComplete={() => complete('rest-contract')} />
              <VersioningLab onComplete={() => complete('api-versioning')} />
              <RateLimitLab onComplete={() => complete('rate-limiter')} />
            </>
          ) : null}
          {section === 'Security' ? (
            <>
              <AuthLab onComplete={() => complete('auth-flow')} />
              <RbacLab onComplete={() => complete('rbac')} />
              <JwtLab onComplete={() => complete('jwt-verify')} />
              <ThreatLab onComplete={() => complete('api-threats')} />
            </>
          ) : null}
          {section === 'Data' ? (
            <>
              <PoolLab onComplete={() => complete('connection-pool')} />
              <OrmLab onComplete={() => complete('orm-query')} />
              <TransactionLab onComplete={() => complete('transaction')} />
              <NPlusOneLab onComplete={() => complete('n-plus-one')} />
            </>
          ) : null}
          {section === 'Jobs' ? (
            <>
              <JobQueueLab onComplete={() => complete('job-queue')} />
              <RetryLab onComplete={() => complete('retry-dlq')} />
              <IdempotencyLab onComplete={() => complete('idempotency')} />
            </>
          ) : null}
          {section === 'Performance' ? (
            <>
              <CacheStrategyLab onComplete={() => complete('cache-strategy')} />
              <CacheInvalidationLab onComplete={() => complete('cache-invalidation')} />
            </>
          ) : null}
          {section === 'Storage' ? <UploadLab onComplete={() => complete('file-upload')} /> : null}
          {section === 'Reliability' ? (
            <>
              <BreakerLab onComplete={() => complete('circuit-breaker')} />
              <ShedLab onComplete={() => complete('load-shedding')} />
              <TimeoutLab onComplete={() => complete('request-timeout')} />
            </>
          ) : null}
          {section === 'Observe' ? (
            <>
              <ObserveLab onComplete={() => complete('observability')} />
              <LatencyLab onComplete={() => complete('latency-diagnosis')} />
              <TraceLab onComplete={() => complete('tracing')} />
            </>
          ) : null}
          {section === 'Scale' ? <ScaleLab onComplete={() => complete('horizontal-scale')} /> : null}
          {section === 'Tenancy' ? <TenantLab onComplete={() => complete('tenant-isolation')} /> : null}
          {section === 'Ops' ? (
            <>
              <DeployLab onComplete={() => complete('deploy-pipeline')} />
              <MigrationLab onComplete={() => complete('migration-plan')} />
            </>
          ) : null}
          {section === 'Design' ? <DesignLab onComplete={() => complete('system-design')} /> : null}
          {section === 'Paths' ? <PathsSection onOpenLesson={onOpenLesson} /> : null}
          {section === 'Interview' ? <InterviewSection onOpenInterviews={onOpenInterviews} /> : null}
          {section === 'Sources' ? <SourcesSection onOpenCase={onOpenCase} onOpenStudio={onOpenStudio} /> : null}
        </div>
      </div>
    </div>
  );
}

function LabFrame({
  title,
  objective,
  scenario,
  expected,
  failure,
  status,
  onReset,
  children,
}: {
  title: string;
  objective: string;
  scenario: string;
  expected: string;
  failure: string;
  status: string;
  onReset: () => void;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-base font-semibold">{title}</h2>
        <Button size="sm" variant="secondary" onClick={onReset}>Reset {title}</Button>
      </div>
      <p className="mt-2">{objective}</p>
      <p className="mt-1 text-[var(--text-secondary)]">{scenario}</p>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
      <p className="mt-3" role="status">{status}</p>
      <p className="mt-2 text-[var(--text-secondary)]">Expected: {expected}</p>
      <p className="text-[var(--text-secondary)]">Failure: {failure}</p>
      <p className="mt-2 text-xs text-[var(--text-muted)]">{BACKEND_ENGINEERING_SIMULATION_LABEL}</p>
    </section>
  );
}

function LearnSection(props: {
  onOpenLesson: (lessonId: string) => void;
  onOpenDatabase: () => void;
  onOpenSecurity: () => void;
  onOpenTesting: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
}) {
  const [moduleId, setModuleId] = useState(BACKEND_COURSE_MODULES[0]?.id ?? 'foundations');
  const current = BACKEND_COURSE_MODULES.find((item) => item.id === moduleId) ?? BACKEND_COURSE_MODULES[0];
  if (!current) return null;
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Learning journey</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[var(--text-secondary)]">
          {BACKEND_JOURNEY.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <div className="mt-3 flex flex-wrap gap-2">
          {BACKEND_LESSON_LINKS.map((lesson) => (
            <Button key={lesson.id} size="sm" variant="secondary" onClick={() => props.onOpenLesson(lesson.id)}>{lesson.id}</Button>
          ))}
          <Button size="sm" variant="secondary" onClick={props.onOpenDatabase}>Open database</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenSecurity}>Open security</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenTesting}>Open testing</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenNotes}>Notes</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenCurriculum}>Curriculum</Button>
        </div>
      </section>
      <div className="flex flex-wrap gap-1.5">
        {BACKEND_COURSE_MODULES.map((item) => (
          <Button key={item.id} size="sm" variant={item.id === current.id ? 'primary' : 'secondary'} onClick={() => setModuleId(item.id)}>
            {item.title}
          </Button>
        ))}
      </div>
      <article className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">{current.title}</h2>
        <p className="mt-2">{current.simple}</p>
        {current.technical.split('\n\n').map((paragraph) => (
          <p key={paragraph} className="mt-2 text-[var(--text-secondary)]">{paragraph}</p>
        ))}
        <h3 className="mt-3 font-semibold">Objectives</h3>
        <ul className="list-disc pl-5">{current.objectives.map((item) => <li key={item}>{item}</li>)}</ul>
        <h3 className="mt-3 font-semibold">Prerequisites</h3>
        <p>{current.prerequisites.join(', ')}</p>
        <h3 className="mt-3 font-semibold">Terms</h3>
        <ul className="list-disc pl-5">{current.terms.map((item) => <li key={item.term}><span className="font-medium">{item.term}.</span> {item.meaning}</li>)}</ul>
        <h3 className="mt-3 font-semibold">Diagram</h3>
        <p className="overflow-x-auto">{current.diagram.join(' -> ')}</p>
        <h3 className="mt-3 font-semibold">Steps</h3>
        <ol className="list-decimal pl-5">{current.steps.map((item) => <li key={item}>{item}</li>)}</ol>
        <h3 className="mt-3 font-semibold">Example</h3>
        <p>{current.example}</p>
        <pre className="mt-2 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{current.code}</pre>
        <h3 className="mt-3 font-semibold">Common mistakes</h3>
        <ul className="list-disc pl-5">{current.mistakes.map((item) => <li key={item}>{item}</li>)}</ul>
        <h3 className="mt-3 font-semibold">Exercise</h3>
        <p>{current.exercise}</p>
        <h3 className="mt-3 font-semibold">Knowledge check</h3>
        <p>{current.assessment}</p>
        <h3 className="mt-3 font-semibold">Interview</h3>
        <p>{current.interview}</p>
        <h3 className="mt-3 font-semibold">Further reading</h3>
        <p>{current.reading}</p>
        <p className="mt-2 text-[var(--text-secondary)]">{current.connections}</p>
        <p className="mt-2 text-[var(--text-secondary)]">Use case: {current.useCase}</p>
      </article>
    </>
  );
}

function HttpLifecycleLab({ onComplete }: { onComplete: () => void }) {
  const start: HttpLifecycleStage = 'tcp-connect';
  const [stage, setStage] = useState<HttpLifecycleStage>(start);
  const [detail, setDetail] = useState('The teaching request is waiting to accept a connection.');
  const [reuse, setReuse] = useState(true);
  return (
    <LabFrame
      title="HTTP request lifecycle simulator"
      objective="Walk a backend request from TCP accept through the written response."
      scenario="The stages are a teaching model. No host socket is opened."
      expected="A completed request names keep-alive reuse or connection close."
      failure="Skipping authentication or timeouts is not modeled as success."
      status={`Stage ${stage}. ${detail}`}
      onReset={() => {
        setStage(start);
        setDetail('The teaching request is waiting to accept a connection.');
        setReuse(true);
      }}
    >
      <Button size="sm" variant={reuse ? 'primary' : 'secondary'} onClick={() => setReuse(true)}>Keep-alive on</Button>
      <Button size="sm" variant={reuse ? 'secondary' : 'primary'} onClick={() => setReuse(false)}>Keep-alive off</Button>
      <Button size="sm" onClick={() => {
        const next = advanceHttpLifecycle(stage, reuse);
        setStage(next.stage);
        setDetail(next.detail);
      }}>Advance lifecycle</Button>
      <Button size="sm" onClick={onComplete}>Record lifecycle</Button>
    </LabFrame>
  );
}

function MiddlewareLab({ onComplete }: { onComplete: () => void }) {
  const [bodyBytes, setBodyBytes] = useState(120);
  const [authenticated, setAuthenticated] = useState(true);
  const [role, setRole] = useState<'viewer' | 'editor' | 'admin'>('editor');
  const result = runMiddlewarePipeline({
    bodyBytes,
    maxBytes: 256,
    authenticated,
    role,
    requiredRole: 'editor',
  });
  return (
    <LabFrame
      title="Backend middleware pipeline explorer"
      objective="See size limit, authentication, and authorization run before the handler."
      scenario="The editor role is required. Body size is limited to 256 teaching bytes."
      expected="An authorized editor with a small body reaches the handler."
      failure="Oversized bodies return 413. Missing auth returns 401. A viewer returns 403."
      status={`${result.status}: ${result.detail} Trace: ${result.trace.join(' -> ')}`}
      onReset={() => {
        setBodyBytes(120);
        setAuthenticated(true);
        setRole('editor');
      }}
    >
      <Button size="sm" onClick={() => setBodyBytes(400)}>Oversized body</Button>
      <Button size="sm" onClick={() => setAuthenticated(false)}>Drop authentication</Button>
      <Button size="sm" onClick={() => setRole('viewer')}>Use viewer role</Button>
      <Button size="sm" onClick={onComplete}>Record pipeline</Button>
    </LabFrame>
  );
}

function RestContractLab({ onComplete }: { onComplete: () => void }) {
  const [method, setMethod] = useState('POST');
  const [path, setPath] = useState('/tasks');
  const [status, setStatus] = useState(201);
  const result = designRestContract({ method, path, statusOnSuccess: status });
  return (
    <LabFrame
      title="REST API contract designer"
      objective="Check method, path, and success status for a teaching resource contract."
      scenario="The designer accepts GET, POST, PUT, PATCH, and DELETE. Paths must start with a slash."
      expected="POST /tasks with 201 is a usable create contract."
      failure="GET with 201 is rejected. A path without a slash is rejected."
      status={`${result.status}: ${result.detail}`}
      onReset={() => {
        setMethod('POST');
        setPath('/tasks');
        setStatus(201);
      }}
    >
      <label className="flex flex-col gap-1">
        Method
        <input className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2" value={method} onChange={(event) => setMethod(event.target.value)} />
      </label>
      <label className="flex flex-col gap-1">
        Path
        <input className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2" value={path} onChange={(event) => setPath(event.target.value)} />
      </label>
      <Button size="sm" onClick={() => { setMethod('GET'); setStatus(201); }}>Use GET with 201</Button>
      <Button size="sm" onClick={onComplete}>Record contract</Button>
    </LabFrame>
  );
}

function VersioningLab({ onComplete }: { onComplete: () => void }) {
  const [client, setClient] = useState<'v1' | 'v2'>('v1');
  const [removed, setRemoved] = useState(false);
  const result = versionApi({ clientVersion: client, serverLatest: 'v2', removedField: removed });
  return (
    <LabFrame
      title="API versioning simulator"
      objective="See when a removed field breaks an older client."
      scenario="The teaching server latest contract is v2. A v1 client still needs the old field unless the change is additive."
      expected="A v1 client remains compatible when the field is kept."
      failure="Removing a field that v1 still expects is a breaking change."
      status={`${result.status}: ${result.detail}`}
      onReset={() => {
        setClient('v1');
        setRemoved(false);
      }}
    >
      <Button size="sm" onClick={() => setClient('v2')}>Use v2 client</Button>
      <Button size="sm" onClick={() => setRemoved(true)}>Remove v1 field</Button>
      <Button size="sm" onClick={onComplete}>Record version</Button>
    </LabFrame>
  );
}

function RateLimitLab({ onComplete }: { onComplete: () => void }) {
  const [tokens, setTokens] = useState(1);
  const [status, setStatus] = useState('The teaching bucket holds one token.');
  return (
    <LabFrame
      title="Rate limiter workbench"
      objective="Consume teaching tokens and see a 429 when the bucket is empty."
      scenario="Capacity is 2. Each allowed request consumes one token and then applies a refill tick of 0 so the empty state can be shown."
      expected="The first request is allowed. The next request with no tokens returns 429."
      failure="An empty bucket rejects the caller instead of queueing forever."
      status={`Tokens ${tokens}. ${status}`}
      onReset={() => {
        setTokens(1);
        setStatus('The teaching bucket holds one token.');
      }}
    >
      <Button size="sm" onClick={() => {
        const next = takeRateLimitToken({ tokens, capacity: 2, refill: 0 });
        setTokens(next.tokens);
        setStatus(next.status);
      }}>Send request</Button>
      <Button size="sm" onClick={onComplete}>Record limit</Button>
    </LabFrame>
  );
}

function AuthLab({ onComplete }: { onComplete: () => void }) {
  const [password, setPassword] = useState('correct-horse');
  const storedSalt = 'salt-a';
  const storedHash = teachingPasswordHash('correct-horse', storedSalt);
  const result = authenticateLogin({
    email: 'learner@example.test',
    password,
    storedHash,
    storedSalt,
  });
  return (
    <LabFrame
      title="Authentication flow simulator"
      objective="Compare a teaching password hash and keep the failure message generic."
      scenario="The stored value is a teaching hash, not a production password library. The lab never stores the plaintext password."
      expected="The known teaching password creates a session."
      failure="A wrong password is rejected without naming which field failed."
      status={`${result.status}: ${result.detail}`}
      onReset={() => setPassword('correct-horse')}
    >
      <label className="flex flex-col gap-1">
        Password
        <input className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2" value={password} onChange={(event) => setPassword(event.target.value)} />
      </label>
      <Button size="sm" onClick={() => setPassword('wrong-secret')}>Use wrong password</Button>
      <Button size="sm" onClick={onComplete}>Record login</Button>
    </LabFrame>
  );
}

function RbacLab({ onComplete }: { onComplete: () => void }) {
  const [role, setRole] = useState<'viewer' | 'editor' | 'admin'>('viewer');
  const [action, setAction] = useState<'read' | 'write' | 'delete'>('write');
  const result = authorizeRbac({ role, action });
  return (
    <LabFrame
      title="Authorization and RBAC explorer"
      objective="Authorize an action from the server-side role, not from a hidden button."
      scenario="Viewer can read. Editor can read and write. Admin can also delete."
      expected="An editor may write. A viewer may read."
      failure="A viewer write returns 403."
      status={`${result.status}: ${result.detail}`}
      onReset={() => {
        setRole('viewer');
        setAction('write');
      }}
    >
      <Button size="sm" onClick={() => { setRole('editor'); setAction('write'); }}>Editor write</Button>
      <Button size="sm" onClick={() => { setRole('viewer'); setAction('write'); }}>Viewer write</Button>
      <Button size="sm" onClick={() => { setRole('admin'); setAction('delete'); }}>Admin delete</Button>
      <Button size="sm" onClick={onComplete}>Record authorization</Button>
    </LabFrame>
  );
}

function JwtLab({ onComplete }: { onComplete: () => void }) {
  const secret = 'teach-secret';
  const [token, setToken] = useState(signTeachingJwt('user-1', 200, secret));
  const result = verifyTeachingJwt(token, 100, secret);
  return (
    <LabFrame
      title="JWT verification educational lab"
      objective="Reject alg none, a wrong signature, and an expired teaching token."
      scenario="This verifier is a teaching model. It is not a real JWT library and does not issue production tokens."
      expected="A signed HS256 token with a future expiry is accepted."
      failure="alg none is rejected. An unsigned token is not a session."
      status={`${result.status}: ${result.detail}`}
      onReset={() => setToken(signTeachingJwt('user-1', 200, secret))}
    >
      <Button size="sm" onClick={() => setToken({ ...signTeachingJwt('user-1', 200, secret), alg: 'none' })}>Use alg none</Button>
      <Button size="sm" onClick={() => setToken(signTeachingJwt('user-1', 50, secret))}>Use expired token</Button>
      <Button size="sm" onClick={onComplete}>Record verification</Button>
    </LabFrame>
  );
}

function ThreatLab({ onComplete }: { onComplete: () => void }) {
  const [threat, setThreat] = useState<'idor' | 'sqli' | 'ssrf' | 'mass-assign'>('idor');
  const result = exploreApiThreat(threat);
  return (
    <LabFrame
      title="API security threat explorer"
      objective="Name a defensive control for a selected API threat."
      scenario="The laboratory describes defenses. It does not attack a live API."
      expected="Each threat maps to a server-side control."
      failure="A client-only check is not treated as the defense."
      status={`${result.status}: ${result.detail}`}
      onReset={() => setThreat('idor')}
    >
      <Button size="sm" onClick={() => setThreat('idor')}>IDOR</Button>
      <Button size="sm" onClick={() => setThreat('sqli')}>SQL injection</Button>
      <Button size="sm" onClick={() => setThreat('ssrf')}>SSRF</Button>
      <Button size="sm" onClick={() => setThreat('mass-assign')}>Mass assignment</Button>
      <Button size="sm" onClick={onComplete}>Record defense</Button>
    </LabFrame>
  );
}

function PoolLab({ onComplete }: { onComplete: () => void }) {
  const start: PoolState = { size: 2, inUse: 0, waiting: 0, maxWaiters: 1 };
  const [pool, setPool] = useState(start);
  const [detail, setDetail] = useState('The teaching pool has two connections.');
  return (
    <LabFrame
      title="Database connection pool simulator"
      objective="Check out, wait, and fail when the wait queue is full."
      scenario="Pool size 2. One waiter is allowed. A later checkout fails instead of waiting forever."
      expected="Released connections serve waiting requests."
      failure="A leaked checkout leaves the pool exhausted."
      status={`In use ${pool.inUse} of ${pool.size}. Waiting ${pool.waiting}. ${detail}`}
      onReset={() => {
        setPool(start);
        setDetail('The teaching pool has two connections.');
      }}
    >
      <Button size="sm" onClick={() => {
        const next = checkoutConnection(pool);
        setPool(next.pool);
        setDetail(next.note.detail);
      }}>Check out</Button>
      <Button size="sm" onClick={() => {
        setPool(releaseConnection(pool));
        setDetail('A teaching connection was released.');
      }}>Release</Button>
      <Button size="sm" onClick={onComplete}>Record pool</Button>
    </LabFrame>
  );
}

function OrmLab({ onComplete }: { onComplete: () => void }) {
  const [mode, setMode] = useState<'n-plus-one' | 'eager' | 'raw'>('n-plus-one');
  const result = explainOrmQuery(mode);
  return (
    <LabFrame
      title="ORM query execution explorer"
      objective="Compare lazy per-row loading, eager batching, and a parameterized query."
      scenario="Three teaching orders each have items. Query counts are teaching counts, not a measured database."
      expected="Eager loading uses two queries. Raw SQL can use one."
      failure="N+1 loading uses four teaching queries for three orders."
      status={`${result.queries} queries. ${result.detail}`}
      onReset={() => setMode('n-plus-one')}
    >
      <Button size="sm" onClick={() => setMode('n-plus-one')}>Lazy N+1</Button>
      <Button size="sm" onClick={() => setMode('eager')}>Eager load</Button>
      <Button size="sm" onClick={() => setMode('raw')}>Raw SQL</Button>
      <Button size="sm" onClick={onComplete}>Record ORM</Button>
    </LabFrame>
  );
}

function TransactionLab({ onComplete }: { onComplete: () => void }) {
  const [debitOk, setDebitOk] = useState(true);
  const [creditOk, setCreditOk] = useState(true);
  const result = runTransaction({ debitOk, creditOk });
  return (
    <LabFrame
      title="Transaction boundary workbench"
      objective="Commit only when both teaching steps succeed."
      scenario="A transfer debits one account and credits another inside one teaching transaction."
      expected="Both steps succeed and the transaction commits."
      failure="A failed credit rolls the debit back."
      status={`${result.status}: ${result.detail}`}
      onReset={() => {
        setDebitOk(true);
        setCreditOk(true);
      }}
    >
      <Button size="sm" onClick={() => setCreditOk(false)}>Fail credit</Button>
      <Button size="sm" onClick={() => { setDebitOk(true); setCreditOk(true); }}>Both succeed</Button>
      <Button size="sm" onClick={onComplete}>Record transaction</Button>
    </LabFrame>
  );
}

function NPlusOneLab({ onComplete }: { onComplete: () => void }) {
  const [eager, setEager] = useState(false);
  const result = countNPlusOne(3, eager);
  return (
    <LabFrame
      title="N+1 query problem simulator"
      objective="Count queries for three orders with lazy or eager loading."
      scenario="The count is a teaching model. It does not run SQL against a real database."
      expected="Eager loading uses two queries for a non-empty order list."
      failure="Lazy loading uses one query plus one query per order."
      status={`${result.queries} queries. ${result.detail}`}
      onReset={() => setEager(false)}
    >
      <Button size="sm" onClick={() => setEager(false)}>Lazy load</Button>
      <Button size="sm" onClick={() => setEager(true)}>Eager load</Button>
      <Button size="sm" onClick={onComplete}>Record N+1</Button>
    </LabFrame>
  );
}

function JobQueueLab({ onComplete }: { onComplete: () => void }) {
  const start: JobState = { queued: [], processing: null, done: [], dead: [] };
  const [state, setState] = useState(start);
  return (
    <LabFrame
      title="Background job queue simulator"
      objective="Enqueue, start, and complete a teaching job."
      scenario="The queue is in memory. Duplicate ids are ignored. No real broker is connected."
      expected="A completed job leaves the processing slot."
      failure="A second dequeue does nothing while a job is processing."
      status={`Queued ${state.queued.join(', ') || 'none'}. Processing ${state.processing ?? 'none'}. Done ${state.done.join(', ') || 'none'}.`}
      onReset={() => setState(start)}
    >
      <Button size="sm" onClick={() => setState(enqueueJob(state, 'email-1'))}>Enqueue email-1</Button>
      <Button size="sm" onClick={() => setState(dequeueJob(state))}>Start next job</Button>
      <Button size="sm" onClick={() => setState(completeJob(state))}>Complete job</Button>
      <Button size="sm" onClick={onComplete}>Record queue</Button>
    </LabFrame>
  );
}

function RetryLab({ onComplete }: { onComplete: () => void }) {
  const [attempts, setAttempts] = useState(1);
  const result = failJobWithRetry({ attempts, maxAttempts: 3, jobId: 'report-1' });
  return (
    <LabFrame
      title="Retry and dead-letter queue explorer"
      objective="Retry with teaching backoff until the attempt limit sends the job to the dead-letter queue."
      scenario="Max attempts is 3. Delay is a teaching backoff, not a measured broker timer."
      expected="Early failures schedule a retry."
      failure="The third failure moves report-1 to the dead-letter queue."
      status={`${result.status}: ${result.detail}`}
      onReset={() => setAttempts(1)}
    >
      <Button size="sm" onClick={() => setAttempts((value) => value + 1)}>Fail again</Button>
      <Button size="sm" onClick={() => setAttempts(3)}>Reach attempt limit</Button>
      <Button size="sm" onClick={onComplete}>Record retry</Button>
    </LabFrame>
  );
}

function IdempotencyLab({ onComplete }: { onComplete: () => void }) {
  const [store, setStore] = useState<Record<string, string>>({});
  const [detail, setDetail] = useState('No teaching payment key is stored yet.');
  return (
    <LabFrame
      title="Idempotency key simulator"
      objective="Return the first stored result when the same key is retried."
      scenario="A timeout is an unknown outcome. The retry reuses the same key. No real payment processor runs."
      expected="The second apply of pay-1 returns the original result."
      failure="An empty key is rejected."
      status={detail}
      onReset={() => {
        setStore({});
        setDetail('No teaching payment key is stored yet.');
      }}
    >
      <Button size="sm" onClick={() => {
        const next = applyIdempotency(store, 'pay-1', 'charged-once');
        setStore(next.store);
        setDetail(next.note.detail);
      }}>Apply pay-1</Button>
      <Button size="sm" onClick={() => {
        const next = applyIdempotency(store, '', 'charged-once');
        setDetail(next.note.detail);
      }}>Use empty key</Button>
      <Button size="sm" onClick={onComplete}>Record idempotency</Button>
    </LabFrame>
  );
}

function CacheStrategyLab({ onComplete }: { onComplete: () => void }) {
  const [strategy, setStrategy] = useState<'cache-aside' | 'write-through' | 'write-behind'>('cache-aside');
  const [write, setWrite] = useState(false);
  const result = compareCacheStrategy(strategy, write);
  return (
    <LabFrame
      title="Cache strategy comparison"
      objective="Compare cache-aside, write-through, and write-behind for a teaching write or read."
      scenario="The cache is an in-memory teaching model. It is not Redis."
      expected="Cache-aside writes the database and invalidates the key."
      failure="Write-behind can lose a queued write if the process crashes."
      status={`${result.status}: ${result.detail}`}
      onReset={() => {
        setStrategy('cache-aside');
        setWrite(false);
      }}
    >
      <Button size="sm" onClick={() => { setStrategy('cache-aside'); setWrite(true); }}>Cache-aside write</Button>
      <Button size="sm" onClick={() => { setStrategy('write-through'); setWrite(true); }}>Write-through</Button>
      <Button size="sm" onClick={() => { setStrategy('write-behind'); setWrite(true); }}>Write-behind</Button>
      <Button size="sm" onClick={onComplete}>Record strategy</Button>
    </LabFrame>
  );
}

function CacheInvalidationLab({ onComplete }: { onComplete: () => void }) {
  const [ttlExpired, setTtlExpired] = useState(false);
  const [keyDeleted, setKeyDeleted] = useState(false);
  const [stampede, setStampede] = useState(false);
  const result = invalidateCache({ ttlExpired, keyDeleted, stampede });
  return (
    <LabFrame
      title="Cache invalidation simulator"
      objective="See a hit, a delete miss, a TTL expiry, and a stampede."
      scenario="Many callers miss the same expired key in the stampede case. Singleflight is the named defense."
      expected="A live key is a hit. A deleted key is a miss."
      failure="An expired popular key without coalescing becomes a stampede."
      status={`${result.status}: ${result.detail}`}
      onReset={() => {
        setTtlExpired(false);
        setKeyDeleted(false);
        setStampede(false);
      }}
    >
      <Button size="sm" onClick={() => { setKeyDeleted(true); setTtlExpired(false); setStampede(false); }}>Delete key</Button>
      <Button size="sm" onClick={() => { setTtlExpired(true); setStampede(true); setKeyDeleted(false); }}>Expire with stampede</Button>
      <Button size="sm" onClick={onComplete}>Record invalidation</Button>
    </LabFrame>
  );
}

function UploadLab({ onComplete }: { onComplete: () => void }) {
  const [filename, setFilename] = useState('report.pdf');
  const [mime, setMime] = useState('application/pdf');
  const result = inspectUpload({ filename, mime, bytes: 1200, maxBytes: 5000 });
  return (
    <LabFrame
      title="File upload architecture explorer"
      objective="Reject an oversized file, a disallowed MIME type, and a path-like filename."
      scenario="The allowlist is PNG, JPEG, and PDF. The stored key should be generated, not copied from the client name."
      expected="report.pdf with application/pdf is accepted by the teaching checks."
      failure="A filename with .. is rejected. The extension alone is not trusted."
      status={`${result.status}: ${result.detail}`}
      onReset={() => {
        setFilename('report.pdf');
        setMime('application/pdf');
      }}
    >
      <Button size="sm" onClick={() => { setFilename('../etc/passwd'); setMime('application/pdf'); }}>Use path filename</Button>
      <Button size="sm" onClick={() => { setFilename('note.exe'); setMime('application/octet-stream'); }}>Use disallowed MIME</Button>
      <Button size="sm" onClick={onComplete}>Record upload</Button>
    </LabFrame>
  );
}

function BreakerLab({ onComplete }: { onComplete: () => void }) {
  const [state, setState] = useState<BreakerState>('closed');
  const [failures, setFailures] = useState(0);
  const [detail, setDetail] = useState('The teaching breaker is closed.');
  return (
    <LabFrame
      title="Circuit breaker simulator"
      objective="Open the breaker after a failure threshold and close it after a successful probe."
      scenario="Threshold is 2. An open breaker later becomes half-open for a probe. No real dependency is called."
      expected="A successful probe closes the breaker."
      failure="A failed probe opens the breaker again."
      status={`${state}: ${detail}`}
      onReset={() => {
        setState('closed');
        setFailures(0);
        setDetail('The teaching breaker is closed.');
      }}
    >
      <Button size="sm" onClick={() => {
        const next = tripCircuit({ state, failures, threshold: 2 });
        setState(next.state);
        setFailures(next.failures);
        setDetail(next.note.detail);
      }}>Record failure or probe window</Button>
      <Button size="sm" onClick={() => {
        const next = tripCircuit({ state, failures, threshold: 2, probeOk: true });
        setState(next.state);
        setFailures(next.failures);
        setDetail(next.note.detail);
      }}>Successful probe</Button>
      <Button size="sm" onClick={onComplete}>Record breaker</Button>
    </LabFrame>
  );
}

function ShedLab({ onComplete }: { onComplete: () => void }) {
  const [priority, setPriority] = useState<'low' | 'high'>('low');
  const result = shedLoad({ inFlight: 8, limit: 8, priority });
  return (
    <LabFrame
      title="Backend load shedding simulator"
      objective="Reject low-priority work when the teaching in-flight limit is reached."
      scenario="Eight requests are already in flight and the limit is 8."
      expected="High-priority work can still be admitted at the teaching limit."
      failure="Low-priority work is shed so capacity remains for important requests."
      status={`${result.status}: ${result.detail}`}
      onReset={() => setPriority('low')}
    >
      <Button size="sm" onClick={() => setPriority('low')}>Low priority</Button>
      <Button size="sm" onClick={() => setPriority('high')}>High priority</Button>
      <Button size="sm" onClick={onComplete}>Record shedding</Button>
    </LabFrame>
  );
}

function TimeoutLab({ onComplete }: { onComplete: () => void }) {
  const [elapsed, setElapsed] = useState(80);
  const [completed, setCompleted] = useState(true);
  const result = applyTimeout({ elapsedMs: elapsed, timeoutMs: 100, completed });
  return (
    <LabFrame
      title="Request timeout simulator"
      objective="Treat a timeout as an unknown outcome that needs idempotent retry."
      scenario="The teaching timeout is 100 ms. The numbers are inputs, not measured latency."
      expected="A call that finishes inside the timeout completes."
      failure="A call that exceeds the timeout has an unknown outcome."
      status={`${result.status}: ${result.detail}`}
      onReset={() => {
        setElapsed(80);
        setCompleted(true);
      }}
    >
      <Button size="sm" onClick={() => { setElapsed(140); setCompleted(false); }}>Exceed timeout</Button>
      <Button size="sm" onClick={() => { setElapsed(40); setCompleted(false); }}>Still waiting</Button>
      <Button size="sm" onClick={onComplete}>Record timeout</Button>
    </LabFrame>
  );
}

function ObserveLab({ onComplete }: { onComplete: () => void }) {
  const [requestId, setRequestId] = useState('req-1');
  const result = recordObservation({ requestId, durationMs: 42, error: false });
  return (
    <LabFrame
      title="Backend observability workbench"
      objective="Attach a request id and structured fields to a teaching log."
      scenario="The fields are teaching observations. They are not live production telemetry."
      expected="A request with an id records duration and error flag."
      failure="A request without an id cannot be traced later."
      status={`${result.status}: ${result.detail}`}
      onReset={() => setRequestId('req-1')}
    >
      <Button size="sm" onClick={() => setRequestId('')}>Drop request id</Button>
      <Button size="sm" onClick={onComplete}>Record observation</Button>
    </LabFrame>
  );
}

function LatencyLab({ onComplete }: { onComplete: () => void }) {
  const [cacheHit, setCacheHit] = useState(true);
  const [externalMs, setExternalMs] = useState(40);
  const result = diagnoseLatency({ dbMs: 220, cacheMs: 12, externalMs, cacheHit });
  return (
    <LabFrame
      title="API latency diagnosis exercise"
      objective="Name whether teaching latency is dominated by cache, database, or an external call."
      scenario="The numbers are inputs. Restarting the server is not the diagnosis."
      expected="A cache hit with a small external call stays within the teaching budget."
      failure="A cache miss that waits on a slow database is called out."
      status={`${result.status}: ${result.detail}`}
      onReset={() => {
        setCacheHit(true);
        setExternalMs(40);
      }}
    >
      <Button size="sm" onClick={() => setCacheHit(false)}>Force cache miss</Button>
      <Button size="sm" onClick={() => { setCacheHit(true); setExternalMs(500); }}>Slow external call</Button>
      <Button size="sm" onClick={onComplete}>Record diagnosis</Button>
    </LabFrame>
  );
}

function TraceLab({ onComplete }: { onComplete: () => void }) {
  const [spans, setSpans] = useState([
    { name: 'handler', ms: 20 },
    { name: 'db', ms: 80 },
    { name: 'serialize', ms: 5 },
  ]);
  const result = traceRequest(spans);
  return (
    <LabFrame
      title="Distributed tracing explorer"
      objective="Find the slowest teaching span in a request trace."
      scenario="The spans are synthetic. No real tracer is connected."
      expected="The database span is the slowest in the default trace."
      failure="An empty trace cannot name a slow span."
      status={`${result.status}: ${result.detail}`}
      onReset={() => setSpans([
        { name: 'handler', ms: 20 },
        { name: 'db', ms: 80 },
        { name: 'serialize', ms: 5 },
      ])}
    >
      <Button size="sm" onClick={() => setSpans([])}>Clear spans</Button>
      <Button size="sm" onClick={onComplete}>Record trace</Button>
    </LabFrame>
  );
}

function ScaleLab({ onComplete }: { onComplete: () => void }) {
  const [rps, setRps] = useState(300);
  const result = scaleHorizontally({ rps, perInstance: 100, current: 2 });
  return (
    <LabFrame
      title="Horizontal scaling simulator"
      objective="Estimate how many teaching instances a request rate needs."
      scenario="Each instance is assumed to handle 100 teaching requests. This is not a measured capacity test."
      expected="300 teaching requests need 3 instances when each instance handles 100."
      failure="A non-positive per-instance capacity is rejected."
      status={`Needed ${result.needed}. ${result.note.detail}`}
      onReset={() => setRps(300)}
    >
      <Button size="sm" onClick={() => setRps(150)}>Use 150 rps</Button>
      <Button size="sm" onClick={() => setRps(300)}>Use 300 rps</Button>
      <Button size="sm" onClick={onComplete}>Record scale</Button>
    </LabFrame>
  );
}

function TenantLab({ onComplete }: { onComplete: () => void }) {
  const [callerTenant, setCallerTenant] = useState('tenant-a');
  const [rowTenant, setRowTenant] = useState('tenant-a');
  const [predicate, setPredicate] = useState(true);
  const result = isolateTenant({ callerTenant, rowTenant, queryHasTenantPredicate: predicate });
  return (
    <LabFrame
      title="Multi-tenant isolation workbench"
      objective="Require a tenant predicate and hide a row that belongs to another tenant."
      scenario="Tenant ids are synthetic. The laboratory does not query a real multi-tenant database."
      expected="Matching tenants with a predicate stay isolated."
      failure="A missing tenant predicate is a leak risk. A foreign row is denied."
      status={`${result.status}: ${result.detail}`}
      onReset={() => {
        setCallerTenant('tenant-a');
        setRowTenant('tenant-a');
        setPredicate(true);
      }}
    >
      <Button size="sm" onClick={() => setPredicate(false)}>Drop tenant predicate</Button>
      <Button size="sm" onClick={() => { setRowTenant('tenant-b'); setPredicate(true); }}>Read tenant B row</Button>
      <Button size="sm" onClick={onComplete}>Record isolation</Button>
    </LabFrame>
  );
}

function DeployLab({ onComplete }: { onComplete: () => void }) {
  const [stage, setStage] = useState<'build' | 'test' | 'migrate' | 'rollout' | 'health'>('build');
  const [failHealth, setFailHealth] = useState(false);
  const [detail, setDetail] = useState('The teaching pipeline has not started.');
  const [next, setNext] = useState('build');
  return (
    <LabFrame
      title="Backend deployment pipeline simulator"
      objective="Advance a teaching deploy and roll back when health fails."
      scenario="No real deploy, container, or cloud account is used."
      expected="A healthy rollout completes."
      failure="A failed health check stops the rollout and rolls back."
      status={`Stage ${stage}. Next ${next}. ${detail}`}
      onReset={() => {
        setStage('build');
        setFailHealth(false);
        setDetail('The teaching pipeline has not started.');
        setNext('build');
      }}
    >
      <Button size="sm" onClick={() => setFailHealth(true)}>Fail next health check</Button>
      <Button size="sm" onClick={() => {
        const result = advanceDeploy(stage, failHealth);
        setDetail(result.detail);
        setNext(result.next);
        if (result.next === 'test' || result.next === 'migrate' || result.next === 'rollout' || result.next === 'health') {
          setStage(result.next);
        }
      }}>Advance deploy</Button>
      <Button size="sm" onClick={onComplete}>Record deploy</Button>
    </LabFrame>
  );
}

function MigrationLab({ onComplete }: { onComplete: () => void }) {
  const [additive, setAdditive] = useState(true);
  const [dualWrite, setDualWrite] = useState(true);
  const [dropOld, setDropOld] = useState(false);
  const result = planMigration({ additive, dualWrite, dropOld });
  return (
    <LabFrame
      title="Database migration planner"
      objective="Keep an additive change and a compatibility window before dropping an old column."
      scenario="The plan is expand, backfill, switch readers, then contract. No production schema is changed."
      expected="An additive plan can run while old and new code overlap."
      failure="Dropping the old column before a compatibility window is unsafe."
      status={`${result.status}: ${result.detail}`}
      onReset={() => {
        setAdditive(true);
        setDualWrite(true);
        setDropOld(false);
      }}
    >
      <Button size="sm" onClick={() => { setDropOld(true); setDualWrite(false); }}>Drop old column early</Button>
      <Button size="sm" onClick={() => setAdditive(false)}>Skip additive start</Button>
      <Button size="sm" onClick={onComplete}>Record migration</Button>
    </LabFrame>
  );
}

function DesignLab({ onComplete }: { onComplete: () => void }) {
  const [stateless, setStateless] = useState(true);
  const [idempotentWrites, setIdempotentWrites] = useState(true);
  const [timeoutSet, setTimeoutSet] = useState(true);
  const result = reviewSystemDesign({ stateless, idempotentWrites, timeoutSet });
  return (
    <LabFrame
      title="Backend system design workbench"
      objective="Check a teaching sketch for statelessness, idempotent writes, and timeouts."
      scenario="The workbench records a design decision. It does not deploy the system."
      expected="A stateless sketch with timeouts and idempotent retries is an acceptable interview sketch."
      failure="Sticky in-memory session state, unsafe retries, or a missing timeout send the sketch back for rework."
      status={`${result.status}: ${result.detail}`}
      onReset={() => {
        setStateless(true);
        setIdempotentWrites(true);
        setTimeoutSet(true);
      }}
    >
      <Button size="sm" onClick={() => setStateless(false)}>Keep in-memory sessions</Button>
      <Button size="sm" onClick={() => setIdempotentWrites(false)}>Allow unsafe retries</Button>
      <Button size="sm" onClick={() => setTimeoutSet(false)}>Drop timeout</Button>
      <Button size="sm" onClick={onComplete}>Record design</Button>
    </LabFrame>
  );
}

function PathsSection({ onOpenLesson }: { onOpenLesson: (lessonId: string) => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Backend learning paths</h2>
      <p className="mt-2 text-[var(--text-secondary)]">
        These paths reuse published lessons. {BACKEND_LABS.length} laboratories record local evidence.
      </p>
      <ul className="mt-3 space-y-2">
        {BACKEND_PATHS.map((path) => (
          <li key={path.id}>
            <p className="font-medium">{path.title}</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {path.lessonIds.map((lessonId) => (
                <Button key={lessonId} size="sm" variant="secondary" onClick={() => onOpenLesson(lessonId)}>{lessonId}</Button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function InterviewSection({ onOpenInterviews }: { onOpenInterviews: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Interview preparation</h2>
      <p className="mt-2 text-[var(--text-secondary)]">
        Answer from published backend, API, security, and reliability lessons. Do not invent production measurements.
      </p>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        {BACKEND_CHALLENGES.map((challenge) => (
          <li key={challenge.id}>
            <span className="font-medium">{challenge.title}.</span> {challenge.requirements.join(' ')}
          </li>
        ))}
      </ul>
      <div className="mt-3">
        <Button size="sm" variant="primary" onClick={onOpenInterviews}>Open interviews</Button>
      </div>
    </section>
  );
}

function SourcesSection({ onOpenCase, onOpenStudio }: { onOpenCase: (caseId: string) => void; onOpenStudio: () => void }) {
  const cases = [
    'ecs-backend-traffic-spike-hypothetical',
    'ecs-backend-duplicate-payment-hypothetical',
    'ecs-backend-background-jobs-hypothetical',
    'ecs-backend-pool-exhaustion-hypothetical',
    'ecs-backend-slow-api-hypothetical',
    'ecs-backend-tenant-leak-hypothetical',
    'ecs-backend-modular-migration-hypothetical',
    'ecs-backend-external-api-hypothetical',
    'ecs-backend-file-upload-hypothetical',
    'ecs-backend-queue-failure-hypothetical',
    'ecs-backend-idempotent-notify-hypothetical',
    'ecs-backend-zero-downtime-migration-hypothetical',
  ];
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Sources</h2>
      <p className="mt-2 text-[var(--text-secondary)]">
        Case studies on this route are hypothetical teaching scenarios. They are not documented company incidents.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {cases.map((id) => (
          <Button key={id} size="sm" variant="secondary" onClick={() => onOpenCase(id)}>{id}</Button>
        ))}
        <Button size="sm" variant="primary" onClick={onOpenStudio}>Open studio</Button>
      </div>
    </section>
  );
}
