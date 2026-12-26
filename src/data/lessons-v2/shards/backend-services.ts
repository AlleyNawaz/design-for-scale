import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const BACKEND_SERVICES_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-079',
    domainId: 'DOM-12',
    courseId: 'CRS-19',
    moduleId: 'MOD-19-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-074', 'LES-078', 'LES-046'],
    relatedLessonIds: ['LES-080', 'LES-084', 'LES-095'],
    prevLessonId: 'LES-078',
    nextLessonId: 'LES-080',
    tags: ['backend', 'middleware', 'request-lifecycle', 'frameworks', 'graceful-shutdown', 'health-checks'],
    title: 'Application Server Request Lifecycle, Routing, Middleware and Errors',
    summary: 'Follow a request through reverse proxy, router, middleware, auth, validation, service, repository, and response handling, compare major backend ecosystems, and implement graceful shutdown cleanly.',
    outcomePreview: 'You will distinguish liveness vs readiness probes, prevent stack-trace leaks, and compare Node.js, Python, Java, and Go server concurrency models.',
    whyItMatters: 'Frameworks hide plumbing, not architecture. When requests stall under load or drop during deploys, engineers who understand middleware order, error handling, and graceful shutdown recover cleanly.',
    learningObjectives: [
      'Trace every stage of an HTTP backend request lifecycle (correlation ID -> logging -> rate limit -> auth -> validation -> handler -> DB -> safe error map).',
      'Compare Express/Fastify/NestJS (Node event loop), FastAPI/Django (Python ASGI/WSGI), Spring Boot (Java threads/virtual threads), and Go net/http (goroutines).',
      'Implement separate /livez and /readyz probes plus SIGTERM graceful shutdown draining in-flight requests.',
    ],
    prerequisiteReview: [
      { concept: 'Reverse Proxies & L7 LB', recap: 'Nginx/Caddy/Envoy terminate TLS and forward HTTP requests over pooled keep-alive links.', lessonId: 'LES-074' },
    ],
    coreExplanation: {
      intuition: 'A backend service works like airport security: check ID/request size at the door (middleware), scan luggage schema (validation), route to the right desk (controller), process the real rule (service), log the flight record (repository), and never hand passengers raw internal error manuals.',
      definition: 'Web servers (Nginx, Caddy) serve static files and proxy traffic; application servers execute dynamic code. Layered backends separate HTTP transport (controllers/routes), business rules (services), and persistence (repositories). Structured error handlers map domain failures to clean status codes while logging full traces internally keyed by request ID.',
      keyTerms: [
        { term: 'Liveness vs Readiness Probe', meaning: '/livez checks if the process loop is wedged (restart container if failed); /readyz checks DB/cache dependencies (remove from load balancer without killing healthy pods!).' },
        { term: 'Graceful Shutdown (SIGTERM)', meaning: 'Stop accepting new traffic -> fail readiness -> drain active requests up to timeout -> close DB pools -> exit 0.' },
        { term: 'Non-Blocking Event Loop vs Threads', meaning: 'Node.js/Fastify excel at I/O-bound concurrency until synchronous CPU work blocks the loop; Go goroutines and Java 21 virtual threads scale lightweight blocking handlers cleanly.' },
      ],
      mechanics: [
        'Never include raw SQL errors, stack traces, or env secrets in HTTP 500 responses: return generic message + trace/requestId so ops correlate logs safely.',
        'Validate all environment configuration (PORT, DATABASE_URL, secret lengths) eagerly at boot so misconfigured pods crash fast before taking traffic.',
      ],
      internalSteps: [
        'Attach/propagate x-request-id and enforce body size limits.',
        'Execute authn, authz, and strict schema validation before entering domain services.',
        'Map errors consistently and drain sockets cleanly on SIGTERM.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les079-pipe',
        kind: 'flowchart',
        title: 'Backend request processing pipeline',
        caption: 'Centralizing cross-cutting concerns keeps business handlers clean and testable.',
        explanation: 'Every early rejection (401/403/400/429) spares downstream DB capacity.',
        items: [
          { label: 'Proxy / LB', detail: 'TLS + rate limit', tone: 'default' },
          { label: 'Middleware', detail: 'Req ID + Auth + Parse', tone: 'accent' },
          { label: 'Controller', detail: 'Schema validation', tone: 'warn' },
          { label: 'Service / Repo', detail: 'Rules + DB txn', tone: 'ok' },
          { label: 'Error Mapper', detail: 'Safe JSON + log', tone: 'default' },
        ],
      },
      {
        id: 'diag-les079-fw',
        kind: 'comparison',
        title: 'Major backend runtime & framework comparison',
        caption: 'Choose based on team skill, workload shape (I/O vs CPU), and ecosystem.',
        explanation: 'All four build production-grade APIs when operated cleanly.',
        table: {
          headers: ['Ecosystem', 'Primary Frameworks', 'Concurrency Model', 'Watch Out For'],
          rows: [
            ['Node.js / TS', 'Fastify, Express, NestJS', 'Single-thread event loop', 'CPU-heavy loops block all requests'],
            ['Python', 'FastAPI, Django', 'ASGI async / WSGI workers', 'Sync DB calls inside async handlers'],
            ['Java', 'Spring Boot', 'Thread pool / Virtual Threads (21+)', 'JVM heap tuning & startup memory'],
            ['Go', 'net/http, Gin, Chi', 'Lightweight goroutines', 'Explicit error handling & context timeouts'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Preventing cascading restarts from a bad /livez check',
        scenario: 'Ops puts SELECT 1 against PostgreSQL inside /livez. When the DB slows briefly, Kubernetes restarts EVERY healthy API pod simultaneously, multiplying load.',
        steps: [
          'Move the DB dependency check strictly to /readyz so unhealthy pods stop receiving NEW traffic without restarting.',
          'Keep /livez lightweight (process alive, event loop responsive).',
        ],
        conclusion: 'Correct probe separation isolates DB blips instead of triggering self-inflicted restart loops.',
      },
    ],
    codeExamples: [
      {
        title: 'Composable middleware pipeline + safe structured error mapper',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function runPipeline(req, handlers) {
  const dispatch = (i) => {
    if (i >= handlers.length) return { status: 404, body: { error: 'not_found' } };
    try {
      return handlers[i](req, () => dispatch(i + 1));
    } catch {
      return { status: 500, body: { error: 'internal_error', requestId: req.id } };
    }
  };
  return dispatch(0);
}

const auth = (req, next) => req.user ? next() : { status: 401, body: { error: 'unauthorized' } };
const handler = (req) => req.boom ? (() => { throw new Error('secret sql trace'); })() : { status: 200, body: { ok: true, id: req.id } };

console.log('unauth:', JSON.stringify(runPipeline({ id: 'r1' }, [auth, handler])));
console.log('ok:', JSON.stringify(runPipeline({ id: 'r2', user: 'u1' }, [auth, handler])));
console.log('safe500:', JSON.stringify(runPipeline({ id: 'r3', user: 'u1', boom: true }, [auth, handler])));`,
        explanation: [
          'auth short-circuits unauthorized requests before entering the handler.',
          'Caught unexpected exceptions hide internal SQL details behind requestId correlation.',
        ],
        expectedOutput: `unauth: {"status":401,"body":{"error":"unauthorized"}}
ok: {"status":200,"body":{"ok":true,"id":"r2"}}
safe500: {"status":500,"body":{"error":"internal_error","requestId":"r3"}}`,
        executionVerified: true,
        complexity: { time: 'O(m) middleware count', space: 'O(m) call stack' },
      },
    ],
    practicalApplication: {
      summary: 'Forms the operational skeleton of every reliable API service.',
      realSystems: [
        { system: 'Kubernetes Pod Probes', howUsed: 'Drives rolling updates cleanly using /readyz and SIGTERM preStop hooks.' },
        { system: 'Fastify / Gin / Spring Boot Filters', howUsed: 'Attach correlation IDs, body limits, auth checks, and structured error mapping consistently across routes.' },
      ],
    },
    tradeoffs: {
      benefits: ['Zero leaked internal stack traces; zero-downtime rolling deploys.'],
      costsAndLimits: ['Overly deep middleware chains obscure execution order if undocumented.'],
      whenToUse: ['Every production HTTP/RPC service.'],
      whenNotToUse: ['Never skip graceful shutdown or startup env validation.'],
      alternatives: [
        { option: 'Minimal net/http composition', strengths: 'Ultra explicit control flow', weaknesses: 'Slightly more manual wiring', bestFor: 'Small high-perf Go/Node services' },
      ],
    },
    commonMistakes: [
      { mistake: 'Putting external DB health checks inside /livez.', whyItHappens: 'Mixing up liveness with readiness.', howToAvoid: 'Dependency checks belong strictly inside /readyz.' },
      { mistake: 'Sending raw exception.stack in production HTTP responses.', whyItHappens: 'Copying dev error middleware blindly.', howToAvoid: 'Return generic safe message + requestId.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What happens if /livez pings PostgreSQL and the database becomes slow for 15 seconds?',
        options: ['Queries speed up', 'Orchestrator kills and restarts healthy API pods unnecessarily, worsening the outage', 'Cache auto-warms', 'TLS upgrades'],
        correctIndex: 1,
        explanation: 'Use /readyz for dependencies so load balancers pause traffic without triggering restart storms.',
      },
      {
        id: 'q2',
        question: 'Which action happens FIRST on graceful SIGTERM shutdown?',
        options: ['Immediately kill all sockets with process.exit(1)', 'Stop accepting new requests / fail readiness while draining in-flight calls', 'Drop database tables', 'Delete logs'],
        correctIndex: 1,
        explanation: 'Draining in-flight requests prevents aborted checkouts during routine deployments.',
      },
    ],
    exercises: [
      {
        id: 'ex-les079-1',
        title: 'Add request-size limit & timing middleware',
        prompt: 'Write two minimal middleware signatures checking Content-Length > 1MB (return 413) and logging elapsed monotonic ms cleanly.',
        requirements: ['Use performance.now(), not Date.now().'],
        hints: ['Short-circuit 413 before parsing JSON body.'],
        evaluationCriteria: ['Safe rejection before body parsing + monotonic timer.'],
        solution: 'const limitSize = (req, next) => req.bytes > 1024 * 1024 ? { status: 413, body: { error: "payload_too_large" } } : next(); const timer = (req, next) => { const t0 = performance.now(); const res = next(); console.log(req.id, performance.now() - t0); return res; };',
      },
    ],
    interviewConnection: {
      summary: 'Directly evaluated in backend engineering, platform, and Kubernetes readiness rounds.',
      qbankSubjects: ['web-backend', 'cloud-devops', 'sre'],
      commonPrompts: [
        'Explain liveness vs readiness probes and graceful shutdown during a rolling deploy.',
        'Compare Node.js event loop, Go goroutines, and Spring Boot thread pools.',
      ],
      followUps: ['What blocks the Node.js event loop in production?', 'Why validate env vars eagerly on startup?'],
    },
    furtherLearning: [
      { title: 'Caching Strategies, Eviction Policies and Preventing Stampedes', reason: 'Keep hot APIs fast and shield primary databases.', lessonId: 'LES-080' },
    ],
    references: [
      { title: 'Kubernetes Documentation: Liveness, Readiness and Startup Probes', url: 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/', kind: 'doc', note: 'Official probe semantics preventing restart storms.' },
      { title: 'Node.js Documentation: The Event Loop', url: 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick', kind: 'doc', note: 'Non-blocking I/O phases and worker offloading.' },
    ],
  },
  {
    id: 'LES-080',
    domainId: 'DOM-12',
    courseId: 'CRS-19',
    moduleId: 'MOD-19-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.1.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-079', 'LES-075'],
    relatedLessonIds: ['LES-065', 'LES-100', 'LES-098'],
    prevLessonId: 'LES-079',
    nextLessonId: 'LES-081',
    tags: ['caching', 'http-cache', 'etag', 'cache-control', 'stampede', 'singleflight', 'cache-aside'],
    title: 'Caching Strategies, Eviction Policies and Preventing Stampedes',
    summary: 'Combine HTTP caching (Cache-Control, ETag, 304, Vary) with backend caching (cache-aside, write-through, write-behind), TTL jitter, negative caching, and singleflight stampede prevention.',
    outcomePreview: 'You will stop thundering-herd cache stampedes with request coalescing and configure safe Cache-Control headers.',
    whyItMatters: 'Caching gives massive speedups when right and catastrophic stale-data leaks or DB meltdowns when misconfigured (like marking private user JSON as Cache-Control: public!).',
    learningObjectives: [
      'Compare Cache-Aside, Read-Through, Write-Through, and Write-Behind consistency and durability trade-offs.',
      'Configure HTTP Cache-Control (public/private/no-cache/no-store/max-age/s-maxage), ETag, If-None-Match (304), and Vary correctly.',
      'Prevent cache stampedes (thundering herd) using request coalescing (singleflight), TTL jitter, and stale-while-revalidate.',
    ],
    prerequisiteReview: [
      { concept: 'CDNs & Edge Caching', recap: 'Shared edge caches serve identical public responses near users.', lessonId: 'LES-075' },
    ],
    coreExplanation: {
      intuition: 'A cache is a nearby copy of data that was expensive to fetch. If a profile lives in the database, the first request pays the full trip. Later requests can reuse the nearby copy until that copy expires or is thrown away.',
      definition: 'Caching stores a copy of a result closer to the caller. A cache hit means the copy was found and reused. A cache miss means the caller must load the original source. Time to live (TTL) is how long a copy may be reused. Eviction removes copies when memory is full. Invalidation removes or refreshes a copy because the original data changed.',
      keyTerms: [
        { term: 'Latency', meaning: 'How long one request waits. Caching helps when the wait to the database or origin is much larger than the wait to local memory or a nearby edge.' },
        { term: 'Cache hit and cache miss', meaning: 'Hit: reuse the nearby copy. Miss: load the source, then usually store the result for later callers.' },
        { term: 'TTL, eviction, invalidation', meaning: 'TTL expires a copy by time. Eviction drops copies under memory pressure, often with LRU or LFU. Invalidation deletes or updates a copy after a write.' },
        { term: 'Cache-Control: no-cache vs no-store', meaning: 'no-cache allows storing but forces revalidation before reuse. no-store forbids caching. Use no-store for sensitive auth or banking responses.' },
        { term: 'Cache stampede', meaning: 'A hot key expires and many concurrent misses hit the primary database at once.' },
        { term: 'Singleflight', meaning: 'Share one in-flight load among concurrent callers asking for the same missing key.' },
      ],
      mechanics: [
        'Start with the expensive step. A database read, a remote API, or a rendered page can take tens or hundreds of milliseconds. Keeping a frequent result in process memory, Redis, or a CDN cuts that wait and protects the origin.',
        'Cache-aside: check the cache, load the database on a miss, then store the result with a TTL. Write-through updates cache and database together. Write-behind writes the cache first and flushes later, which can lose data if the node crashes.',
        'Expiration is not the same as correctness. A TTL bounds staleness. After a write, delete or update the cache key so readers do not keep the old value until TTL ends. This is cache invalidation, and it is the usual source of stale-data bugs.',
        'When memory is full, the cache must evict something. LRU drops the least recently used item. LFU drops the least frequently used item. Unbounded caches eventually exhaust RAM.',
        'A cache is a second copy, so it can disagree with the database. Readers may see stale data during replication lag, failed invalidation, or a TTL that is too long. Choose the staleness the product can accept, then document it.',
        'Privacy trap: never emit Cache-Control: public on personalized endpoints returning user emails or balances. Use private or no-store.',
        'Add random TTL jitter so thousands of keys warmed at boot do not expire in the same second. Pair jitter with singleflight so one miss does not become a database stampede.',
      ],
      internalSteps: [
        'Check HTTP Cache-Control + ETag before adding Redis.',
        'Use Cache-Aside + jittered TTL + explicit invalidation on write.',
        'Coalesce concurrent hot misses via singleflight.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les080-cmp',
        kind: 'comparison',
        title: 'Backend caching write strategies',
        caption: 'Write-Behind trades durability risk for write latency.',
        explanation: 'Default to Cache-Aside for read-heavy APIs.',
        table: {
          headers: ['Strategy', 'Write Path', 'Data Loss Risk', 'Best For'],
          rows: [
            ['Cache-Aside', 'Update DB + delete cache key', 'None (DB authoritative)', 'General read-heavy APIs'],
            ['Write-Through', 'Update cache + DB sync', 'Low', 'Read-immediately-after-write hot keys'],
            ['Write-Behind', 'Write cache, flush DB async', 'High if node crashes', 'Disposable counters/analytics'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Stopping 1,000 concurrent DB misses with singleflight',
        scenario: 'Homepage trending cache expires while 1,000 RPS arrive simultaneously.',
        steps: [
          'First request creates an entry in inFlight.set("trending", fetchDbPromise).',
          'Next 999 concurrent callers await the exact same promise.',
          'When it settles, finally() removes the entry -> 1 DB query instead of 1,000.',
        ],
        conclusion: 'Singleflight protects primary DBs cleanly with 10 lines of code.',
      },
    ],
    codeExamples: [
      {
        title: 'Singleflight request coalescer tested with concurrent callers',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function createSingleflight() {
  const inflight = new Map();
  return async (key, loader) => {
    if (inflight.has(key)) return inflight.get(key);
    const p = Promise.resolve().then(loader).finally(() => inflight.delete(key));
    inflight.set(key, p);
    return p;
  };
}

const run = createSingleflight();
let dbCalls = 0;
const load = async () => { dbCalls++; return 'cached-home'; };
const results = await Promise.all([run('home', load), run('home', load), run('home', load)]);
console.log('results:', results.length, '| dbCalls:', dbCalls);`,
        explanation: [
          'All three concurrent calls share one in-flight Promise and execute only 1 DB load.',
          'finally() cleans up the key even if loader throws so future retries recover.',
        ],
        expectedOutput: `results: 3 | dbCalls: 1`,
        executionVerified: true,
        complexity: { time: 'O(1) map check', space: 'O(in-flight keys)' },
      },
    ],
    practicalApplication: {
      summary: 'Prevents both stale PII leaks and thundering-herd DB outages.',
      realSystems: [
        { system: 'Cloudflare / Nginx Stale-While-Revalidate', howUsed: 'Serves cached edge response immediately while refreshing asynchronously in the background.' },
        { system: 'Go x/sync/singleflight', howUsed: 'Coalesces thousands of simultaneous cache-miss lookups for hot keys into one origin fetch.' },
      ],
    },
    tradeoffs: {
      benefits: ['Massive read offload and predictable DB load during expiries.'],
      costsAndLimits: ['Caches introduce invalidation bugs and memory limits (always bound with LRU/LFU).'],
      whenToUse: ['Read-heavy hot keys and immutable hashed assets (Cache-Control: immutable).'],
      whenNotToUse: ['Never cache private user payloads under public shared CDN headers.'],
      alternatives: [
        { option: 'DB Covering Index / Materialized View', strengths: 'Simpler single source of truth', weaknesses: 'Still uses DB CPU', bestFor: 'Moderate traffic (< 1k QPS)' },
      ],
    },
    commonMistakes: [
      { mistake: 'Confusing Cache-Control: no-cache with no-store.', whyItHappens: 'Misleading header naming.', howToAvoid: 'Use no-store for sensitive secrets/balances that must never hit disk.' },
      { mistake: 'Forgetting finally() cleanup in singleflight.', whyItHappens: 'Rejected promise stays cached forever.', howToAvoid: 'Always delete from in-flight map inside finally().' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which Cache-Control directive guarantees sensitive bank response data is NEVER stored by browsers or CDNs?',
        options: ['public, max-age=0', 'no-cache', 'no-store', 'immutable'],
        correctIndex: 2,
        explanation: 'no-store forbids caching outright, whereas no-cache allows storage with revalidation.',
      },
      {
        id: 'q2',
        question: 'How does singleflight prevent a cache stampede?',
        options: ['Drops all users', 'Coalesces concurrent misses for the same key into one single downstream load', 'Disables TTL', 'Writes to disk'],
        correctIndex: 1,
        explanation: 'Sharing the single in-flight promise cuts N concurrent DB hits down to 1.',
      },
    ],
    exercises: [
      {
        id: 'ex-les080-1',
        title: 'Choose Cache-Control headers for 2 routes',
        prompt: 'Write safe Cache-Control headers for: (a) /assets/app-8f2a9c.js (content-hashed build asset), (b) /api/me/billing-card.',
        requirements: ['Maximize speed on static asset; protect privacy on billing route.'],
        hints: ['immutable vs no-store.'],
        evaluationCriteria: ['Accurate safe headers with justification.'],
        solution: '(a) Cache-Control: public, max-age=31536000, immutable. (b) Cache-Control: private, no-store (never store card/account details in shared or disk caches).',
      },
    ],
    interviewConnection: {
      summary: 'High-frequency backend performance and system design topic.',
      qbankSubjects: ['web-backend', 'high-level-design'],
      commonPrompts: [
        'Explain Cache-Aside vs Write-Through vs Write-Behind and how to prevent cache stampedes.',
        'What is the difference between ETag revalidation (304), no-cache, and no-store?',
      ],
      followUps: ['How does negative caching stop cache penetration attacks?', 'Why delete cache key on update instead of overwriting it?'],
    },
    furtherLearning: [
      { title: 'Background Jobs, Cron Schedules, Presigned Uploads and Backend Testing', reason: 'Offload slow media and async tasks safely from HTTP threads.', lessonId: 'LES-081' },
    ],
    references: [
      { title: 'RFC 9111: HTTP Caching', url: 'https://www.rfc-editor.org/rfc/rfc9111.html', kind: 'rfc', note: 'Standard semantics for Cache-Control, freshness, ETag, and Vary.' },
      { title: 'MDN: HTTP Caching', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching', kind: 'doc', note: 'Practical header guide with conditional 304 flows.' },
    ],
  },
  {
    id: 'LES-081',
    domainId: 'DOM-12',
    courseId: 'CRS-19',
    moduleId: 'MOD-19-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-079'],
    relatedLessonIds: ['LES-080', 'LES-116'],
    prevLessonId: 'LES-080',
    nextLessonId: 'LES-082',
    tags: ['file-uploads', 'presigned-urls', 'background-jobs', 'range-requests', 'backend-testing'],
    title: 'Background Jobs, Cron Schedules, Presigned Uploads and Backend Testing',
    summary: 'Handle large file uploads securely (magic-byte checks, size caps, safe filenames, presigned object-storage URLs, Range downloads) and offload slow tasks to durable background jobs.',
    outcomePreview: 'You will prevent path traversal and OOM upload crashes using presigned URLs, strict allowlists, and async workers.',
    whyItMatters: 'Buffering 500 MB video uploads inside Node/Python RAM crashes API servers quickly, and trusting client filenames lets attackers overwrite system files (../../etc/passwd).',
    learningObjectives: [
      'Design direct-to-object-storage presigned upload flows removing heavy bytes from API servers.',
      'Enforce upload security: byte size limits, extension + magic-byte MIME verification, generated UUID storage names, Content-Disposition: attachment on untrusted downloads.',
      'Test backend handlers cleanly across unit, integration, and contract layers using temporary fixtures.',
    ],
    prerequisiteReview: [
      { concept: 'Request Lifecycle', recap: 'Keep HTTP handlers short and non-blocking.', lessonId: 'LES-079' },
    ],
    coreExplanation: {
      intuition: 'Instead of asking the hotel receptionist to carry a guest 200 lb trunk across the lobby, issue a signed luggage-bay pass (presigned URL) so the guest drops it straight into the warehouse and brings back the receipt.',
      definition: 'Presigned URLs grant short-lived scoped PUT/GET authorization straight against object storage (S3/GCS). Background jobs decouple slow work (PDFs, emails, transcoding, malware scans) via durable queues with retries and idempotency keys. Safe download headers prevent browser HTML execution from user uploads.',
      keyTerms: [
        { term: 'Path Traversal (../)', meaning: 'Unsanitized filename "../../app/config.json" escaping the upload root directory.' },
        { term: 'Magic-Byte Validation', meaning: 'Checking actual leading file bytes (e.g., PNG 89 50 4E 47) rather than trusting spoofable Content-Type headers.' },
        { term: 'HTTP Range Requests (206)', meaning: 'Partial byte-range delivery allowing video seeking and resumable downloads cleanly.' },
      ],
      mechanics: [
        'Never serve untrusted user uploads from your primary app origin with inline HTML/SVG rendering (XSS vector!). Serve from a separate sandbox domain with Content-Disposition: attachment and X-Content-Type-Options: nosniff.',
        'For resumable multi-GB uploads, split files into numbered chunks tracked by uploadId and verify SHA-256 checksums before assembling final object keys.',
      ],
      internalSteps: [
        'Authenticate user -> validate declared size + MIME allowlist -> create DB metadata row (PENDING).',
        'Return short-lived presigned PUT URL keyed by random UUID (never user filename).',
        'Object event triggers async malware/resize worker -> flips status to READY.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les081-upload',
        kind: 'sequence',
        title: 'Secure Presigned Direct-to-Storage Upload Flow',
        caption: 'Keeps large binary streams off application RAM and CPU completely.',
        explanation: 'API authorizes and tracks metadata while object storage handles heavy bandwidth.',
        messages: [
          { from: 'Client', to: 'API', label: 'POST /uploads/init (type, bytes)' },
          { from: 'API', to: 'Client', label: '200 { uploadId, putUrl (5m TTL) }' },
          { from: 'Client', to: 'ObjectStorage', label: 'PUT binary straight to UUID key' },
          { from: 'ObjectStorage', to: 'Worker', label: 'Event -> magic-byte scan -> mark READY' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Defeating spoofed .png uploads containing HTML script tags',
        scenario: 'Attacker uploads evil.html renamed to avatar.png with Content-Type: image/png.',
        steps: [
          'Magic-byte inspection sees "<html>" instead of PNG header 89 50 4E 47 -> rejects immediately.',
          'Serving accepted files from a dedicated CDN domain with nosniff blocks script execution even if bypassed.',
        ],
        conclusion: 'Validate real bytes and isolate untrusted origins.',
      },
    ],
    codeExamples: [
      {
        title: 'Safe upload validator (extension allowlist, path sanitization, PNG magic bytes)',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `import path from 'node:path';
const ALLOWED_EXT = new Set(['.png', '.jpg']);
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

function validateUpload({ filename, bytes, sizeLimit = 5_000_000 }) {
  const base = path.basename(filename);
  const ext = path.extname(base).toLowerCase();
  if (!ALLOWED_EXT.has(ext)) return { ok: false, error: 'disallowed_extension' };
  if (bytes.length === 0 || bytes.length > sizeLimit) return { ok: false, error: 'invalid_size' };
  if (ext === '.png' && !bytes.subarray(0, 4).equals(PNG_MAGIC)) {
    return { ok: false, error: 'bad_magic_bytes' };
  }
  return { ok: true, ext };
}

console.log('good png:', JSON.stringify(validateUpload({ filename: '../../cat.png', bytes: PNG_MAGIC })));
console.log('spoofed:', JSON.stringify(validateUpload({ filename: 'evil.png', bytes: Buffer.from('<scr') })));
console.log('bad ext:', JSON.stringify(validateUpload({ filename: 'shell.php', bytes: Buffer.from('x') })));`,
        explanation: [
          'path.basename strips traversal segments; in production, discard user filename completely and store under a random UUID.',
          'Magic-byte comparison catches spoofed HTML renamed to .png immediately.',
        ],
        expectedOutput: `good png: {"ok":true,"ext":".png"}
spoofed: {"ok":false,"error":"bad_magic_bytes"}
bad ext: {"ok":false,"error":"disallowed_extension"}`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Standard safe pattern across cloud apps handling user media.',
      realSystems: [
        { system: 'S3 Presigned PUT + Quarantine Bucket', howUsed: 'Scans uploaded files asynchronously before promoting to public CDN bucket.' },
        { system: 'Dedicated Media CDN Subdomain', howUsed: 'Serves user attachments isolated from app cookies with X-Content-Type-Options: nosniff.' },
      ],
    },
    tradeoffs: {
      benefits: ['Protects API memory and neutralizes common upload RCE/XSS flaws.'],
      costsAndLimits: ['Requires configuring CORS on object storage and cleanup cron for abandoned PENDING uploads.'],
      whenToUse: ['Any file upload larger than tiny avatars or untrusted user attachments.'],
      whenNotToUse: ['Never trust client Content-Type header or write user filenames directly to disk.'],
      alternatives: [
        { option: 'Streaming proxy upload', strengths: 'Centralizes scan inline', weaknesses: 'Consumes API bandwidth', bestFor: 'Small internal admin forms' },
      ],
    },
    commonMistakes: [
      { mistake: 'Building file paths via path.join(ROOT, req.query.file) without boundary check.', whyItHappens: 'Allows ../../etc/passwd traversal.', howToAvoid: 'Use generated UUID storage keys and verify resolved paths start with ROOT + sep.' },
      { mistake: 'Leaving SVG uploads inline on the app origin.', whyItHappens: 'SVGs can embed executable JavaScript.', howToAvoid: 'Sanitize SVGs or serve downloads from a separate sandbox domain with attachment disposition.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why are presigned object-storage URLs preferred for large file uploads?',
        options: ['They bypass HTTPS', 'Heavy binary bytes flow directly to object storage without exhausting API server RAM/bandwidth', 'They disable authentication', 'They shrink video automatically'],
        correctIndex: 1,
        explanation: 'The backend only issues short-lived scoped authorization and manages small metadata rows.',
      },
      {
        id: 'q2',
        question: 'Why check magic bytes in addition to file extension?',
        options: ['Speeds up DNS', 'Extensions and Content-Type headers are trivially spoofed by clients', 'Compresses files', 'Required by HTTP/2'],
        correctIndex: 1,
        explanation: 'Inspecting leading binary signatures catches disguised scripts or invalid formats early.',
      },
    ],
    exercises: [
      {
        id: 'ex-les081-1',
        title: 'Clean up abandoned presigned uploads',
        prompt: 'A user requests a presigned PUT URL, receives PENDING metadata, then closes the tab. Design the cleanup mechanism.',
        requirements: ['Avoid deleting active uploads mid-stream.'],
        hints: ['Object storage lifecycle rules + grace period > URL TTL.'],
        evaluationCriteria: ['Safe expiration buffer longer than signed URL TTL.'],
        solution: 'Set a 5-minute presigned PUT TTL, sweep DB rows still PENDING past 1 hour (mark EXPIRED), and configure an S3 bucket lifecycle policy expiring unconfirmed quarantine objects after 24 hours.',
      },
    ],
    interviewConnection: {
      summary: 'Frequently tested in backend security, media upload, and YouTube/Dropbox HLD rounds.',
      qbankSubjects: ['web-backend', 'security', 'high-level-design'],
      commonPrompts: [
        'Design a secure file upload and download endpoint supporting 2 GB videos.',
        'How do you defend against path traversal and disguised executable uploads?',
      ],
      followUps: ['How do HTTP 206 Range requests power video seeking?', 'Why is serving SVG inline on your main domain dangerous?'],
    },
    furtherLearning: [
      { title: 'Sessions, JWTs, Refresh Token Rotation and Authorization (RBAC/ABAC)', reason: 'Secure who can initiate requests and uploads.', lessonId: 'LES-082' },
    ],
    references: [
      { title: 'OWASP File Upload Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html', kind: 'standard', note: 'Comprehensive upload allowlist, isolation, and scanning defenses.' },
      { title: 'RFC 9110: Range Requests (HTTP 206)', url: 'https://www.rfc-editor.org/rfc/rfc9110.html#section-14', kind: 'rfc', note: 'Partial content byte-range download specification.' },
    ],
  },
  {
    id: 'LES-082',
    domainId: 'DOM-12',
    courseId: 'CRS-19',
    moduleId: 'MOD-19-02',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.1.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-077', 'LES-079'],
    relatedLessonIds: ['LES-083', 'LES-115', 'LES-116'],
    prevLessonId: 'LES-081',
    nextLessonId: 'LES-083',
    tags: ['auth', 'sessions', 'jwt', 'refresh-rotation', 'rbac', 'abac', 'password-hashing'],
    title: 'Sessions, JWTs, Refresh Token Rotation and Authorization (RBAC/ABAC)',
    summary: 'Separate Authentication from Authorization, hash passwords safely (Argon2id/scrypt), compare server sessions vs signed JWTs honestly, implement refresh-token reuse detection, and design RBAC/ABAC/ReBAC checks.',
    outcomePreview: 'You will explain why signed JWTs are NOT encrypted, revoke compromised token families cleanly, and stop BOLA/IDOR authorization bugs.',
    whyItMatters: 'Auth mistakes create instant account takeover or cross-tenant data leaks. Treating a base64 JWT payload as secret or skipping per-object ownership checks causes severe breaches.',
    learningObjectives: [
      'Distinguish Authentication (who you are) from Authorization (what resource you may touch) and prevent IDOR/BOLA bugs.',
      'Explain salted slow password hashing (Argon2id/scrypt/bcrypt) vs fast hashes (SHA-256) and why signed JWS JWTs are base64-readable (NOT encrypted!).',
      'Compare opaque server-side sessions (Redis/DB) against short-lived JWT access tokens + rotating refresh tokens with reuse detection.',
    ],
    prerequisiteReview: [
      { concept: 'Cookie Security Attributes', recap: 'Use HttpOnly + Secure + SameSite cookies on web apps.', lessonId: 'LES-077' },
    ],
    coreExplanation: {
      intuition: 'A server session is a coat-check ticket: the number means nothing without looking up the rack (instant revocation!). A JWT is a stamped concert wristband: guards check the stamp offline fast, yet anyone can read the printed text, and cancelling it before midnight takes an extra ban list.',
      definition: 'Authentication verifies identity using passwords (hashed with memory-hard Argon2id/scrypt), MFA/TOTP, or WebAuthn passkeys. Authorization checks permissions via RBAC (roles), ABAC (attributes like tenant/region), or ReBAC (graph relationships like owner/editor). Refresh rotation replaces each refresh token on use and revokes the entire token family if an old token replays.',
      keyTerms: [
        { term: 'Signed JWT (JWS) != Encrypted JWT (JWE)', meaning: 'A standard JWT payload is simply Base64URL-encoded JSON. Anyone intercepting it can read every claim! Never put passwords or SSNs inside JWT claims.' },
        { term: 'Refresh Token Reuse Detection', meaning: 'If a previously rotated refresh token arrives again, assume theft and immediately revoke ALL tokens in that session family.' },
        { term: 'IDOR / BOLA', meaning: 'Checking that the user is logged in (401) while forgetting to verify req.user.id === doc.ownerId (403).' },
      ],
      mechanics: [
        'Authentication answers who the caller is. Authorization answers which resource that caller may read or change. A logged-in user who can open another user invoice by changing the ID has an authorization bug, even if login worked.',
        'Store passwords with a salted slow hash. Never store plaintext passwords, and never treat a signed JWT payload as secret. Anyone who can read the token can decode the claims.',
        'Session fixation fix: always regenerate a fresh random session ID right after login or privilege elevation.',
        'For browser-only web apps hitting one backend, opaque server-side sessions in Redis or PostgreSQL are simpler, instantly revocable, and leak zero payload claims.',
        'Short-lived JWT access tokens of 5 to 15 minutes only earn their complexity in multi-service APIs or federated OIDC flows.',
      ],
      internalSteps: [
        'Hash passwords with Argon2id/scrypt + unique per-user random salt; compare using timingSafeEqual.',
        'Pick HttpOnly cookie session or short-lived JWT + rotating refresh token.',
        'Enforce object-level authorization (owner + tenant check) inside every mutating and read query.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les082-cmp',
        kind: 'comparison',
        title: 'Opaque Server Sessions vs Signed JWTs',
        caption: 'Neither is universally better; pick based on revocation and topology needs.',
        explanation: 'Default to opaque sessions for single-backend web apps.',
        table: {
          headers: ['Trait', 'Server Session (Redis/DB)', 'Short-Lived JWT + Refresh'],
          rows: [
            ['Instant Logout/Revoke', 'Immediate (delete row)', 'Delayed until TTL (or denylist)'],
            ['Payload Visibility', 'Opaque random ID', 'Readable Base64URL JSON (never secret!)'],
            ['Cross-Service Verify', 'Needs central store / introspection', 'Offline signature check via JWKS'],
            ['Best For', 'Web apps & BFF architectures', 'Federated APIs, mobile + OIDC'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Catching stolen refresh token replay',
        scenario: 'User logs in (R1). Attacker steals R1. User refreshes -> gets R2 (R1 marked rotated). Attacker replays R1.',
        steps: [
          'Server sees R1 belongs to family F1 and was ALREADY used/rotated.',
          'Server assumes compromise, revokes entire family F1 (including R2), forcing clean re-login with MFA.',
        ],
        conclusion: 'One-time rotation turns silent long-lived theft into an immediate detected revocation.',
      },
    ],
    codeExamples: [
      {
        title: 'Salted scrypt hashing + constant-time verify + refresh reuse detection',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (node:crypto)',
        runCommand: 'node example.mjs',
        code: `import crypto from 'node:crypto';
function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = crypto.scryptSync(pw, salt, 32).toString('hex');
  return \`\${salt}:\${key}\`;
}
function verifyPassword(pw, stored) {
  const [salt, expectedHex] = stored.split(':');
  const actual = crypto.scryptSync(pw, salt, 32);
  const expected = Buffer.from(expectedHex, 'hex');
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

const stored = hashPassword('correct horse battery');
console.log('good pw:', verifyPassword('correct horse battery', stored));
console.log('bad pw:', verifyPassword('wrong', stored));

// Show JWT payload is plainly readable (NOT encrypted!)
const jwtPayload = Buffer.from(JSON.stringify({ sub: 'u42', role: 'user' })).toString('base64url');
console.log('decoded jwt claim:', Buffer.from(jwtPayload, 'base64url').toString());`,
        explanation: [
          'scrypt adds memory-hardness slowing brute-force cracking, with unique random salt defeating rainbow tables.',
          'timingSafeEqual avoids byte-by-byte timing side channels.',
          'Base64URL JWT decoding demonstrates visibly that signed claims remain plaintext to anyone inspecting the token.',
        ],
        expectedOutput: `good pw: true
bad pw: false
decoded jwt claim: {"sub":"u42","role":"user"}`,
        executionVerified: true,
        complexity: { time: 'Deliberately slow scrypt KDF', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Forms the identity backbone of production SaaS and API platforms.',
      realSystems: [
        { system: 'Auth0 / Keycloak / Ory', howUsed: 'Enforce rotating refresh families, WebAuthn passkeys, and short-lived JWKS-signed access tokens.' },
        { system: 'PostgreSQL / Redis Session Stores', howUsed: 'Store opaque session IDs enabling immediate single-click logout and revocation across devices.' },
      ],
    },
    tradeoffs: {
      benefits: ['Instant detection of stolen refresh tokens; strong password cracking resistance.'],
      costsAndLimits: ['Rotation requires atomic DB updates to handle legitimate concurrent browser tab refreshes gracefully (short grace window).'],
      whenToUse: ['Always hash passwords with Argon2id/scrypt; enforce tenant/owner authz on every single endpoint.'],
      whenNotToUse: ['Never use plain SHA-256/MD5 for passwords or put secret data inside unencrypted JWT claims.'],
      alternatives: [
        { option: 'WebAuthn / Passkeys', strengths: 'Phishing-resistant public-key auth', weaknesses: 'Recovery UX needs care', bestFor: 'High-value consumer & enterprise accounts' },
      ],
    },
    commonMistakes: [
      { mistake: 'Checking JWT validity without checking exp, iss, aud, and pinned signing algorithm.', whyItHappens: 'Trusting alg: "none" or cross-app tokens.', howToAvoid: 'Pin expected algorithms (RS256/EdDSA) and verify iss/aud/exp strictly.' },
      { mistake: 'Skipping resource ownership check after verifying login (BOLA/IDOR).', whyItHappens: 'Assuming valid JWT implies access to /orders/999.', howToAvoid: 'Filter queries by WHERE id = ? AND tenant_id = ? AND owner_id = ?.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Can anyone holding a standard signed JWT (JWS) read the JSON inside its payload?',
        options: ['No, HS256/RS256 encrypts it', 'Yes, the payload is only Base64URL-encoded; signing guarantees integrity, not confidentiality', 'Only admins can decode it', 'Only after expiration'],
        correctIndex: 1,
        explanation: 'Never place secrets, SSNs, or passwords inside standard JWS JWT claims.',
      },
      {
        id: 'q2',
        question: 'Why must servers rotate session IDs right after login?',
        options: ['Saves RAM', 'Prevents session fixation attacks where an attacker pre-sets a victim session ID', 'Skips HTTPS', 'Faster SQL joins'],
        correctIndex: 1,
        explanation: 'Generating a fresh unpredictable ID invalidates any pre-login cookie value.',
      },
    ],
    exercises: [
      {
        id: 'ex-les082-1',
        title: 'Spot a BOLA/IDOR bug in an invoice endpoint',
        prompt: 'Handler: GET /api/invoices/:id runs requireAuth(), then db.query("SELECT * FROM invoices WHERE id = $1", [req.params.id]). State the flaw and exact fix.',
        requirements: ['Fix both single-user and multi-tenant isolation.'],
        hints: ['Bind req.user.tenantId and owner/role predicate.'],
        evaluationCriteria: ['Enforces tenant + ownership check and returns 404/403 cleanly.'],
        solution: 'Any logged-in user can guess id=102 and read another customer invoice (BOLA/IDOR). Fix: SELECT ... WHERE id = $1 AND tenant_id = $2 AND (owner_id = $3 OR $4 = "admin"), returning 404 if absent.',
      },
    ],
    interviewConnection: {
      summary: 'One of the most frequently asked security + backend design questions.',
      qbankSubjects: ['security', 'web-backend', 'api-design'],
      commonPrompts: [
        'Compare opaque server sessions vs JWTs with refresh token rotation.',
        'Explain RBAC vs ABAC vs ReBAC and how to stop IDOR vulnerabilities.',
      ],
      followUps: ['Why does Argon2id beat SHA-256 for passwords?', 'How do you handle two browser tabs refreshing the same token simultaneously?'],
    },
    furtherLearning: [
      { title: 'OAuth 2.0 Authorization Code + PKCE and OpenID Connect (OIDC)', reason: 'Delegate sign-in cleanly across third-party apps and SPAs.', lessonId: 'LES-083' },
    ],
    references: [
      { title: 'OWASP Password Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html', kind: 'standard', note: 'Current Argon2id / scrypt cost guidance.' },
      { title: 'RFC 7519: JSON Web Token (JWT)', url: 'https://www.rfc-editor.org/rfc/rfc7519.html', kind: 'rfc', note: 'Official JWS vs JWE distinction and registered claims.' },
    ],
  },
  {
    id: 'LES-083',
    domainId: 'DOM-12',
    courseId: 'CRS-19',
    moduleId: 'MOD-19-02',
    lessonType: 'architecture',
    difficulty: 'Advanced',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-082', 'LES-072'],
    relatedLessonIds: ['LES-115', 'LES-116'],
    prevLessonId: 'LES-082',
    nextLessonId: 'LES-084',
    tags: ['oauth2', 'pkce', 'oidc', 'jwks', 'id-token', 'access-token', 'sso'],
    title: 'OAuth 2.0 Authorization Code + PKCE and OpenID Connect (OIDC)',
    summary: 'Master delegated authorization (OAuth 2.0) and federated login (OIDC): Authorization Code + PKCE, state/nonce CSRF guards, ID vs Access tokens, JWKS verification, Client Credentials, and Device flow.',
    outcomePreview: 'You will trace the full PKCE S256 challenge/verifier exchange and verify redirect URIs and token audiences strictly.',
    whyItMatters: 'Deprecated OAuth Implicit flow and missing state/PKCE checks expose authorization codes and tokens right inside browser URL histories and open redirects.',
    learningObjectives: [
      'Separate OAuth 2.0 (delegated API authorization) from OpenID Connect (authentication identity layer adding ID Token + UserInfo + Discovery).',
      'Trace Authorization Code + PKCE (code_verifier -> SHA-256 code_challenge) step by step including state (CSRF) and nonce (replay).',
      'Pick Client Credentials for machine-to-machine jobs and Device Authorization for smart TVs/CLIs.',
    ],
    prerequisiteReview: [
      { concept: 'JWTs & Refresh Tokens', recap: 'Access tokens call resource APIs; ID tokens prove user identity to the client app.', lessonId: 'LES-082' },
    ],
    coreExplanation: {
      intuition: 'OAuth is giving a valet car key that unlocks only the driver door and caps speed (limited scope) without handing over your master house key (password). PKCE locks the temporary claim ticket with a secret math puzzle only the original app knows.',
      definition: 'OAuth 2.0 defines 4 roles: Resource Owner (user), Client (app), Authorization Server (issues tokens), and Resource Server (API verifying tokens). OpenID Connect (OIDC) sits on top of OAuth 2.0, adding a signed ID Token, /userinfo endpoint, and /.well-known/openid-configuration discovery with rotating JWKS public keys.',
      keyTerms: [
        { term: 'PKCE (Proof Key for Code Exchange)', meaning: 'Client generates random code_verifier, sends S256 hash code_challenge during /authorize, then reveals raw code_verifier at /token so stolen auth codes are useless.' },
        { term: 'state vs nonce', meaning: 'state binds the redirect back to the user browser session (stops login CSRF); nonce lives inside the OIDC ID Token (stops replay).' },
        { term: 'ID Token vs Access Token', meaning: 'ID Token is strictly for the CLIENT app to know who logged in (never send it to call backend APIs!); Access Token authorizes Resource Server calls.' },
      ],
      mechanics: [
        'Always validate redirect_uri via EXACT string match against pre-registered URLs: never prefix/regex matching (prevents open-redirect code theft!).',
        'Check token audience (aud), issuer (iss), expiration (exp), and signature via cached JWKS public keys.',
      ],
      internalSteps: [
        'Generate random state, nonce, and code_verifier; compute S256 code_challenge.',
        'Redirect user to /authorize; validate consent + exact redirect_uri.',
        'Verify returned state matches session; POST code + code_verifier to /token.',
        'Verify ID Token signature via JWKS, iss, aud, nonce, and exp.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les083-pkce',
        kind: 'sequence',
        title: 'OAuth 2.0 Authorization Code + PKCE Flow',
        caption: 'Even if an attacker intercepts the short-lived auth code, they lack code_verifier to redeem it.',
        explanation: 'Required by OAuth 2.1 for both public (SPA/mobile) and confidential clients.',
        messages: [
          { from: 'App', to: 'AuthServer', label: 'GET /authorize (state, code_challenge=S256(verifier))' },
          { from: 'AuthServer', to: 'App', label: '302 callback?code=ABC&state=XYZ' },
          { from: 'App', to: 'AuthServer', label: 'POST /token (code=ABC, code_verifier)' },
          { from: 'AuthServer', to: 'App', label: '200 { access_token, id_token }' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Selecting the right OAuth flow per client type',
        scenario: 'System has a web SPA, a nightly billing cron service, and a headless CLI tool.',
        steps: [
          'Web SPA -> Authorization Code + PKCE (never Implicit flow).',
          'Nightly billing cron -> Client Credentials flow (machine-to-machine, no human).',
          'Headless CLI -> Device Authorization flow (shows short code to approve on phone/browser).',
        ],
        conclusion: 'Matching flow to client trust model prevents leaking passwords or long-lived client secrets.',
      },
    ],
    codeExamples: [
      {
        title: 'Generating and verifying PKCE S256 challenge/verifier in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (node:crypto)',
        runCommand: 'node example.mjs',
        code: `import crypto from 'node:crypto';
const challengeOf = (verifier) => crypto.createHash('sha256').update(verifier).digest('base64url');
const verifier = crypto.randomBytes(32).toString('base64url');
const challenge = challengeOf(verifier);

console.log('matches valid verifier:', challengeOf(verifier) === challenge);
console.log('rejects attacker guess:', challengeOf('attacker-guess') === challenge);`,
        explanation: [
          'SHA-256 one-way hashing guarantees an attacker seeing code_challenge on the redirect cannot derive code_verifier.',
        ],
        expectedOutput: `matches valid verifier: true
rejects attacker guess: false`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Powers "Sign in with Google/GitHub" and enterprise SSO cleanly across web, mobile, and CLI.',
      realSystems: [
        { system: 'OIDC Discovery & JWKS', howUsed: 'Allows APIs to verify signed tokens automatically even as Auth servers rotate signing keys.' },
        { system: 'GitHub / Google OAuth 2.0 Apps', howUsed: 'Delegate scoped user access cleanly via Authorization Code + PKCE without exposing passwords.' },
      ],
    },
    tradeoffs: {
      benefits: ['Zero shared user passwords with third-party apps; strong protection against stolen codes.'],
      costsAndLimits: ['Adds redirects, state cookie care, and JWKS key-rotation caching logic.'],
      whenToUse: ['Any SSO, federated login, or delegated third-party API access.'],
      whenNotToUse: ['Do not roll your own OAuth authorization server from scratch if maintained standards libraries exist.'],
      alternatives: [
        { option: 'SAML 2.0', strengths: 'Legacy enterprise IT standard', weaknesses: 'Complex verbose XML parsing', bestFor: 'Older corporate IdP requirements' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using the deprecated Implicit flow (access_token in URL #fragment).', whyItHappens: 'Following outdated 2016 SPA tutorials.', howToAvoid: 'Always use Authorization Code + PKCE.' },
      { mistake: 'Accepting wildcard/substring redirect_uri matching.', whyItHappens: 'Trying to simplify preview deploys.', howToAvoid: 'Register exact callback URLs strictly.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which attack does the OAuth 2.0 state parameter defend against?',
        options: ['SQL injection', 'Cross-Site Request Forgery (login CSRF) binding callback to the original session', 'DNS cache poisoning', 'Buffer overflow'],
        correctIndex: 1,
        explanation: 'Checking state ensures the incoming authorization code belongs to the request this browser started.',
      },
      {
        id: 'q2',
        question: 'Which token should an app send to Authorization: Bearer when calling a Resource Server API?',
        options: ['ID Token', 'Access Token', 'code_verifier', 'Password hash'],
        correctIndex: 1,
        explanation: 'Access tokens carry API scopes/audiences; ID tokens authenticate the user strictly to the client.',
      },
    ],
    exercises: [
      {
        id: 'ex-les083-1',
        title: 'Diagnose a broken OAuth callback handler',
        prompt: 'Callback accepts ?code=...&state=..., skips comparing state to the cookie, and passes ID token to the backend API. List both flaws and fixes.',
        requirements: ['Address CSRF and token audience misuse.'],
        hints: ['Check state + send Access Token.'],
        evaluationCriteria: ['Identifies both vulnerabilities with exact fixes.'],
        solution: '(1) Skipping state check enables login CSRF (attacker logs victim into attacker account); fix by comparing state via timing-safe match to HttpOnly session cookie. (2) Backend API must accept scoped Access Token checked for expected aud/iss, never the client ID Token.',
      },
    ],
    interviewConnection: {
      summary: 'High-signal Senior Backend and Security Engineer interview topic.',
      qbankSubjects: ['security', 'web-backend'],
      commonPrompts: [
        'Walk through OAuth 2.0 Authorization Code + PKCE and explain every parameter.',
        'Explain the difference between OAuth 2.0 and OpenID Connect, and ID Token vs Access Token.',
      ],
      followUps: ['Why must redirect_uri use exact matching?', 'How does JWKS key rotation work without dropping active users?'],
    },
    furtherLearning: [
      { title: 'REST API Design, Versioning, Cursor Pagination and OpenAPI Specs', reason: 'Design clean, versionable API contracts protected by your auth layer.', lessonId: 'LES-084' },
    ],
    references: [
      { title: 'RFC 7636: Proof Key for Code Exchange (PKCE)', url: 'https://www.rfc-editor.org/rfc/rfc7636.html', kind: 'rfc', note: 'Standard S256 challenge/verifier protocol.' },
      { title: 'OAuth 2.0 Security Best Current Practice (RFC 9700)', url: 'https://www.rfc-editor.org/rfc/rfc9700.html', kind: 'rfc', note: 'Modern deprecation of Implicit flow and exact redirect URI rules.' },
    ],
  },
];
