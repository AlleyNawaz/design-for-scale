import type { QBankQuestion } from '@/domain/qbank-schema';
import { TESTING_API_QUESTIONS } from '../testing-engineering-items.ts';
import { ARCHITECTURE_API_QUESTIONS } from '../software-architecture-items.ts';
import { MOBILE_API_QUESTIONS } from '../mobile-engineering-items.ts';
import { FRONTEND_API_QUESTIONS } from '../frontend-engineering-items.ts';
import { BACKEND_API_QUESTIONS } from '../backend-engineering-items.ts';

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
  {
    id: 'api-0007',
    slug: 'idempotency-key-api-contract-design',
    title: 'Designing Idempotency-Key Support for Mutating REST APIs',
    prompt: 'How do you specify and implement client-supplied `Idempotency-Key` semantics on `POST /v1/payments` including payload mismatches, concurrent duplicates, and key expiry?',
    subject: 'api-design',
    topic: 'API Reliability',
    subtopic: 'Idempotency',
    difficulty: 'advanced',
    questionType: 'architecture',
    requiredKnowledge: ['HTTP semantics', 'Concurrency', 'Hashing'],
    companies: ['stripe', 'paypal', 'shopify', 'amazon'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Require a unique client-generated UUID inside the `Idempotency-Key` header scoped per `(tenant_id, endpoint, key)`. On first arrival, atomically reserve the key alongside a canonical SHA-256 hash of the request payload. If a duplicate arrives with a different payload hash, fail immediately with HTTP 422 preventing accidental key reuse bugs. If the original call is still running, return HTTP 409 (`Conflict`) with retry hint; once finished, replay the exact stored status code and JSON body faithfully across a bounded retention window (such as 24 to 72 hours).',
      simpleExplanation: 'Imagine dropping off a dry-cleaning bag tagged with a claim ticket number. If you forget whether you dropped it off and ask again with the exact same ticket and matching coat list, the clerk hands back the exact same receipt. If someone brings the same ticket with a completely different suitcase, the clerk flags an error right away.',
      technicalExplanation: 'Robust idempotency avoids both double execution and silent parameter confusion. Store `(scope_key PK, request_sha256, state IN (IN_PROGRESS, COMPLETED), response_status, response_body, expires_at)` inside a transactional table (or atomic Redis+SQL lock backed by durable SQL before returning). Always store deterministic error responses (400/422) vs transient 5xx carefully: never cache transient network/503 errors permanently or legitimate client retries will stay stuck seeing 503 forever. Purge expired rows automatically via partition drop or scheduled TTL cleanup after the maximum safe client retry horizon (24-72 hours). Echo back an explicit header like `Idempotency-Replayed: true` so SDKs and operators distinguish fresh executions from replays inside logs.',
      realWorldExample: 'Stripe documented idempotency key semantics store request parameters, replay exact cached responses for 24h, and reject mismatched request bodies.',
      commonMistakes: [
        'Caching only the key string with no payload hash, silently ignoring mismatched dollar amounts.',
        'Caching transient 503 errors permanently under the key.',
      ],
      edgeCases: [
        'Cross-tenant key collision: always scope the primary key by authenticated `tenant_id` so two customers picking the same UUID never leak each other responses.',
      ],
      interviewReadyAnswer: 'Scope `Idempotency-Key` by `(tenant_id, route, key)` with a SHA-256 request-body hash. Reserve atomically as `IN_PROGRESS`, return 422 on payload mismatch, return 409 on in-flight race, replay exact finished status/body for 24-72h without locking transient 5xx permanently, and tag replays in telemetry.',
      followUps: [
        { question: 'Why never trust a client-supplied key generated once per browser session?', answer: 'Reusing one key across two intentional separate purchases merges them silently; clients must generate a fresh key per distinct user action.' },
        { question: 'Should GET or DELETE require Idempotency-Key headers?', answer: 'No. GET and DELETE (and well-designed PUT) are already defined as idempotent by HTTP semantics.' },
      ],
      relatedLessonIds: ['LES-060'],
      relatedQuestionIds: ['hld-0011', 'api-0008'],
      references: [],
    },
  },
  {
    id: 'api-0008',
    slug: 'distributed-token-bucket-vs-sliding-window-api',
    title: 'Choosing Rate-Limiting Algorithms & HTTP 429 Contracts',
    prompt: 'Compare Fixed Window, Sliding Window Counter, Token Bucket, and Leaky Bucket for a multi-tenant SaaS API gateway, and design the HTTP 429 response contract.',
    subject: 'api-design',
    topic: 'Traffic Governance',
    subtopic: 'Rate Limiting',
    difficulty: 'intermediate',
    questionType: 'comparison',
    requiredKnowledge: ['Algorithms', 'Redis Lua', 'HTTP headers'],
    companies: ['cloudflare', 'stripe', 'amazon', 'github'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Use Token Bucket for interactive APIs that should permit brief healthy bursts while enforcing a steady average rate. Use Sliding Window Counter for clean quota dashboards that eliminate Fixed Window 2x boundary spikes at tiny O(1) memory cost. Use Leaky Bucket when smoothing outbound traffic into a flat constant pace toward fragile downstream vendors. Avoid raw Fixed Window for strict abuse protection because callers can double traffic across bucket boundaries. Always respond with HTTP 429, a `Retry-After` header, clear quota metadata, and an explicit fail-open vs fail-closed policy per route tier.',
      simpleExplanation: 'Token Bucket gives each driver a small punch card that refills steadily every second so normal errands breeze through while nonstop racing pauses. Fixed Window resets sharply on the minute mark, letting clever drivers squeeze two full minutes of speed into two back-to-back seconds.',
      technicalExplanation: 'At gateway scale, executing `GET count` followed by `SET count+1` creates race conditions letting concurrent bursts blow past limits. Implement checks atomically using a single-threaded Redis Lua script (or Redis Cluster hash-tagged keys) returning `(allowed, remaining, reset_epoch_ms)`. Key limits thoughtfully by authenticated `tenant_id` (plus tier plan) for SaaS traffic, and by IP + route for unauthenticated login endpoints. Pair global distributed limits with lightweight local L1 edge caps so a massive DDoS bot hammering one key never saturates Redis itself. Emit `Retry-After` (integer seconds), `RateLimit-Limit`, `RateLimit-Remaining`, and `RateLimit-Reset` so polite SDKs apply exponential backoff cleanly.',
      realWorldExample: 'GitHub, Stripe, and Cloudflare combine burst-tolerant Token Bucket / GCRA variants with clear remaining-quota headers and per-endpoint tiers.',
      commonMistakes: [
        'Non-atomic read-modify-write Redis counters dropping concurrent burst enforcement.',
        'Returning HTTP 500 or omitting `Retry-After` when throttling clients.',
      ],
      edgeCases: [
        'Shared corporate NAT IPs look like a single abusive caller unless rate limits key on authenticated user/tenant IDs post-login.',
      ],
      interviewReadyAnswer: 'Pick Token Bucket for burst-friendly interactive APIs, Sliding Window Counter for smooth low-memory quotas, and Leaky Bucket for flat downstream smoothing. Execute updates atomically in Redis Lua, key by tenant/user post-auth, return HTTP 429 with `Retry-After`, and specify fail-open for reads vs fail-closed for auth.',
      followUps: [
        { question: 'When should a gateway fail open vs fail closed during a Redis limiter outage?', answer: 'Fail open on benign read traffic to preserve uptime; fail closed on login, OTP, and payment abuse edges.' },
        { question: 'How do you stop one DDoS target from exhausting Redis CPU?', answer: 'Add fast local in-memory per-pod pre-limiting for extreme offending keys before touching Redis.' },
      ],
      relatedLessonIds: ['LES-088'],
      relatedQuestionIds: ['api-0007', 'api-0009'],
      references: [],
    },
  },
  {
    id: 'api-0009',
    slug: 'cursor-vs-offset-pagination-api-contract',
    title: 'Keyset Cursor Pagination vs Offset Pagination at Scale',
    prompt: 'Why does `GET /posts?page=5000&limit=20` crush database performance and return duplicate records on live feeds, and how do you design an opaque cursor pagination API?',
    subject: 'api-design',
    topic: 'API Design',
    subtopic: 'Pagination',
    difficulty: 'intermediate',
    questionType: 'comparison',
    requiredKnowledge: ['SQL indexing', 'API contracts', 'Tie-breakers'],
    companies: ['meta', 'linkedin', 'stripe', 'shopify'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Offset pagination (`OFFSET 100000 LIMIT 20`) forces the database to scan, sort, and throw away 100,000 rows on every request while live inserts or deletes shift row positions, producing skipped or duplicate items. Keyset cursor pagination encodes the exact last sort tuple `(created_at, id)` into an opaque base64 token, jumping straight to the next 20 indexed rows in O(log N) constant time with stable item continuity.',
      simpleExplanation: 'Offset pagination tells a librarian to count and skip 50,000 cards from the front of a busy drawer every single time someone turns a page. Cursor pagination puts a bookmark right after the exact last card you read so turning forward takes one glance.',
      technicalExplanation: 'Always pair the primary sort column (`created_at DESC`) with a unique deterministic tie-breaker (`id DESC`) so identical timestamps never drop or duplicate rows at page boundaries. Query `WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 21`, fetching `limit + 1` detects cleanly whether `has_more` is true without running an expensive `SELECT COUNT(*)`. Return `{ data: [...], page_info: { next_cursor: "...", has_more: true } }`. Encode cursors as opaque base64url (optionally HMAC-signed if protecting internal sort fields) so clients never couple to raw table columns. Use plain offset pagination strictly for small bounded admin tables where arbitrary page-jump (`Go to page 7`) matters more than scale.',
      realWorldExample: 'Stripe, Slack, and GitHub GraphQL/REST list endpoints standardize on opaque cursor tokens to sustain predictable latency across huge datasets.',
      commonMistakes: [
        'Sorting strictly by non-unique `created_at` without a unique tie-breaker ID.',
        'Running `SELECT COUNT(*)` on every feed scroll page just to display a total page number.',
      ],
      edgeCases: [
        'If the user changes sort direction or filter parameters, reject stale cursors from the old query shape with HTTP 400.',
      ],
      interviewReadyAnswer: 'Use keyset cursor pagination backed by a composite index `(sort_col, unique_id)` encoded inside an opaque base64url token, fetch `limit + 1` to compute `has_more` without `COUNT(*)`, and reserve offset strictly for tiny bounded admin lists requiring page jumps.',
      followUps: [
        { question: 'How does Elasticsearch handle deep pagination beyond 10,000 results?', answer: 'Using `search_after` with a deterministic tie-breaker ID plus optional Point-in-Time (PIT) snapshot for stable ordering.' },
        { question: 'Why sign or validate opaque cursor tokens server-side?', answer: 'Prevents malicious clients crafting malformed payloads or probing hidden sort column internals.' },
      ],
      relatedLessonIds: ['LES-060'],
      relatedQuestionIds: ['api-0008', 'api-0010'],
      references: [],
    },
  },
  {
    id: 'api-0010',
    slug: 'webhook-delivery-signing-replay-protection',
    title: 'Designing Reliable, Secure Outbound Webhook Systems',
    prompt: 'How do you design an outbound webhook delivery API (like payment or order events) covering HMAC signing, replay protection, retries, SSRF defense, and customer debugging?',
    subject: 'api-design',
    topic: 'API Integrations',
    subtopic: 'Webhooks',
    difficulty: 'advanced',
    questionType: 'architecture',
    requiredKnowledge: ['HMAC', 'SSRF defense', 'Async queues'],
    companies: ['stripe', 'github', 'shopify', 'twilio'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Deliver webhooks asynchronously from a durable queue using unique stable event IDs, canonical JSON payloads signed with per-endpoint HMAC-SHA256 secrets incorporating a timestamp (`t=...,v1=...`), short outbound timeouts, exponential backoff retries across days, automatic circuit breaking for dead endpoints, and strict egress SSRF validation blocking private/metadata IPs. Expose a delivery log UI so customers can inspect failures and replay events manually.',
      simpleExplanation: 'Think of sending sealed certified letters instead of shouting announcements from a window. Every envelope carries a tamper-proof wax seal plus a timestamp so receivers reject fake or old photocopies, the courier retries smoothly if the door is closed, and a postal safety rule refuses deliveries addressed to your own internal mailroom.',
      technicalExplanation: 'Include an immutable `event_id` so receivers deduplicate cleanly under at-least-once delivery. Sign `timestamp + "." + raw_body` with HMAC-SHA256 using an endpoint-specific rotatable secret (supporting two active secrets during zero-downtime rotation) and instruct consumers to compare digests using timing-safe equality while rejecting timestamps older than 5 minutes to block replay attacks. Critically, arbitrary user-supplied webhook URLs create severe SSRF risk: resolve DNS, reject loopback/RFC-1918/link-local/cloud-metadata IP ranges (`169.254.169.254`), pin the validated IP on the socket (blocking DNS rebinding), disallow open redirects, and route outbound calls through an isolated egress proxy. Apply tight connect/read timeouts (e.g., 5 s), schedule retries with exponential jitter up to 24-72 hours, and pause chronically failing endpoints with owner email alerts.',
      realWorldExample: 'Modern developer platforms (Stripe, GitHub, Twilio) publish timestamped HMAC headers, delivery logs, secret rotation windows, and automatic disablement policies.',
      commonMistakes: [
        'Allowing webhook URLs pointing at `http://localhost` or cloud metadata IPs without DNS-pinned SSRF blocking.',
        'Holding checkout API responses open waiting for a customer slow webhook endpoint.',
      ],
      edgeCases: [
        'Strict ordering is rarely guaranteed across retried failures; include resource version numbers or instruct consumers to fetch canonical state if order matters.',
      ],
      interviewReadyAnswer: 'Queue webhooks asynchronously with stable `event_id`, sign `timestamp.raw_body` with rotatable HMAC-SHA256 (verified timing-safe within a 5-min window), block SSRF via DNS-pinned egress allowlists, retry with exponential backoff, pause dead endpoints, and provide delivery logs + replay tools.',
      followUps: [
        { question: 'Why sign the raw request bytes rather than re-serialized parsed JSON?', answer: 'Key reordering or whitespace changes during JSON parsing break HMAC verification unpredictably.' },
        { question: 'How do you handle a customer rolling their webhook secret with zero downtime?', answer: 'Emit dual signatures briefly (`v1=new, v1=old`) or accept both active keys until the grace window closes.' },
      ],
      relatedLessonIds: ['LES-060'],
      relatedQuestionIds: ['api-0007', 'api-0009'],
      references: [],
    },
  },
  ...TESTING_API_QUESTIONS,
  ...ARCHITECTURE_API_QUESTIONS,
  ...MOBILE_API_QUESTIONS,
  ...FRONTEND_API_QUESTIONS,
  ...BACKEND_API_QUESTIONS,
];
