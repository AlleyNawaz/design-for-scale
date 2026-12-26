import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const API_ENGINEERING_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-084',
    domainId: 'DOM-12',
    courseId: 'CRS-20',
    moduleId: 'MOD-20-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-079', 'LES-072'],
    relatedLessonIds: ['LES-085', 'LES-086'],
    prevLessonId: 'LES-083',
    nextLessonId: 'LES-085',
    tags: ['rest', 'api-design', 'cursor-pagination', 'openapi', 'versioning', 'status-codes', 'rfc9457'],
    title: 'REST API Design, Versioning, Cursor Pagination and OpenAPI Specs',
    summary: 'Design stable, predictable RESTful HTTP APIs: safe vs idempotent methods, accurate status codes, RFC 9457 error shapes, keyset/cursor pagination beating OFFSET, versioning, deprecation, and OpenAPI specs.',
    outcomePreview: 'You will replace slow drifting OFFSET pagination with opaque cursor pagination and return consistent machine-readable errors.',
    whyItMatters: 'Public APIs are hard-to-reverse contracts. Sloppy status codes (200 OK with { error: true }) or breaking field renames silently crash every mobile client still running last year app release.',
    learningObjectives: [
      'Separate formal REST architectural constraints (statelessness, uniform interface, HATEOAS) from pragmatic JSON/HTTP API conventions.',
      'Choose safe/idempotent HTTP methods (GET/HEAD/OPTIONS/PUT/DELETE/POST/PATCH) and consistent RFC 9457 Problem Details errors.',
      'Implement opaque cursor (keyset) pagination preventing duplicate/skipped rows and deep OFFSET scans.',
    ],
    prerequisiteReview: [
      { concept: 'Request Pipeline & HTTP', recap: 'Return proper status codes and request IDs consistently.', lessonId: 'LES-079' },
    ],
    coreExplanation: {
      intuition: 'Offset pagination ("skip 10,000 rows, give me 20") makes the database read and throw away 10,000 records on every scroll: and if a new row inserts at the top, row 20 appears twice! Cursor pagination puts a bookmark right at the last row seen ("give me 20 rows after bookmark X").',
      definition: 'Pragmatic REST APIs expose noun-based resources over HTTP semantics: GET (safe, idempotent), PUT (replace, idempotent), DELETE (idempotent), PATCH (partial update), POST (create/action, non-idempotent unless guarded by Idempotency-Key). OpenAPI 3.1 provides a machine-readable contract powering SDK generation, validation, and contract tests.',
      keyTerms: [
        { term: 'Safe vs Idempotent', meaning: 'Safe methods (GET, HEAD) cause zero state change. Idempotent methods (GET, PUT, DELETE) yield the same server state when called 1x or 10x.' },
        { term: 'Cursor (Keyset) Pagination', meaning: 'WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT $3, encoded as an opaque Base64URL cursor token.' },
        { term: 'Additive Evolution', meaning: 'Add optional fields cleanly without breaking old clients; use /v1 -> /v2 URL or header versioning with Sunset deprecation dates only for breaking changes.' },
      ],
      mechanics: [
        'Use deterministic tie-breaker columns (created_at, id) inside cursor pagination so two items sharing the exact same millisecond timestamp never skip or duplicate.',
        'Standardize error responses (RFC 9457 Problem Details: type, title, status, detail, instance/requestId) so SDKs handle 400/401/403/404/409/429 uniformly.',
        'HTTP is a request-response protocol. Methods have safety and idempotency rules: GET should be safe, PUT is idempotent, POST is not unless the API adds an idempotency key. Status codes tell the client whether to retry.',
      ],
      internalSteps: [
        'Model core nouns and exact invariants before choosing routes.',
        'Pick HTTP methods, status codes, and bounded limit caps (e.g., max 100 items/page).',
        'Use cursor pagination on growing feeds/lists; reserve offset for small admin tables.',
        'Publish OpenAPI spec and lint breaking changes in CI.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les084-pg',
        kind: 'comparison',
        title: 'Offset Pagination vs Cursor (Keyset) Pagination',
        caption: 'OFFSET degrades linearly with page depth and drifts under live inserts.',
        explanation: 'Use cursor pagination on feeds, orders, logs, and public list APIs.',
        table: {
          headers: ['Trait', 'OFFSET / LIMIT', 'Cursor / Keyset'],
          rows: [
            ['Deep page speed', 'Scans & discards N rows', 'O(log n + limit) via composite index'],
            ['Live insert drift', 'Duplicates or skips rows', 'Stable position under inserts'],
            ['Jump to page 47', 'Supported', 'Not directly supported'],
            ['Best For', 'Small bounded admin tables', 'Infinite scroll, API sync, large lists'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Consistent REST error responses (never HTTP 200 for failure)',
        scenario: 'Validation fails on POST /v1/orders when qty = -1.',
        steps: [
          'Return HTTP 400 (or 422) with Content-Type: application/problem+json.',
          'Include { status: 400, code: "invalid_qty", detail: "qty must be >= 1", requestId: "r_91" }.',
        ],
        conclusion: 'HTTP proxies, retry middleware, and monitoring alerts classify failures accurately.',
      },
    ],
    codeExamples: [
      {
        title: 'Opaque Base64URL cursor pagination helper tested on ties',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const encodeCursor = (ts, id) => Buffer.from(JSON.stringify({ ts, id })).toString('base64url');
const decodeCursor = (tok) => JSON.parse(Buffer.from(tok, 'base64url').toString());

function pageItems(items, { cursor = null, limit = 2 }) {
  const sorted = [...items].sort((a, b) => (b.ts - a.ts) || b.id.localeCompare(a.id));
  const after = cursor ? decodeCursor(cursor) : null;
  const filtered = after
    ? sorted.filter((x) => x.ts < after.ts || (x.ts === after.ts && x.id < after.id))
    : sorted;
  const slice = filtered.slice(0, limit);
  const last = slice[slice.length - 1];
  return {
    data: slice.map((x) => x.id),
    nextCursor: filtered.length > limit && last ? encodeCursor(last.ts, last.id) : null,
  };
}

const rows = [{ ts: 100, id: 'c' }, { ts: 100, id: 'b' }, { ts: 100, id: 'a' }, { ts: 90, id: 'z' }];
const p1 = pageItems(rows, { limit: 2 });
const p2 = pageItems(rows, { cursor: p1.nextCursor, limit: 2 });
console.log('page1:', p1.data.join(','), 'hasMore:', Boolean(p1.nextCursor));
console.log('page2:', p2.data.join(','), 'hasMore:', Boolean(p2.nextCursor));`,
        explanation: [
          'Tie-breaking on id alongside ts guarantees zero skipped or duplicated rows even when 3 events share timestamp 100.',
          'Opaque Base64URL tokens let you change internal cursor fields later without breaking clients.',
        ],
        expectedOutput: `page1: c,b hasMore: true
page2: a,z hasMore: false`,
        executionVerified: true,
        complexity: { time: 'O(log n + limit) with SQL index', space: 'O(limit)' },
      },
    ],
    practicalApplication: {
      summary: 'Forms the foundation of public developer APIs like Stripe, GitHub, and Slack.',
      realSystems: [
        { system: 'Stripe & GitHub REST APIs', howUsed: 'Pair cursor pagination, immutable version headers/dates, and structured error codes.' },
        { system: 'OpenAPI 3.1 Contract Pipelines', howUsed: 'Generate typed SDKs and detect accidental breaking response changes in CI.' },
      ],
    },
    tradeoffs: {
      benefits: ['Stable pagination, fast deep traversal, and backward-compatible API evolution.'],
      costsAndLimits: ['Cursor tokens cannot jump directly to "page 42"; document clearly when building admin UIs.'],
      whenToUse: ['All public or mobile-consumed APIs with evolving clients.'],
      whenNotToUse: ['Do not return unbounded SELECT * arrays with no LIMIT cap!'],
      alternatives: [
        { option: 'OFFSET pagination', strengths: 'Supports page numbers', weaknesses: 'Slow deep scans + live drift', bestFor: 'Small static admin lists (< 1,000 rows)' },
      ],
    },
    commonMistakes: [
      { mistake: 'Returning HTTP 200 OK with { success: false } on errors.', whyItHappens: 'Custom envelope habit.', howToAvoid: 'Use real HTTP 4xx/5xx codes so monitoring and client retries work properly.' },
      { mistake: 'Sorting cursor pagination by timestamp alone without a unique ID tie-breaker.', whyItHappens: 'Assuming timestamps never collide.', howToAvoid: 'Always sort by (created_at DESC, id DESC).' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why must cursor pagination pair created_at with a unique id tie-breaker?',
        options: ['JSON forbids timestamps alone', 'Multiple rows sharing the same timestamp would otherwise be skipped or duplicated across page boundaries', 'Speeds up gzip', 'Required by CORS'],
        correctIndex: 1,
        explanation: 'A unique tie-breaker makes ordering strictly deterministic across pages.',
      },
      {
        id: 'q2',
        question: 'Which HTTP method is defined as safe AND idempotent?',
        options: ['POST', 'PATCH', 'GET', 'DELETE'],
        correctIndex: 2,
        explanation: 'GET neither mutates server state (safe) nor changes outcome on repeat (idempotent). DELETE is idempotent but not safe.',
      },
    ],
    exercises: [
      {
        id: 'ex-les084-1',
        title: 'Design a backward-compatible rename on GET /v1/users',
        prompt: 'You want to rename fullName to displayName without breaking live mobile clients. List the 3-step rollout.',
        requirements: ['Zero breaking changes for old clients.'],
        hints: ['Additive field + Deprecation/Sunset headers.'],
        evaluationCriteria: ['Safe additive rollout with explicit sunset window.'],
        solution: '1) Add displayName alongside fullName in /v1/users (additive change). 2) Mark fullName deprecated in OpenAPI + emit Deprecation/Sunset headers and migrate clients. 3) Remove fullName only inside /v2 or after telemetry confirms zero active callers.',
      },
    ],
    interviewConnection: {
      summary: 'Directly evaluated in every API Design & Backend Senior interview.',
      qbankSubjects: ['api-design', 'web-backend'],
      commonPrompts: [
        'Compare offset vs cursor pagination and explain handling timestamp ties.',
        'How do you evolve a public REST API without breaking older mobile apps?',
      ],
      followUps: ['How does HATEOAS differ from common REST conventions?', 'Explain 401 vs 403 vs 404 vs 409 vs 422.'],
    },
    furtherLearning: [
      { title: 'GraphQL, gRPC/Protobuf and Choosing Between API Protocols', reason: 'Compare REST against schema-typed RPC and graph queries.', lessonId: 'LES-085' },
    ],
    references: [
      { title: 'RFC 9457: Problem Details for HTTP APIs', url: 'https://www.rfc-editor.org/rfc/rfc9457.html', kind: 'rfc', note: 'Standard JSON error response shape.' },
      { title: 'OpenAPI 3.1 Specification', url: 'https://spec.openapis.org/oas/v3.1.0.html', kind: 'standard', note: 'Contract-first HTTP API definition standard.' },
    ],
  },
  {
    id: 'LES-085',
    domainId: 'DOM-12',
    courseId: 'CRS-20',
    moduleId: 'MOD-20-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-084', 'LES-072'],
    relatedLessonIds: ['LES-086', 'LES-073'],
    prevLessonId: 'LES-084',
    nextLessonId: 'LES-086',
    tags: ['graphql', 'grpc', 'protobuf', 'dataloader', 'n-plus-1', 'api-protocols', 'asyncapi'],
    title: 'GraphQL, gRPC/Protobuf and Choosing Between API Protocols',
    summary: 'Compare REST, GraphQL (DataLoader N+1 fix, query depth/cost limits), gRPC/Protobuf (unary + streaming + deadlines + wire compatibility), JSON-RPC, and SOAP honestly.',
    outcomePreview: 'You will eliminate GraphQL N+1 storms using request-scoped DataLoader batching and evolve Protobuf schemas without breaking wire compatibility.',
    whyItMatters: 'GraphQL solves over-fetching for rich clients yet introduces N+1 DB storms and caching complexity. gRPC excels for typed internal service-to-service calls over HTTP/2 yet requires gRPC-Web proxies for plain browsers.',
    learningObjectives: [
      'Explain GraphQL schema/resolvers, N+1 query explosion, request-scoped DataLoader batching, and query depth/cost/rate-limit security.',
      'Explain gRPC + Protobuf binary encoding, field-number compatibility rules, unary/streaming RPCs, and deadlines.',
      'Choose REST vs GraphQL vs gRPC honestly based on client control, caching, streaming, and team maturity.',
    ],
    prerequisiteReview: [
      { concept: 'REST & HTTP Semantics', recap: 'REST gets CDN HTTP GET caching out of the box.', lessonId: 'LES-084' },
    ],
    coreExplanation: {
      intuition: 'REST is a printed restaurant menu with combo plates (easy to cache). GraphQL is a custom salad bar (exact fields you want, watch out for expensive combinations). gRPC is a fast conveyor belt between two kitchens using numbered compact crates (Protobuf field tags).',
      definition: 'GraphQL exposes one strongly typed schema allowing clients to request nested graphs via queries/mutations/subscriptions. gRPC uses HTTP/2 + binary Protocol Buffers generated from .proto contracts supporting unary, server-streaming, client-streaming, and bidirectional streaming with built-in deadlines.',
      keyTerms: [
        { term: 'GraphQL N+1 Problem', meaning: 'Fetching 20 posts (1 query) then running 20 separate SELECT author WHERE id = ? calls inside the field resolver. Solved by batching into WHERE id IN (...) via DataLoader.' },
        { term: 'Protobuf Field Numbers', meaning: 'Wire bytes identify fields by integer tag (e.g., = 1, = 2), NOT name! Renaming is safe; NEVER reuse or change the type of an existing field tag.' },
        { term: 'gRPC Deadlines', meaning: 'Propagating absolute remaining time budget across microservice hops so downstream workers cancel expired calls cleanly.' },
      ],
      mechanics: [
        'Always create a FRESH DataLoader per incoming HTTP request (never share globally across users or you risk leaking private cached rows between tenants!).',
        'GraphQL HTTP POST requests bypass standard URL-based CDN GET caching unless using persisted queries over GET.',
      ],
      internalSteps: [
        'Default to REST + OpenAPI for public external APIs and simple CRUD.',
        'Add GraphQL when multiple clients need deeply varied graph shapes (guard depth/cost + DataLoader).',
        'Pick gRPC/Protobuf for internal low-latency typed service-to-service traffic and streaming.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les085-cmp',
        kind: 'comparison',
        title: 'REST vs GraphQL vs gRPC protocol trade-offs',
        caption: 'No single API protocol wins every workload.',
        explanation: 'Many large platforms use REST externally, GraphQL for BFF screens, and gRPC internally.',
        table: {
          headers: ['Trait', 'REST (OpenAPI)', 'GraphQL', 'gRPC (Protobuf)'],
          rows: [
            ['Transport / Format', 'HTTP/1-3 + JSON', 'Usually POST + JSON', 'HTTP/2 + Binary Protobuf'],
            ['Browser & CDN Cache', 'Native GET caching', 'Needs persisted GET', 'Requires gRPC-Web proxy'],
            ['Streaming', 'Via SSE / WS', 'Subscriptions (WS)', 'Native bidi streaming'],
            ['Main Trap', 'Over/under-fetching', 'N+1 DB storms + DoS queries', 'Opaque binary debugging'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Turning 21 queries into 2 queries with DataLoader batching',
        scenario: 'Query fetches 20 posts and each post resolves author { name }.',
        steps: [
          'Without DataLoader: 1 query for 20 posts + 20 sequential queries for authors = 21 round trips.',
          'With request-scoped DataLoader: buffers author IDs in the current event-loop tick and issues 1 SELECT ... WHERE id IN (ids) query -> 2 round trips total.',
        ],
        conclusion: 'Per-request batching preserves clean modular resolvers without N+1 penalties.',
      },
    ],
    codeExamples: [
      {
        title: 'Minimal request-scoped DataLoader batcher verified in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function createBatchLoader(batchFn) {
  let queue = [];
  let scheduled = false;
  return (key) => new Promise((resolve) => {
    queue.push({ key, resolve });
    if (!scheduled) {
      scheduled = true;
      queueMicrotask(async () => {
        const batch = queue; queue = []; scheduled = false;
        const map = await batchFn([...new Set(batch.map((x) => x.key))]);
        for (const item of batch) item.resolve(map.get(item.key) ?? null);
      });
    }
  });
}

let dbQueries = 0;
const loadAuthor = createBatchLoader(async (ids) => {
  dbQueries++;
  return new Map(ids.map((id) => [id, \`Author-\${id}\`]));
});

const names = await Promise.all([loadAuthor(1), loadAuthor(2), loadAuthor(1)]);
console.log('names:', names.join(', '), '| dbQueries:', dbQueries);`,
        explanation: [
          'queueMicrotask coalesces all loads fired in the same resolver tick into one deduplicated IN (...) query.',
          'Deduplicating keys turns [1, 2, 1] into just two unique IDs inside a single DB call.',
        ],
        expectedOutput: `names: Author-1, Author-2, Author-1 | dbQueries: 1`,
        executionVerified: true,
        complexity: { time: 'O(k) deduplicated keys per tick', space: 'O(k)' },
      },
    ],
    practicalApplication: {
      summary: 'Matches wire contracts to client control and internal latency budgets.',
      realSystems: [
        { system: 'gRPC Deadlines in Microservices', howUsed: 'Prevents upstream-cancelled calls from burning backend CPU for 30 extra seconds.' },
        { system: 'GraphQL Persisted Queries', howUsed: 'Restricts production traffic to pre-approved query hashes blocking arbitrary deep DoS nesting.' },
      ],
    },
    tradeoffs: {
      benefits: ['Strong typed contracts, minimal internal payload bytes (Protobuf), exact client selection (GraphQL).'],
      costsAndLimits: ['GraphQL requires query depth/complexity caps; gRPC requires proxy translation for plain browsers.'],
      whenToUse: ['Pick gRPC internally; REST for public APIs; GraphQL for multi-client aggregate UIs.'],
      whenNotToUse: ['Do not adopt GraphQL on a tiny 3-endpoint CRUD app when REST is faster to cache and secure.'],
      alternatives: [
        { option: 'JSON-RPC / tRPC', strengths: 'Ultra lightweight typed RPC', weaknesses: 'Tight TS client/server coupling (tRPC)', bestFor: 'Full-stack TypeScript monorepos' },
      ],
    },
    commonMistakes: [
      { mistake: 'Reusing a global singleton DataLoader across multiple user requests.', whyItHappens: 'Declaring loader at module top-level.', howToAvoid: 'Instantiate a fresh DataLoader per request context.' },
      { mistake: 'Reusing a deleted Protobuf field tag number for a brand-new field.', whyItHappens: 'Tidying .proto files.', howToAvoid: 'Mark removed tags as `reserved 4;` forever.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why must a GraphQL DataLoader normally be instantiated per request rather than globally?',
        options: ['Module imports fail', 'Prevents stale data and cross-user authorization leaks inside its in-memory cache', 'Forces REST caching', 'Speeds up Protobuf'],
        correctIndex: 1,
        explanation: 'Request-scoped loaders deduplicate strictly within one user request lifecycle.',
      },
      {
        id: 'q2',
        question: 'When removing field `email = 3` from a Protobuf message, what keeps wire compatibility safe?',
        options: ['Renumber field 4 down to 3', 'Add `reserved 3;` so no future field accidentally reuses tag 3', 'Change type of 3 to int64', 'Delete the .proto file'],
        correctIndex: 1,
        explanation: 'Old clients still serialize bytes under tag 3; reserving deleted tags prevents silent type corruption.',
      },
    ],
    exercises: [
      {
        id: 'ex-les085-1',
        title: 'Block an abusive recursive GraphQL query',
        prompt: 'An attacker sends { user { friends { friends { friends { friends { name } } } } } }. Name 3 server-side protections.',
        requirements: ['Address both depth and execution cost.'],
        hints: ['Depth limit, cost analysis, persisted queries.'],
        evaluationCriteria: ['At least 3 practical defenses explained concisely.'],
        solution: '(1) Enforce max query depth (e.g., <= 5). (2) Score query complexity (multiplying list limit bounds) and reject over budget. (3) Allowlist persisted queries in production + strict per-call timeout.',
      },
    ],
    interviewConnection: {
      summary: 'Frequently asked in API Architecture and Staff backend interviews.',
      qbankSubjects: ['api-design', 'web-backend'],
      commonPrompts: [
        'Compare REST, GraphQL, and gRPC: when do you choose each?',
        'How does DataLoader solve GraphQL N+1 queries, and what pitfall hits global loaders?',
      ],
      followUps: ['Why do Protobuf field numbers matter more than field names?', 'What is AsyncAPI used for?'],
    },
    furtherLearning: [
      { title: 'Idempotency Keys, Rate Limiting Algorithms and Signed Webhooks', reason: 'Harden public integrations against replays, duplicates, and spikes.', lessonId: 'LES-086' },
    ],
    references: [
      { title: 'GraphQL Specification & Best Practices', url: 'https://graphql.org/learn/best-practices/', kind: 'doc', note: 'Pagination, batching, and caching guidance.' },
      { title: 'gRPC Core Concepts & Deadlines', url: 'https://grpc.io/docs/what-is-grpc/core-concepts/', kind: 'doc', note: 'Streaming modes, metadata, and deadline propagation.' },
    ],
  },
  {
    id: 'LES-086',
    domainId: 'DOM-12',
    courseId: 'CRS-20',
    moduleId: 'MOD-20-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.1.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-084', 'LES-087'],
    relatedLessonIds: ['LES-101', 'LES-115', 'LES-120'],
    prevLessonId: 'LES-085',
    nextLessonId: 'LES-087',
    tags: ['webhooks', 'hmac', 'replay-protection', 'idempotency', 'rate-limiting'],
    title: 'Idempotency Keys, Rate Limiting Algorithms and Signed Webhooks',
    summary: 'Secure outgoing and incoming webhooks with HMAC-SHA256 signatures, timestamp replay windows, constant-time comparison, idempotent deduplication, and accurate rate-limiting headers.',
    outcomePreview: 'You will build a timing-safe HMAC webhook verifier rejecting tampered bodies and stale replayed events.',
    whyItMatters: 'An unsigned webhook lets anyone spoof "invoice.paid" directly to your server. A verifier without timestamp checks lets attackers replay an old valid request forever.',
    learningObjectives: [
      'Sign and verify webhooks using HMAC-SHA256 over timestamp + raw request bytes (never re-serialized JSON!).',
      'Compare signatures with crypto.timingSafeEqual and enforce a short timestamp skew window (e.g., 5 min).',
      'Combine idempotency keys with clean HTTP 429 + Retry-After rate-limiting contracts.',
    ],
    prerequisiteReview: [
      { concept: 'Partial Failures & Idempotency', recap: 'Providers retry webhooks on timeout, delivering duplicates routinely.', lessonId: 'LES-087' },
    ],
    coreExplanation: {
      intuition: 'Networks retry. A client can send "charge this card" and lose the response. If the server charges again on retry, the customer pays twice. An idempotency key lets the server recognize the retry and return the first result instead of repeating the side effect.',
      definition: 'An operation is idempotent when doing it more than once has the same effect as doing it once. Payment and webhook APIs implement this with a client-supplied idempotency key stored with the first result. Signed webhooks compute HMAC-SHA256 over timestamp plus the raw body so receivers can reject tampering and old replays.',
      keyTerms: [
        { term: 'Idempotency key', meaning: 'A unique client value, often a UUID, sent with a write. The server stores the key and the first outcome. A retry with the same key returns that outcome.' },
        { term: 'At-least-once delivery', meaning: 'The sender retries until it sees success, so the receiver may observe duplicates. Receivers must be safe under duplicates.' },
        { term: 'Raw body requirement', meaning: 'JSON.stringify(JSON.parse(raw)) can change whitespace or key order and break HMAC checks. Verify the raw request bytes.' },
        { term: 'Constant-time compare', meaning: 'crypto.timingSafeEqual compares all bytes without stopping at the first mismatch.' },
        { term: 'Replay window', meaning: 'Sign a Unix timestamp and reject requests outside a short skew window, often 5 minutes.' },
      ],
      mechanics: [
        'Idempotency keys belong on unsafe writes such as payments, order creation, and webhook handling. GET is already safe to retry. POST is not, unless the server stores the key.',
        'Store the key, request fingerprint, and result in the same durable place as the business write. If the process crashes after charging and before saving the key, a retry can charge again.',
        'A webhook signature is a seal over the exact body bytes plus a timestamp. Tampering fails the HMAC. An old captured request fails the timestamp window. Event ID uniqueness blocks a duplicate inside that window.',
        'Return HTTP 200 quickly after verifying and enqueueing durable work. Slow synchronous handlers cause provider timeouts and retry storms.',
        'Rate limiting is a separate control. Token bucket or sliding window counters return HTTP 429 and Retry-After so compliant clients back off. Rate limits do not replace idempotency.',
      ],
      internalSteps: [
        'Read raw request bytes and timestamp header.',
        'Reject if |now - ts| > 300 seconds.',
        'Verify HMAC-SHA256 using timingSafeEqual.',
        'Deduplicate event.id atomically and acknowledge 200 fast.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les086-wh',
        kind: 'sequence',
        title: 'Signed Webhook Verification & Async Ack Flow',
        caption: 'Verify raw bytes + timestamp before parsing business logic.',
        explanation: 'Fast durable enqueue prevents provider retry storms.',
        messages: [
          { from: 'Provider', to: 'WebhookAPI', label: 'POST (rawBody, x-ts, x-sig)' },
          { from: 'WebhookAPI', to: 'WebhookAPI', label: 'Check |now-ts|<=300s & timingSafeEqual HMAC' },
          { from: 'WebhookAPI', to: 'Queue/DB', label: 'INSERT event_id (UNIQUE) -> enqueue job' },
          { from: 'WebhookAPI', to: 'Provider', label: '200 OK fast (< 1s)' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Rejecting a replayed payment webhook',
        scenario: 'Attacker captures a real signed webhook sent 1 hour ago and resends it untouched.',
        steps: [
          'HMAC matches mathematically, yet |now - ts| = 3600s > 300s.',
          'Verifier rejects immediately before touching the database.',
          'Even within the 300s window, UNIQUE(event_id) blocks duplicate execution.',
        ],
        conclusion: 'Timestamp window + event-ID deduplication give layered replay protection.',
      },
    ],
    codeExamples: [
      {
        title: 'Timing-safe HMAC-SHA256 webhook signer & verifier in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (node:crypto)',
        runCommand: 'node example.mjs',
        code: `import crypto from 'node:crypto';
const sign = (secret, ts, raw) =>
  crypto.createHmac('sha256', secret).update(\`\${ts}.\${raw}\`).digest('hex');

function verify({ secret, ts, raw, sig, nowSec, maxSkew = 300 }) {
  if (Math.abs(nowSec - ts) > maxSkew) return 'stale_timestamp';
  const expected = Buffer.from(sign(secret, ts, raw), 'hex');
  const provided = Buffer.from(sig, 'hex');
  if (expected.length !== provided.length || !crypto.timingSafeEqual(expected, provided)) {
    return 'invalid_signature';
  }
  return 'ok';
}

const secret = 'test-only-webhook-secret';
const raw = '{"id":"evt_1","paid":true}';
const sig = sign(secret, 1000, raw);
console.log('valid:', verify({ secret, ts: 1000, raw, sig, nowSec: 1020 }));
console.log('tampered:', verify({ secret, ts: 1000, raw: '{"id":"evt_1","paid":false}', sig, nowSec: 1020 }));
console.log('replayed:', verify({ secret, ts: 1000, raw, sig, nowSec: 2000 }));`,
        explanation: [
          'Signs timestamp + raw body so changing either invalidates the HMAC tag.',
          'timingSafeEqual + length guard compare digests safely in constant time.',
        ],
        expectedOutput: `valid: ok
tampered: invalid_signature
replayed: stale_timestamp`,
        executionVerified: true,
        complexity: { time: 'O(n) body bytes', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Standard security pattern for Stripe, GitHub, Twilio, and Slack webhooks.',
      realSystems: [
        { system: 'Stripe-Signature Header', howUsed: 'Combines t=timestamp and v1=HMAC-SHA256 verified over raw UTF-8 body bytes.' },
        { system: 'GitHub X-Hub-Signature-256', howUsed: 'Authenticates repository webhook payloads cleanly before triggering CI workflows.' },
      ],
    },
    tradeoffs: {
      benefits: ['Zero spoofed events; safe retries during provider outages.'],
      costsAndLimits: ['Requires keeping raw body middleware before JSON parsing on webhook routes.'],
      whenToUse: ['Every incoming or outgoing webhook integration.'],
      whenNotToUse: ['Never verify HMAC after express.json() discards raw bytes.'],
      alternatives: [
        { option: 'mTLS client certificates', strengths: 'Transport-level identity', weaknesses: 'Heavier cert rotation ops', bestFor: 'Enterprise B2B bank integrations' },
      ],
    },
    commonMistakes: [
      { mistake: 'Verifying HMAC using JSON.stringify(req.body) instead of raw bytes.', whyItHappens: 'Global JSON parser runs before webhook middleware.', howToAvoid: 'Preserve raw Buffer bytes specifically for webhook verification.' },
      { mistake: 'Using === instead of timingSafeEqual for HMAC comparison.', whyItHappens: 'Everyday JS equality habit.', howToAvoid: 'Always use constant-time buffer comparison.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why must webhook HMAC checks include a timestamp inside the signed message?',
        options: ['Compresses payload', 'Prevents attackers from replaying old valid captured webhooks indefinitely', 'Skips HTTPS', 'Enables CORS'],
        correctIndex: 1,
        explanation: 'Signing the timestamp binds the MAC to a short validity window.',
      },
      {
        id: 'q2',
        question: 'Why should webhook endpoints return HTTP 200 right after verifying and enqueueing?',
        options: ['Saves disk', 'Prevents provider timeouts and duplicate retry storms caused by slow processing', 'Disables TLS', 'Skips dedup'],
        correctIndex: 1,
        explanation: 'Process heavy work asynchronously in background workers.',
      },
    ],
    exercises: [
      {
        id: 'ex-les086-1',
        title: 'Support zero-downtime webhook secret rotation',
        prompt: 'Explain how a webhook verifier accepts both currentSecret and previousSecret safely during a 24-hour rotation window.',
        requirements: ['Keep constant-time compare for each secret.'],
        hints: ['Try current, then previous; drop previous after window closes.'],
        evaluationCriteria: ['Zero dropped legitimate events during rotation.'],
        solution: 'Maintain activeSecrets = [current, previous]. Accept if verify() returns ok for any secret in the list, log which secret matched, and remove previous once zero traffic uses it.',
      },
    ],
    interviewConnection: {
      summary: 'Frequent practical backend & API security interview exercise.',
      qbankSubjects: ['api-design', 'security'],
      commonPrompts: [
        'How do you secure incoming payment webhooks against spoofing, tampering, replay, and duplicates?',
        'Compare Fixed Window vs Sliding Window vs Token Bucket rate limiting.',
      ],
      followUps: ['How do you rotate webhook signing secrets with zero downtime?', 'What headers help well-behaved clients handle 429?'],
    },
    furtherLearning: [
      { title: 'CIA Triad, STRIDE Threat Modeling and Trust Boundaries', reason: 'Systematize security thinking across every layer of your stack.', lessonId: 'LES-114' },
    ],
    references: [
      { title: 'Stripe Docs: Verify Webhook Signatures', url: 'https://docs.stripe.com/webhooks/signature', kind: 'doc', note: 'Production timestamp + raw-body HMAC verification pattern.' },
      { title: 'Node.js Docs: crypto.timingSafeEqual', url: 'https://nodejs.org/api/crypto.html#cryptotimingsafeequala-b', kind: 'doc', note: 'Constant-time comparison semantics.' },
    ],
  },
];
