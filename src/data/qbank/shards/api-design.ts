import type { QBankQuestion } from '@/domain/qbank-schema';

export const API_DESIGN_QUESTIONS: QBankQuestion[] = [
  {
    id: 'api-0001',
    slug: 'idempotency-keys-payment-api',
    title: 'Preventing Duplicate Charges with Idempotency Keys',
    prompt: 'A mobile client retries `POST /payments` after a network timeout. How do you guarantee the customer is never charged twice?',
    subject: 'api-design',
    topic: 'Idempotency',
    subtopic: 'Payment Retries',
    difficulty: 'beginner',
    questionType: 'scenario_based',
    language: 'typescript',
    requiredKnowledge: ['HTTP methods', 'Database unique constraints'],
    companies: ['stripe', 'paypal', 'amazon', 'uber', 'airbnb'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 98,
    answer: {
      directAnswer: 'Require the client to generate a unique UUID `Idempotency-Key` per user checkout action and send it on every retry. Store that key with a UNIQUE database constraint inside the exact same transaction as the payment record so concurrent or repeated retries return the saved response instead of charging again.',
      simpleExplanation: 'A timeout means "I did not hear back", not "it failed". By attaching a unique receipt number to the request, the server checks its notebook before charging your card: if that receipt number is already recorded, it simply hands back the first receipt without taking more money.',
      technicalExplanation: 'Storing keys only in memory breaks across multiple servers. Doing a `SELECT` check followed by `INSERT` outside a transaction invites a race condition when two retries arrive simultaneously. Instead, insert the key inside a DB transaction using `UNIQUE(user_id, idempotency_key)` plus a SHA-256 hash of the canonical request body. If the same key arrives with a *different* amount or payload, reject with HTTP 422 to catch client bugs. Retain keys for at least 24 to 72 hours matching maximum retry windows.',
      realWorldExample: 'Stripe documents this exact contract across payment-intent APIs so unstable mobile networks can retry failed connections cleanly without causing duplicate bank charges.',
      codeExample: {
        language: 'typescript',
        title: 'Minimal idempotency store verifying payload hash',
        code: `interface StoredEntry {
  payloadHash: string;
  response: { status: number; paymentId: string };
}

const store = new Map<string, StoredEntry>();

function handlePayment(key: string, payloadHash: string, makeId: () => string) {
  const existing = store.get(key);
  if (existing) {
    if (existing.payloadHash !== payloadHash) {
      return { status: 422, error: 'Idempotency key reused with different payload' };
    }
    return existing.response; // Safe replay
  }
  const response = { status: 201, paymentId: makeId() };
  store.set(key, { payloadHash, response });
  return response;
}

console.log(handlePayment('k1', 'amt-49', () => 'pay_100'));
console.log(handlePayment('k1', 'amt-49', () => 'pay_101'));
console.log(handlePayment('k1', 'amt-99', () => 'pay_102'));`,
        expectedOutput: `{ status: 201, paymentId: 'pay_100' }
{ status: 201, paymentId: 'pay_100' }
{ status: 422, error: 'Idempotency key reused with different payload' }`,
        explanation: 'Note: this snippet demonstrates the contract in memory; production systems enforce uniqueness via a database UNIQUE constraint inside one atomic transaction.',
        complexity: 'O(1) lookup with an index on `(tenant_id, idempotency_key)`.',
        edgeCases: ['If the first request is still in-flight when a retry arrives, return HTTP 409 Conflict with Retry-After instead of starting a second charge.'],
      },
      commonMistakes: [
        'Generating the idempotency key on the server instead of the client (every retry looks brand new!).',
        'Skipping payload hash comparison, hiding serious client bugs that accidentally reuse one key for two different orders.',
      ],
      edgeCases: [
        'When calling an external payment gateway inside the handler, forward the same idempotency key upstream so both systems stay synchronized.',
      ],
      interviewReadyAnswer: 'The client sends a UUID `Idempotency-Key` generated once per intent. Inside a database transaction guarded by a UNIQUE constraint on `(tenant_id, key)`, the server stores a payload hash and the committed response. Exact retries replay the saved response, mismatched payloads return 422, and in-flight duplicates return 409.',
      followUps: [
        {
          question: 'Which HTTP methods are naturally idempotent by specification?',
          answer: 'GET, HEAD, OPTIONS, PUT, and DELETE are defined as idempotent. POST is not naturally idempotent, which is why mutating financial POST endpoints require explicit idempotency keys.',
        },
        {
          question: 'How long should idempotency keys be kept?',
          answer: 'Longer than any realistic client retry window or mobile offline queue (commonly 24 to 72 hours for payments, purged via scheduled TTL batches to bound table size).',
        },
      ],
      relatedLessonIds: ['api-idempotency-rate-limiting'],
      relatedQuestionIds: ['db-0002'],
      references: [],
    },
  },
  {
    id: 'api-0002',
    slug: 'cursor-vs-offset-pagination',
    title: 'Cursor vs Offset Pagination at Scale',
    prompt: 'Why does `OFFSET 100000 LIMIT 20` slow down badly on large SQL tables, and how does keyset (cursor) pagination fix both performance and duplicates?',
    subject: 'api-design',
    topic: 'Pagination',
    subtopic: 'Cursor vs Offset',
    difficulty: 'intermediate',
    questionType: 'comparison',
    language: 'sql',
    requiredKnowledge: ['SQL ORDER BY', 'B+Tree indexes'],
    companies: ['stripe', 'meta', 'linkedin', 'salesforce', 'atlassian'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'Offset pagination forces the database to read, sort, and throw away the first 100,000 rows just to return rows 100,001 to 100,020, and shifts items whenever new rows arrive. Cursor (keyset) pagination remembers the last seen sort key and jumps directly via a B+Tree index in constant O(log n) time with zero skipped or duplicate rows.',
      simpleExplanation: 'Offset is like counting down 100,000 pages from the start of a huge book every single time you flip forward. A cursor is a physical bookmark placed right where you stopped reading: you open straight to the bookmark even if someone inserted new chapters at the front.',
      technicalExplanation: 'With `OFFSET k`, execution work grows linearly O(k + limit), hurting deep pages and wasting buffer pool memory. If a new row inserts at the top while a user reads page 1, page 2 shifts downward and displays the last item of page 1 a second time. Keyset pagination uses a unique deterministic tie-breaker (such as `(created_at DESC, id DESC)`) and passes an opaque base64 cursor encoding the last row values.',
      realWorldExample: 'Social media feeds, Stripe list endpoints (`/v1/charges?starting_after=ch_xxx`), and GitHub APIs use cursor pagination for reliable, low-latency infinite scrolling.',
      codeExample: {
        language: 'sql',
        title: 'Deterministic keyset pagination query',
        code: `-- Requires composite index: (created_at DESC, id DESC)
SELECT id, title, created_at
FROM posts
WHERE (created_at, id) < ('2026-12-20T10:00:00Z', 98412)
ORDER BY created_at DESC, id DESC
LIMIT 20;`,
        expectedOutput: 'Returns the exact next 20 posts immediately after the cursor with zero skipped rows.',
        explanation: 'Tuple comparison `(created_at, id) < (...)` handles duplicate timestamps cleanly because `id` is unique.',
        complexity: 'Time: O(log n + 20) regardless of page depth.',
        edgeCases: ['Encode the cursor opaquely (base64) so clients do not depend on internal column formats.'],
      },
      comparison: {
        labelA: 'Offset Pagination',
        labelB: 'Cursor (Keyset) Pagination',
        rows: [
          { dimension: 'Deep page speed', optionA: 'O(offset + limit), degrades', optionB: 'O(log n + limit), constant' },
          { dimension: 'New inserts during scroll', optionA: 'Duplicates or skipped items', optionB: 'Stable, no drift' },
          { dimension: 'Jump directly to page 47', optionA: 'Easy', optionB: 'Not supported directly' },
          { dimension: 'Best fit', optionA: 'Small admin tables (<5K rows)', optionB: 'Feeds, logs, public APIs' },
        ],
      },
      commonMistakes: [
        'Paginating only by `created_at` without a unique tie-breaker like `id`, silently dropping items that share the same millisecond timestamp.',
        'Returning expensive `SELECT COUNT(*)` totals on every scroll request for multi-million-row tables.',
      ],
      edgeCases: [
        'If the referenced cursor row gets deleted between pages, tuple comparison `< (last_ts, last_id)` still advances cleanly without breaking.',
      ],
      interviewReadyAnswer: 'Offset pagination gets slower on deep pages because the DB must scan and discard all skipped rows, and live inserts cause duplicates or gaps. Cursor pagination seeks directly using an indexed tuple like `(created_at, id) < (last_ts, last_id)`, giving constant-time performance and stable scrolling.',
      followUps: [
        {
          question: 'What if product requires "Jump to Page 5" UI buttons?',
          answer: 'Use offset only on bounded small result sets (for example capped at the first 500 or 1,000 rows), or maintain approximate totals separately rather than scanning millions of rows live.',
        },
        {
          question: 'Why add `id` as a tie-breaker even when sorting by timestamp?',
          answer: 'Multiple rows frequently share identical `created_at` timestamps. A unique `id` guarantees strict total ordering so items at a page boundary are never skipped or repeated.',
        },
      ],
      relatedLessonIds: ['btree-lsm-indexes'],
      relatedQuestionIds: ['db-0003'],
      references: [],
    },
  },
  {
    id: 'api-0003',
    slug: 'rest-vs-graphql-vs-grpc',
    title: 'REST vs GraphQL vs gRPC',
    prompt: 'How do you decide between REST, GraphQL, and gRPC when designing APIs for web clients, mobile apps, and internal microservices?',
    subject: 'api-design',
    topic: 'GraphQL vs gRPC',
    subtopic: 'Protocol Choice',
    difficulty: 'intermediate',
    questionType: 'comparison',
    requiredKnowledge: ['HTTP', 'JSON', 'Serialization'],
    companies: ['meta', 'google', 'stripe', 'netflix', 'airbnb', 'salesforce'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Use REST for public, cache-friendly, standard resource APIs. Use GraphQL when diverse frontend clients need flexible shapes across connected data without multiple round trips. Use gRPC for internal microservice-to-microservice calls needing strict schemas, compact binary payloads, and streaming.',
      simpleExplanation: 'REST is a fixed restaurant menu where every dish comes pre-assembled. GraphQL is a build-your-own bowl where the customer picks exact ingredients in one order. gRPC is a high-speed pneumatic tube inside the kitchen sending tightly packed boxes straight between chefs.',
      technicalExplanation: 'REST works naturally with HTTP verbs, status codes, ETags, and CDN caching. GraphQL sends queries over POST to one endpoint, solving over-fetching and under-fetching, though it complicates HTTP caching, rate limiting by query cost, and N+1 resolver tuning. gRPC runs over HTTP/2 using Protocol Buffers (compact binary typed contracts generated from `.proto` files) with bidirectional streaming and automatic deadline propagation.',
      realWorldExample: 'An e-commerce company exposes public partner webhooks and checkout APIs over REST, serves mobile homepage aggregation through a GraphQL BFF (Backend for Frontend), and connects internal inventory, fraud, and pricing services over gRPC.',
      comparison: {
        labelA: 'REST (HTTP/JSON)',
        labelB: 'gRPC (HTTP/2 + Protobuf)',
        rows: [
          { dimension: 'Payload format', optionA: 'Human-readable JSON', optionB: 'Compact typed binary' },
          { dimension: 'Browser/CDN caching', optionA: 'Native HTTP caching', optionB: 'Requires gRPC-Web proxy' },
          { dimension: 'Streaming', optionA: 'Separate SSE/WebSocket', optionB: 'Built-in client/server/bidi' },
          { dimension: 'Best fit', optionA: 'Public APIs, simple CRUD', optionB: 'Internal low-latency services' },
        ],
      },
      commonMistakes: [
        'Exposing GraphQL publicly without depth/complexity query limits, allowing one deeply nested query to crash the server.',
        'Forgetting that gRPC uses long-lived HTTP/2 connections that need L7 balancing instead of naive L4 balancing.',
      ],
      edgeCases: [
        'GraphQL resolver N+1 explosions happen when loading child fields inside a list loop; pair resolvers with request-scoped batching (DataLoader).',
      ],
      interviewReadyAnswer: 'I choose REST for public, CDN-cacheable APIs, GraphQL when multiple UI clients need flexible aggregated data in one round trip (with query-cost limits and DataLoader), and gRPC for internal microservices requiring typed Protobuf contracts, low latency, and streaming.',
      followUps: [
        {
          question: 'How do you rate-limit a GraphQL endpoint fairly?',
          answer: 'Counting HTTP requests fails because one nested query can touch 10,000 objects while another reads 1 field. Assign weights/costs per field and enforce maximum depth and total query-cost budgets.',
        },
        {
          question: 'How do Protobuf field numbers help with backward compatibility?',
          answer: 'Protobuf encodes numeric field tags rather than field names. As long as you never reuse removed field numbers or change incompatible wire types, older clients skip unknown new fields safely.',
        },
      ],
      relatedLessonIds: ['api-idempotency-rate-limiting'],
      relatedQuestionIds: ['wb-0003'],
      references: [],
    },
  },
  {
    id: 'api-0004',
    slug: 'consumer-driven-contract-testing-pact',
    title: 'Consumer-Driven Contract Testing (Pact) vs Full E2E Staging',
    prompt: 'How does consumer-driven contract testing with Pact let microservice teams deploy independently without brittle shared E2E staging stacks?',
    subject: 'api-design',
    topic: 'API Testing',
    subtopic: 'Contract Testing',
    difficulty: 'intermediate',
    questionType: 'architecture',
    requiredKnowledge: ['REST/JSON schemas', 'Microservices'],
    companies: ['amazon', 'uber', 'stripe', 'netflix'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Each consumer publishes the exact request shapes and minimal response fields it actually depends on into a Pact Broker. Each provider fetches every active consumer pact and replays them against its own real API handlers inside fast isolated CI before merging. Breaking changes (renamed or dropped required fields) fail immediately without booting 20 services together in staging.',
      simpleExplanation: 'Instead of forcing every restaurant supplier and chef to rehearse an entire wedding banquet whenever one recipe tweaks an ingredient, each chef hands the supplier a quick checklist of the exact items they need.',
      technicalExplanation: 'Pact captures consumer expectations during fast mocked consumer unit tests, generating JSON contract files uploaded to Pact Broker (v2.125.0). Provider CI runs those contracts against local service handlers using prepared provider states (`given("order 42 exists")`). Combine HTTP contracts with JSON Schema, Avro, or Protobuf compatibility gates on asynchronous Kafka events so both synchronous and event boundaries remain backward compatible across rolling deployments.',
      realWorldExample: 'An order service renaming `total_cents` to `amount_cents` gets blocked immediately in CI by the invoicing consumer pact rather than causing silent `NaN` billing bugs in staging or prod.',
      commonMistakes: ['Over-specifying brittle exact string values (like exact timestamps) instead of type matchers.', 'Using contract tests as a replacement for provider business-logic tests.'],
      edgeCases: ['Contract tests verify API *shape*, not deep semantic bugs inside business calculations; keep unit/integration tests on the provider side too.'],
      interviewReadyAnswer: 'Consumer-driven contract testing verifies every active consumer field expectation directly against the provider inside fast isolated CI via a broker. It catches breaking API changes pre-merge without fragile shared E2E staging stacks.',
      followUps: [
        { question: 'Why use `can-i-deploy` in CI/CD pipelines?', answer: 'Pact Broker `can-i-deploy` queries the verification matrix confirming whether your target service version is verified compatible with every version currently running in production.' },
        { question: 'Can contract testing cover Kafka/async events?', answer: 'Yes. Message pacts verify producer event payload shapes against consumer deserialization expectations cleanly without needing a live cluster.' },
      ],
      relatedLessonIds: ['LES-084', 'LES-120'],
      relatedQuestionIds: ['api-0003'],
      references: [],
    },
  },
  {
    id: 'api-0005',
    slug: 'api-negative-testing-idor-and-idempotency',
    title: 'API Security & Negative Testing: AuthZ, IDOR and Idempotency',
    prompt: 'Beyond HTTP 200 happy paths, which automated negative tests are mandatory on every mutating multi-tenant REST API endpoint?',
    subject: 'api-design',
    topic: 'API Testing',
    subtopic: 'Negative & Security Tests',
    difficulty: 'intermediate',
    questionType: 'scenario_based',
    requiredKnowledge: ['HTTP status codes', 'AuthZ', 'Idempotency'],
    companies: ['stripe', 'paypal', 'salesforce', 'cloudflare'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'Every mutating multi-tenant endpoint should verify: (1) unauthenticated access returns 401, (2) wrong role or cross-tenant resource ID returns 403/404 (preventing IDOR/BOLA), (3) malformed/oversized payloads return 400/422 cleanly without stack traces, (4) replaying the same `Idempotency-Key` returns identical result without double-mutating state, and (5) exceeding quota triggers 429 with `Retry-After`.',
      simpleExplanation: 'Checking only that the front door opens with the right key tells you nothing about burglars. Good API tests also rattle locked doors, try a neighbor key, knock twice really fast, and make sure nobody falls through.',
      technicalExplanation: 'Authorization regressions (BOLA/IDOR) consistently rank #1 across OWASP API Security risks. Build reusable parameterized test matrices iterating `[noToken, tenantBToken, readOnlyRole, validOwner]` across critical endpoints. Validate JSON schema types, reject unknown mass-assignment fields (`role: "admin"`), verify idempotency key deduplication under concurrent duplicate POSTs, and assert error payloads omit SQL snippets or internal stack traces.',
      realWorldExample: 'Stripe-style payment tests fire identical `POST /payments` payloads sharing an `Idempotency-Key` concurrently and verify exactly one ledger debit executes.',
      commonMistakes: ['Running all integration tests with a single shared super-admin bearer token.', 'Asserting only `status !== 500` instead of checking exact 401/403 codes and body schemas.'],
      edgeCases: ['Reusing the same `Idempotency-Key` with a *different* request payload body should fail explicitly with 409/422 rather than silently returning the old reply.'],
      interviewReadyAnswer: 'Test every mutating route with 401 unauth, 403/404 cross-tenant IDOR, 400 malformed/mass-assignment rejection, concurrent duplicate `Idempotency-Key` replay safety, 429 rate limits, and clean non-leaking error bodies.',
      followUps: [
        { question: 'Why return 404 instead of 403 on cross-tenant lookups sometimes?', answer: 'Returning 404 avoids leaking whether another tenant owns a specific sequential or guessable resource ID.' },
        { question: 'How do you test mass-assignment protection?', answer: 'Send protected attributes like `isAdmin: true` or `tenantId: "other"` in PATCH/POST payloads and assert the server ignores or rejects them and the DB row stays unchanged.' },
      ],
      relatedLessonIds: ['LES-084', 'LES-116'],
      relatedQuestionIds: ['api-0004'],
      references: [],
    },
  },
  {
    id: 'api-0006',
    slug: 'testing-distributed-events-duplicates-dlq',
    title: 'Testing Asynchronous Event-Driven APIs, Duplicates and DLQs',
    prompt: 'How do you reliably test asynchronous webhook/Kafka pipelines handling duplicate delivery, out-of-order events, and poison-pill dead-letter queues without flaky sleeps?',
    subject: 'api-design',
    topic: 'Event-Driven Testing',
    subtopic: 'Async Determinism',
    difficulty: 'advanced',
    questionType: 'architecture',
    requiredKnowledge: ['Kafka/queues', 'Idempotency', 'DLQ'],
    companies: ['stripe', 'uber', 'amazon', 'datadog'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'Never rely on arbitrary `sleep(5000)` waits. Invoke consumer handlers deterministically with injected fixtures or poll observable state using bounded `eventually(condition, timeoutMs)` assertions. Explicitly inject duplicate event IDs, reversed timestamp versions, and malformed poison JSON payloads, asserting single side effects, monotonic version guards, dead-letter queue routing, and clean replay recovery.',
      simpleExplanation: 'Instead of mailing a postcard, crossing your fingers for five seconds, and hoping it arrived, test the mailroom directly by slipping in two identical letters, sending letter #2 before letter #1, dropping one torn letter, and checking that the sorting box handles every single quirk cleanly.',
      technicalExplanation: 'Distributed brokers guarantee at-least-once delivery under network retries and consumer rebalances, so happy-path single-event tests completely miss duplicate-billing and out-of-order overwrite races. Separate fast logic tests (feeding crafted message arrays straight into the pure consumer processor with a fake outbox) from container integration tests running real Kafka/RabbitMQ via Testcontainers. Explicitly verify four fault cases: (1) duplicate delivery with identical `event_id` commits once inside an atomic inbox/dedup constraint, (2) stale older `version` event arriving after newer update is safely ignored without rolling back state, (3) malformed poison payload exhausts bounded retries and lands in the DLQ with diagnostic error headers without stalling healthy partition messages behind it, and (4) fixing the schema lets operators replay DLQ messages safely without duplicating downstream effects. Use bounded condition polling (`eventually`) with fast intervals (e.g., 50 ms polling up to 3 s) rather than static sleeps so tests complete instantly when fast and fail diagnostically when stalled.',
      realWorldExample: 'Payment webhook tests deliver signed duplicate `charge.succeeded` payloads followed by an older `charge.pending` event and assert the order remains `PAID` with exactly one receipt email.',
      commonMistakes: ['Using hardcoded `sleep(3000)` everywhere inside async test suites.', 'Testing only sequential happy-path ordering while ignoring broker retries and poison messages.'],
      edgeCases: ['Replaying archived DLQ messages weeks later can collide with newer entity edits unless monotonic source version checks guard every upsert.'],
      interviewReadyAnswer: 'Test async consumers against duplicates (assert 1 side effect), out-of-order older versions (assert no rollback), poison messages (assert bounded retries -> DLQ without blocking partition), and safe DLQ replay. Replace static sleeps with bounded `eventually()` polling against observable state.',
      followUps: [
        { question: 'What is the Transactional Outbox test assertion?', answer: 'Simulate a broker outage during DB commit and verify both the business row AND outbox row commit atomically so the background relay publishes safely once the broker recovers.' },
        { question: 'Why keep poison-pill retry counts bounded?', answer: 'Infinite retries on malformed JSON stall the entire partition consumer group forever, delaying healthy events behind one bad message.' },
      ],
      relatedLessonIds: ['LES-120'],
      relatedQuestionIds: ['api-0005'],
      references: [],
    },
  },
];
