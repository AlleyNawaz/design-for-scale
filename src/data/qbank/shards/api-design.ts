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
];
