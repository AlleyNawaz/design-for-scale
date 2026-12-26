import type { QBankQuestion } from '@/domain/qbank-schema';

export const WEB_BACKEND_QUESTIONS: QBankQuestion[] = [
  {
    id: 'wb-0001',
    slug: 'sessions-vs-jwt-authentication',
    title: 'Server Sessions vs JWT Authentication',
    prompt: 'What are the trade-offs between cookie-backed server sessions and stateless JWT access tokens, and when is each the better fit?',
    subject: 'web-backend',
    topic: 'Auth and Sessions',
    subtopic: 'Sessions vs JWT',
    difficulty: 'beginner',
    questionType: 'comparison',
    requiredKnowledge: ['HTTP cookies', 'Signatures', 'Redis'],
    companies: ['stripe', 'auth0', 'amazon', 'meta', 'paypal', 'yahoo'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'Opaque server sessions store user state in Redis or a database and send only a random session ID cookie, making instant logout and revocation trivial. JWTs encode signed claims directly in the token so any service verifies them without a database lookup, at the cost of harder instant revocation before expiry.',
      simpleExplanation: 'A server session is a hotel wristband with a secret serial number; the front desk checks the computer to see if your stay is still active and can cancel it instantly. A JWT is a stamped paper pass printed with your room number and checkout date; guards trust the stamp without calling the desk, which is fast, yet harder to take back if lost.',
      technicalExplanation: 'Session cookies flagged `HttpOnly`, `Secure`, and `SameSite=Lax` hide the token from JavaScript XSS reads and require one fast Redis lookup (~0.5 to 1 ms) per request. JWTs use HMAC-SHA256 or asymmetric RS256/EdDSA signatures. Because JWTs are *signed, not encrypted*, anyone can base64-decode the payload claims, so never place passwords or secrets inside them. Production apps often pair short-lived JWT access tokens (5 to 15 minutes) with opaque refresh tokens stored server-side.',
      realWorldExample: 'Banking apps and admin dashboards often prefer server sessions (or very short-lived JWTs plus Redis revocation checks) so compromised accounts can be terminated immediately across all devices.',
      comparison: {
        labelA: 'Server Session (Redis)',
        labelB: 'Stateless JWT',
        rows: [
          { dimension: 'Instant revocation', optionA: 'Immediate (delete key)', optionB: 'Hard without deny-list' },
          { dimension: 'Lookup cost per call', optionA: '1 Redis read (~1 ms)', optionB: 'CPU signature check only' },
          { dimension: 'Payload confidentiality', optionA: 'Opaque random ID', optionB: 'Readable base64 (not encrypted)' },
          { dimension: 'Cross-service verification', optionA: 'Calls auth/Redis', optionB: 'Local check via public key' },
        ],
      },
      commonMistakes: [
        'Storing JWTs in `localStorage` where any XSS script can steal them instantly (prefer `HttpOnly` cookies when possible).',
        'Putting sensitive PII or internal flags inside JWT payloads assuming the signature encrypts them.',
      ],
      edgeCases: [
        'Never accept JWT header `alg: "none"` or confuse symmetric HS256 secret verification with asymmetric RS256 public keys.',
      ],
      interviewReadyAnswer: 'Server sessions send an opaque ID pointing to Redis state, offering instant logout and tiny cookies with one fast lookup. JWTs carry signed claims verified locally without a store lookup, easing multi-service auth but making instant revocation hard. I default to opaque sessions for browser apps or short-lived JWTs paired with revocable refresh tokens.',
      followUps: [
        {
          question: 'How do you log a user out immediately if your system uses JWTs?',
          answer: 'Keep access token lifetimes short (5 to 15 minutes), revoke the stored refresh token immediately, and optionally maintain a small Redis deny-list of revoked `jti` token IDs for high-risk actions like password resets.',
        },
        {
          question: 'Why are `HttpOnly`, `Secure`, and `SameSite=Lax` flags recommended together?',
          answer: '`HttpOnly` blocks JS theft via XSS, `Secure` ensures HTTPS-only transmission, and `SameSite=Lax` stops browsers from attaching cookies to most cross-site POST CSRF requests.',
        },
      ],
      relatedLessonIds: ['life-of-a-web-request'],
      relatedQuestionIds: ['sec-0001'],
      references: [],
    },
  },
  {
    id: 'wb-0002',
    slug: 'cache-stampede-singleflight-and-jitter',
    title: 'Preventing Cache Stampedes (Thundering Herd)',
    prompt: 'A hot Redis key expires during peak traffic and Postgres instantly crashes from duplicate queries. What happened and how do you fix it?',
    subject: 'web-backend',
    topic: 'Caching',
    subtopic: 'Cache Stampede',
    difficulty: 'intermediate',
    questionType: 'troubleshooting',
    language: 'typescript',
    requiredKnowledge: ['Redis', 'Cache-aside', 'Concurrency'],
    companies: ['meta', 'amazon', 'netflix', 'uber', 'stripe', 'yahoo'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 97,
    answer: {
      directAnswer: 'That outage is a cache stampede (thundering herd): hundreds of concurrent requests miss the same expired key at once and hammer the origin database with identical expensive queries. Fix it using request coalescing (singleflight), randomized TTL jitter, and stale-while-revalidate serving.',
      simpleExplanation: 'Imagine 500 customers asking the store clerk for the price of the exact same TV right when the price sign falls off. Instead of 500 clerks walking to the back warehouse individually, one clerk checks the price once while everyone else waits a split second for that single answer.',
      technicalExplanation: 'Cache-aside systems serve misses straight from the origin database. On a viral key receiving 5,000 RPS with a 20 ms DB query, expiry triggers 100 identical concurrent DB queries inside the first 20 ms window. Singleflight deduplicates concurrent in-flight promises by key inside each API pod (or via a short distributed lock across pods) so only 1 caller executes the DB query while waiters share the resolved value. Adding ±15 percent random jitter to TTLs also prevents thousands of keys written during a deploy from expiring together (cache avalanche).',
      realWorldExample: 'An e-commerce homepage caches top banner deals for 5 minutes. A flash sale puts 20,000 RPS on that single key; singleflight coalescing cuts origin DB load at expiry from thousands of queries down to 1 per API pod.',
      codeExample: {
        language: 'typescript',
        title: 'In-process singleflight request coalescing',
        code: `const inflight = new Map<string, Promise<string>>();

async function loadWithSingleflight(key: string, fetcher: () => Promise<string>): Promise<string> {
  const existing = inflight.get(key);
  if (existing) return existing;

  const work = fetcher().finally(() => {
    inflight.delete(key);
  });
  inflight.set(key, work);
  return work;
}

let dbCalls = 0;
const fakeDb = async () => {
  dbCalls += 1;
  return 'cached-value';
};

Promise.all([
  loadWithSingleflight('deal:home', fakeDb),
  loadWithSingleflight('deal:home', fakeDb),
  loadWithSingleflight('deal:home', fakeDb),
]).then((vals) => console.log('dbCalls:', dbCalls, 'results:', vals.length));`,
        expectedOutput: 'dbCalls: 1 results: 3',
        explanation: 'All three simultaneous callers share one Promise; the `.finally()` cleanup removes the entry once settled so future misses fetch fresh data.',
        complexity: 'O(1) map lookup; stores entries strictly while in flight.',
        edgeCases: ['Always clean up the inflight map inside `.finally()` so a rejected DB call never poisons future retries forever.'],
      },
      commonMistakes: [
        'Setting identical round TTLs (like exactly `3600` seconds) across batch jobs, causing synchronized mass expirations.',
        'Forgetting to delete the inflight promise when `fetcher()` rejects.',
      ],
      edgeCases: [
        'With 100 API pods, per-pod singleflight can still fire up to 100 concurrent DB queries on expiry. Combine with Redis locks, background proactive refresh (soft TTL + hard TTL), or Edge CDN shielding.',
      ],
      interviewReadyAnswer: 'A cache stampede hits when a hot key expires and hundreds of concurrent callers miss together and overwhelm the database. I mitigate it by coalescing concurrent fetches with singleflight (or a short rebuild lock), adding random ±15 percent TTL jitter, and serving slightly stale data while one background worker refreshes.',
      followUps: [
        {
          question: 'How does cache penetration differ from a cache stampede?',
          answer: 'In a stampede, one real hot key expires under heavy traffic. In penetration, repeated queries request *nonexistent* IDs that always miss cache and always hit the DB. Fix penetration with short-TTL negative caching (`NULL`) or Bloom filters.',
        },
        {
          question: 'Explain soft TTL vs hard TTL.',
          answer: 'Soft TTL marks a key "needs refresh" early (for instance at 5 minutes) while the hard TTL keeps it readable longer (10 minutes). The first request past soft TTL triggers an async refresh while returning the still-valid value immediately with zero user delay.',
        },
      ],
      relatedLessonIds: ['caching-eviction-stampedes'],
      relatedQuestionIds: ['dsa-0002'],
      references: [],
    },
  },
  {
    id: 'wb-0003',
    slug: 'layer-4-vs-layer-7-load-balancing',
    title: 'Layer 4 vs Layer 7 Load Balancing',
    prompt: 'What is the difference between a Layer 4 and a Layer 7 load balancer, and why do large architectures frequently use both together?',
    subject: 'web-backend',
    topic: 'Load Balancing',
    subtopic: 'L4 vs L7',
    difficulty: 'intermediate',
    questionType: 'comparison',
    requiredKnowledge: ['OSI model', 'TCP', 'HTTP'],
    companies: ['cloudflare', 'amazon', 'google', 'netflix', 'uber'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'A Layer 4 load balancer routes traffic based only on transport-layer data (IP address and TCP/UDP port) without inspecting HTTP payloads, giving ultra-high throughput and low latency. A Layer 7 load balancer terminates TLS/HTTP to inspect URLs, headers, and cookies, enabling smart content routing, retries, and rate limiting.',
      simpleExplanation: 'An L4 balancer is a fast highway fork reading only the license plate and exit number without opening any truck. An L7 balancer is a loading dock manager who opens the bill of lading to send frozen food to the fridge dock and electronics to the dry dock.',
      technicalExplanation: 'L4 balancers (AWS NLB, IPVS, Maglev) forward packets quickly with minimal memory and CPU, preserving long-lived TCP connections for WebSockets, gRPC, or database proxies. L7 balancers (Envoy, Nginx, AWS ALB) maintain separate client and upstream HTTP connection pools, terminate TLS, route `/api/*` differently from `/static/*`, inject trace headers, and apply per-route health checks or canary traffic splits.',
      realWorldExample: 'Large cloud setups place an Anycast or L4 balancer at the edge to absorb massive raw packet bursts and forward them horizontally across a fleet of L7 Envoy proxies that handle TLS termination, auth middleware, and microservice routing.',
      comparison: {
        labelA: 'Layer 4 (Transport)',
        labelB: 'Layer 7 (Application)',
        rows: [
          { dimension: 'Inspects', optionA: 'IP and TCP/UDP port', optionB: 'URL, headers, cookies, HTTP body' },
          { dimension: 'TLS termination', optionA: 'Optional pass-through', optionB: 'Terminates TLS to inspect HTTP' },
          { dimension: 'Throughput and CPU', optionA: 'Very high, minimal CPU', optionB: 'Lower, higher CPU per RPS' },
          { dimension: 'Canary path routing', optionA: 'No', optionB: 'Yes (header/path weights)' },
        ],
      },
      commonMistakes: [
        'Configuring `/livez` liveness probes to query the primary database, letting a brief DB blip trigger cluster-wide pod restarts.',
        'Forgetting N+1 headroom so remaining backend servers overload when one AZ or instance fails.',
      ],
      edgeCases: [
        'For long-lived gRPC (HTTP/2) connections, L4 balancing distributes *connections*, not individual RPC calls, causing uneven load after scaling up until clients rotate or an L7 proxy balances per request.',
      ],
      interviewReadyAnswer: 'L4 load balancers forward packets using only IP and port, providing massive throughput and minimal latency for raw TCP/WebSockets. L7 balancers terminate TLS and parse HTTP to support path routing, canary splits, retries, and rate limits. Large systems often stack L4 in front of an autoscaling L7 Envoy fleet.',
      followUps: [
        {
          question: 'Why does gRPC load balancing behave badly behind a plain L4 balancer?',
          answer: 'gRPC multiplexes thousands of RPCs over one long-lived HTTP/2 TCP connection. An L4 balancer pins the whole connection to one backend pod, so newly scaled pods receive almost zero traffic unless using L7 request balancing or client-side balancing.',
        },
        {
          question: 'What is the difference between `/livez` and `/readyz` endpoints?',
          answer: '`/livez` checks only if the process event loop is alive (failure restarts the container). `/readyz` checks whether the pod can safely serve traffic (failure simply pulls it out of the load balancer pool without restarting it).',
        },
      ],
      relatedLessonIds: ['load-balancing-scaling'],
      relatedQuestionIds: ['net-0003'],
      references: [],
    },
  },
  {
    id: 'wb-0004',
    slug: 'playwright-resilient-locators-no-sleeps',
    title: 'Preventing Flaky Browser Tests in Playwright',
    prompt: 'Why do UI browser automation suites become slow and flaky over time, and what Playwright 1.66 practices keep them reliable?',
    subject: 'web-backend',
    topic: 'Browser Testing',
    subtopic: 'Playwright & Flakiness',
    difficulty: 'intermediate',
    questionType: 'troubleshooting',
    requiredKnowledge: ['DOM', 'Async rendering'],
    companies: ['microsoft', 'google', 'airbnb', 'shopify'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Browser flakiness mostly comes from brittle CSS/XPath selectors, arbitrary `sleep()` waits, and shared mutable user state across parallel workers. Fix it with accessible role/label locators (`getByRole`, `getByLabel`), web-first auto-waiting assertions (`expect(loc).toBeVisible()`), isolated fresh fixtures created via API setup, and trace artifacts saved strictly on failures.',
      simpleExplanation: 'Clicking a button by saying "the third blue box inside the fourth div" breaks every time a designer nudges layout. Clicking "the button labeled Checkout" works reliably and tests accessibility at the same time.',
      technicalExplanation: 'Playwright auto-waits for elements to attach, become visible, stop animating, and receive events before clicking. Hardcoded `waitForTimeout(2000)` wastes seconds when fast and still races when CI CPUs stutter. Running parallel shards against shared database users causes collisions; isolate each worker with its own synthetic tenant/user provisioned over fast HTTP API calls instead of repeating UI login forms before every test.',
      realWorldExample: 'Teams replacing brittle XPath selectors and 3-second sleeps with `getByRole` plus API-seeded contexts commonly slash E2E runtime by 60 percent while eliminating intermittent failures.',
      commonMistakes: ['Setting `retries: 5` globally to hide real timing races.', 'Using deep E2E browser journeys to test every single form regex permutation.'],
      edgeCases: ['Visual screenshot tests must mask dynamic timestamps and pin container OS fonts to prevent false anti-aliasing diffs.'],
      interviewReadyAnswer: 'Use accessible role/label locators, web-first auto-waiting assertions instead of fixed sleeps, API-seeded isolated per-worker users, and save failure traces. Keep E2E focused strictly on critical user journeys.',
      followUps: [
        { question: 'Why test accessibility alongside Playwright role locators?', answer: 'If `getByRole("button", { name: "Save" })` fails, screen-reader users probably cannot identify that button either.' },
        { question: 'When should you quarantine a flaky test?', answer: 'Once flaky rate crosses roughly 2 percent, move it out of blocking PR gates with an assigned owner and SLA to fix root cause or delete it.' },
      ],
      relatedLessonIds: ['LES-053', 'LES-078'],
      relatedQuestionIds: ['wb-0003'],
      references: [],
    },
  },
  {
    id: 'wb-0005',
    slug: 'wcag-accessibility-automated-vs-manual',
    title: 'Automated vs Manual Accessibility Testing (WCAG 2.2 AA)',
    prompt: 'Why is running axe-core or Lighthouse alone insufficient to claim WCAG 2.2 AA compliance?',
    subject: 'web-backend',
    topic: 'Accessibility',
    subtopic: 'WCAG 2.2',
    difficulty: 'beginner',
    questionType: 'conceptual',
    requiredKnowledge: ['Semantic HTML', 'ARIA', 'Color contrast'],
    companies: ['apple', 'microsoft', 'google', 'adobe'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Automated scanners reliably detect structural rules like missing alt attributes, duplicate IDs, and insufficient color contrast (<4.5:1 AA). However, they cannot judge whether alt text describes an image meaningfully, whether Tab focus order makes logical sense, whether custom modals trap keyboard users, or whether screen-reader flows feel clear. Combine CI automation with manual keyboard and screen-reader walkthroughs.',
      simpleExplanation: 'A spell-checker catches misspelled words, yet cannot tell if your sentence makes sense. Automated accessibility scanners work the same way: great first net, never the whole check.',
      technicalExplanation: 'WCAG organizes accessibility around POUR: Perceivable, Operable, Understandable, Robust. Normal text requires at least 4.5:1 luminance contrast (AA) or 7:1 (AAA). Dynamic calculation readouts need `role="status"` / `aria-live="polite"` so assistive technology announces updates automatically without stealing focus.',
      realWorldExample: 'An interactive dialog passing 100% automated axe checks still blocked blind users completely because pressing Escape failed to close it and focus vanished back to `<body>`.',
      commonMistakes: ['Putting `alt="image"` on informative photos just to silence a linter rule.', 'Using `<div onClick>` instead of native `<button>`, losing keyboard Enter/Space support.'],
      edgeCases: ['Custom canvas charts and complex diagrams require concise text summaries or data-table equivalents alongside visual output.'],
      interviewReadyAnswer: 'Automated axe/Lighthouse checks catch ~30-40 percent of structural errors (contrast, missing labels, bad ARIA). Pair them with manual keyboard-only Tab/Escape checks, focus management verification, zoom/mobile reflow, and screen-reader walkthroughs.',
      followUps: [
        { question: 'What contrast ratio does WCAG 2.2 AA mandate for normal body text?', answer: 'At least 4.5:1 luminance contrast ratio between foreground text and background (3:1 for large text >= 18pt or bold 14pt).' },
        { question: 'Why prefer native HTML `<button>` over clickable `<div>`?', answer: 'Native buttons supply built-in keyboard Enter/Space activation, focus rings, disabled state, and semantic screen-reader roles automatically.' },
      ],
      relatedLessonIds: ['LES-078'],
      relatedQuestionIds: ['wb-0004'],
      references: [],
    },
  },
  {
    id: 'wb-0006',
    slug: 'k6-load-stress-spike-soak-testing',
    title: 'Load vs Stress vs Spike vs Soak Testing & Coordinated Omission',
    prompt: 'Differentiate load, stress, spike, and soak testing, and explain how coordinated omission corrupts naive load-test latency percentiles.',
    subject: 'web-backend',
    topic: 'Performance Testing',
    subtopic: 'k6 & Percentiles',
    difficulty: 'advanced',
    questionType: 'comparison',
    requiredKnowledge: ['Latency percentiles', 'Concurrency', 'Queues'],
    companies: ['cloudflare', 'datadog', 'netflix', 'amazon'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'Load testing verifies SLOs at expected peak traffic. Stress testing pushes beyond peak to find breaking capacity and recovery behavior. Spike testing applies sudden bursts (e.g., 10x step) to test autoscaling and rate limits. Soak testing holds steady load for hours to spot memory/connection leaks. Coordinated omission occurs when a closed-loop load generator waits for slow responses before sending the next request, accidentally sending *less* traffic during a stall and severely under-reporting true p99 wait time.',
      simpleExplanation: 'Load testing checks whether a bridge holds rush-hour cars. Stress adds trucks until cracks appear. Spike drops 100 cars onto the bridge all at once. Soak leaves moderate traffic running all night looking for slow rust. Coordinated omission is like a tollbooth tester stopping the clock while a car is stuck paying, hiding the giant backup forming behind it.',
      technicalExplanation: 'In classic closed-loop virtual-user (VU) tools, each VU sends a request, blocks until the server responds, sleeps for think time, and repeats. When a server GC pause freezes responses for 5 seconds, VUs pause too instead of representing impatient real users continuing to arrive! Thus the tool records only one slow sample instead of hundreds of queued requests experiencing 1 to 5 seconds of delay, making p95 and p99 graphs look falsely healthy. Open-model constant-arrival-rate executors (supported in Grafana k6 v2.4.0) schedule requests on a wall-clock cadence independently of upstream latency so true queueing wait enters the measured latency histogram. Always run load generators from separate dedicated machines (never the app host or one saturated laptop), warm caches first, monitor USE metrics (CPU, RAM, DB pool, network), and report p50/p95/p99 alongside error rates rather than averages.',
      realWorldExample: 'Flash-sale readiness teams combine open-model k6 spike tests with DB connection-pool saturation monitoring to catch missing pool caps ahead of peak marketing drops.',
      commonMistakes: ['Running a single-node load generator that hits 100% CPU itself and blames the backend API.', 'Reporting mean latency instead of p95 and p99 tail distributions.'],
      edgeCases: ['Testing against unrepresentative empty staging databases hides full table scans and lock contention appearing only at production row counts.'],
      interviewReadyAnswer: 'Load checks expected peak; stress finds the breaking cliff; spike checks sudden bursts; soak exposes slow leaks over hours. Avoid coordinated omission by using open-model constant-arrival-rate generators (like k6 arrival-rate executors) on separate un-saturated machines, reporting p50/p95/p99 tails.',
      followUps: [
        { question: 'What symptom defines a memory leak during a soak test?', answer: 'Traffic and CPU stay flat while RSS/heap usage and GC frequency climb steadily across hours until an OOM crash hits.' },
        { question: 'Why warm caches before measuring steady-state load latency?', answer: 'Measuring cold-start cache misses conflates startup warm-up with normal serving latency; test cold-start resilience separately.' },
      ],
      relatedLessonIds: ['LES-112'],
      relatedQuestionIds: ['wb-0003'],
      references: [],
    },
  },
];
