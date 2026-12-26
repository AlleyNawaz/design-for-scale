import { SYSTEM_DESIGN_RUBRIC, type SystemDesignLab } from '../../domain/assessment/system-design.ts';

function lab(partial: Omit<SystemDesignLab, 'rubric'>): SystemDesignLab {
  return { ...partial, rubric: SYSTEM_DESIGN_RUBRIC };
}

export const SYSTEM_DESIGN_PRACTICE_LABS: SystemDesignLab[] = [
  lab({
    id: 'sd-url-shortener',
    title: 'URL shortener',
    relatedLessonIds: ['LES-096', 'LES-060'],
    relatedLabIds: ['btree-acid'],
    problem: 'Design a service that turns a long URL into a short code and redirects later readers to the original URL.',
    businessRequirements: [
      'Create a short link for a submitted long URL.',
      'Redirect a short code to the original URL with low latency.',
    ],
    functionalRequirements: [
      'Accept a long URL and return a short code.',
      'Resolve a short code or return not found.',
      'Optionally support custom aliases and expiration.',
    ],
    nonFunctionalRequirements: [
      'Redirects should be much more frequent than creates.',
      'A short code must map to at most one destination.',
      'The service should survive a single app instance failure.',
    ],
    constraints: [
      'Do not assume a single process can hold every mapping in RAM.',
      'Short codes should be hard to guess if private links are in scope.',
    ],
    deliverables: [
      'API sketch',
      'Data model for code to URL',
      'Read path and write path',
      'Scaling and failure notes',
    ],
    designQuestions: [
      'How do you generate unique codes without a single bottleneck?',
      'Where do you cache hot redirects?',
      'What happens if two creates collide?',
    ],
    tradeoffs: [
      'Random codes versus sequential counters.',
      'SQL uniqueness versus a dedicated key-value store.',
      '301 versus 302 redirects when analytics matter.',
    ],
    hints: [
      'Separate the write path that allocates a code from the read path that redirects.',
      'A unique index or conditional put is more important than a clever hash alone.',
      'Hot redirects are a cache problem. Creates are a uniqueness problem.',
    ],
    referenceDiscussion:
      'A common design stores code, long URL, owner, and expiry in a durable store with a unique constraint on the code. Creates allocate a code, retry on collision, and return the short URL. Redirects look up the code, optionally through a cache, and return a redirect. Analytics can be asynchronous. Multiple defensible stores exist. The important part is uniqueness, a fast read path, and a clear story for collisions and expiry.',
  }),
  lab({
    id: 'sd-rate-limiter',
    title: 'Rate limiter',
    relatedLessonIds: ['LES-086', 'LES-101'],
    relatedLabIds: ['rate-limiter'],
    problem: 'Design a rate limiter that protects a public API from abusive or accidental traffic spikes.',
    businessRequirements: [
      'Reject or delay requests that exceed a documented quota.',
      'Keep legitimate traffic usable during a burst.',
    ],
    functionalRequirements: [
      'Apply limits per API key, user, or IP.',
      'Return a clear retry signal when a request is limited.',
    ],
    nonFunctionalRequirements: [
      'The limiter must add little latency to allowed requests.',
      'Limits should remain approximately correct across many app instances.',
    ],
    constraints: [
      'Local in-memory counters alone are not enough behind a load balancer.',
      'Clock skew and Redis failure modes need an explicit policy.',
    ],
    deliverables: [
      'Chosen algorithm',
      'Key design',
      'Distributed counter plan',
      'Failure policy',
    ],
    designQuestions: [
      'Token bucket or sliding window?',
      'What happens if the counter store is down?',
      'How do you avoid a hot key for a single noisy client?',
    ],
    tradeoffs: [
      'Fail open versus fail closed.',
      'Exact global limits versus cheaper local approximations.',
      'Fixed windows versus smoother refill.',
    ],
    hints: [
      'Identify the bottleneck: counting and sharing that count.',
      'Decide whether a Redis outage should allow or reject traffic.',
      'Compare token bucket burst handling with a fixed window edge spike.',
    ],
    referenceDiscussion:
      'A practical limiter stores a counter or token state per key in a shared store, often Redis, and checks it before the expensive handler. Token bucket allows controlled bursts. Sliding windows reduce edge spikes. The design must say what happens when the store is unavailable. Fail closed protects the backend. Fail open protects availability. Either can be correct if the risk is stated.',
  }),
  lab({
    id: 'sd-notification',
    title: 'Notification service',
    relatedLessonIds: ['LES-081', 'LES-119'],
    relatedLabIds: ['message-queue'],
    problem: 'Design a notification service that sends email, SMS, and push without blocking the caller that requested the notification.',
    businessRequirements: [
      'Accept a notification request from other product services.',
      'Deliver through the channels the user still allows.',
    ],
    functionalRequirements: [
      'Template rendering, preference checks, and channel fan-out.',
      'Retry failed vendor calls without duplicating successful sends.',
    ],
    nonFunctionalRequirements: [
      'The request API should stay fast even if a vendor is slow.',
      'Users should not receive the same alert twice because of a retry.',
    ],
    constraints: [
      'Vendor APIs fail independently.',
      'SMS and email have different latency and cost.',
    ],
    deliverables: [
      'Sync versus async boundary',
      'Queue and worker design',
      'Idempotency key plan',
      'Preference and unsubscribe handling',
    ],
    designQuestions: [
      'What is stored before the vendor is called?',
      'How do workers acknowledge success?',
      'How are priority alerts separated from bulk mail?',
    ],
    tradeoffs: [
      'At-least-once delivery plus idempotency versus trying to claim exactly-once.',
      'One shared queue versus per-channel queues.',
    ],
    hints: [
      'Do not call a slow vendor inside the user request.',
      'Persist an outbox or job record before sending.',
      'Deduplicate on a notification id, not on hope.',
    ],
    referenceDiscussion:
      'The product service writes a notification intent and returns. Workers render templates, check preferences, and call vendors. Each send attempt is keyed so a retry does not create a second user-visible message after success. Dead-letter queues hold poison messages. Priority queues keep password resets ahead of marketing mail.',
  }),
  lab({
    id: 'sd-chat',
    title: 'Chat application',
    relatedLessonIds: ['LES-073', 'LES-119'],
    relatedLabIds: ['networking'],
    problem: 'Design 1:1 and small-group chat with online delivery and offline catch-up.',
    businessRequirements: [
      'Users can send a message and see it appear for the recipient.',
      'A user who was offline can load missed messages.',
    ],
    functionalRequirements: [
      'Persist messages.',
      'Deliver to connected clients.',
      'Track conversation membership.',
    ],
    nonFunctionalRequirements: [
      'Online delivery should feel near real time.',
      'A single gateway crash must not lose stored messages.',
    ],
    constraints: [
      'WebSocket connections are sticky to a gateway.',
      'Message order matters inside one conversation.',
    ],
    deliverables: [
      'Connection and session plan',
      'Message storage model',
      'Fan-out path',
      'Reconnect catch-up',
    ],
    designQuestions: [
      'Where is the live connection table stored?',
      'How does gateway A deliver to a user connected to gateway B?',
      'How does a reconnecting client ask for messages after sequence N?',
    ],
    tradeoffs: [
      'Fan-out on write versus pull on read for large groups.',
      'Per-conversation ordering versus global ordering.',
    ],
    hints: [
      'Separate connection routing from durable message storage.',
      'Gateways need a way to find which node holds a user socket.',
      'Offline users need a durable inbox or conversation log.',
    ],
    referenceDiscussion:
      'Gateways hold WebSocket connections. A presence or routing table maps user to gateway. Messages are persisted with a conversation sequence, then delivered to connected participants through the owning gateway, often via pub/sub. Reconnect uses the last seen sequence. Large groups may switch from write fan-out to read fan-out. Storing sockets only in one process RAM is not enough.',
  }),
  lab({
    id: 'sd-news-feed',
    title: 'News feed',
    relatedLessonIds: ['LES-098', 'LES-080'],
    relatedLabIds: ['caching'],
    problem: 'Design a home feed that shows recent posts from accounts a user follows.',
    businessRequirements: [
      'A user opening the app sees a timely feed.',
      'A celebrity post should not stall the whole write path.',
    ],
    functionalRequirements: [
      'Follow graph lookup.',
      'Post creation.',
      'Feed read with pagination.',
    ],
    nonFunctionalRequirements: [
      'Feed reads are far more common than posts.',
      'The design must handle accounts with very large follower counts.',
    ],
    constraints: [
      'Pushing every celebrity post into millions of inboxes is expensive.',
      'Feed ranking can be approximate, but missing a user\'s own post is not.',
    ],
    deliverables: [
      'Fan-out strategy',
      'Feed storage',
      'Celebrity handling',
      'Cache and pagination plan',
    ],
    designQuestions: [
      'When do you push on write?',
      'When do you pull on read?',
      'How do you paginate a merged feed?',
    ],
    tradeoffs: [
      'Write amplification versus read latency.',
      'Strict ranking versus cheaper chronological merge.',
    ],
    hints: [
      'Measure follower count before choosing push.',
      'A hybrid feed can pull celebrity posts at read time.',
      'Cursor pagination beats large offsets.',
    ],
    referenceDiscussion:
      'Normal accounts can fan out post ids to follower timelines. Celebrity accounts skip that write storm and are merged on read. The feed service paginates with a cursor, caches hot timelines, and treats ranking as a separate stage. The design should state the follower threshold and what happens during fan-out failure.',
  }),
  lab({
    id: 'sd-distributed-cache',
    title: 'Distributed cache',
    relatedLessonIds: ['LES-080', 'LES-090'],
    relatedLabIds: ['caching', 'consistent-hashing'],
    problem: 'Design a distributed cache in front of a database for a read-heavy product.',
    businessRequirements: [
      'Reduce database load for repeated reads.',
      'Keep stale data within a stated bound.',
    ],
    functionalRequirements: [
      'Get and set by key.',
      'Expire or invalidate entries.',
    ],
    nonFunctionalRequirements: [
      'Cache node failure should not take down the product.',
      'Adding a node should not remap every key.',
    ],
    constraints: [
      'The cache is not the system of record.',
      'A stampede after mass expiry can overload the database.',
    ],
    deliverables: [
      'Key design',
      'Eviction and TTL policy',
      'Placement strategy',
      'Miss and stampede handling',
    ],
    designQuestions: [
      'Cache-aside or write-through?',
      'How are keys placed across nodes?',
      'What happens when a popular key expires?',
    ],
    tradeoffs: [
      'Longer TTL versus fresher data.',
      'Replication for cache availability versus memory cost.',
    ],
    hints: [
      'Start with cache-aside and a TTL.',
      'Use consistent hashing or a managed cluster for placement.',
      'Singleflight or locking can collapse duplicate misses.',
    ],
    referenceDiscussion:
      'Clients or an application cache-aside layer read the cache, load the database on miss, and fill the cache with a TTL. Consistent hashing limits remapping. Eviction uses LRU or a similar policy when memory is full. Stampede control matters as much as hit ratio. The database remains authoritative.',
  }),
  lab({
    id: 'sd-payments',
    title: 'Payment processing',
    relatedLessonIds: ['LES-086', 'LES-062'],
    relatedLabIds: ['btree-acid'],
    problem: 'Design a payment flow that authorizes, captures, and records money movement without double charging.',
    businessRequirements: [
      'Charge a customer once for one checkout intent.',
      'Keep an auditable ledger of state changes.',
    ],
    functionalRequirements: [
      'Create a payment intent.',
      'Handle provider webhooks.',
      'Expose payment status.',
    ],
    nonFunctionalRequirements: [
      'Retries and duplicate webhooks must be safe.',
      'A timeout must not be treated as a definite failure.',
    ],
    constraints: [
      'The card network is outside your trust boundary.',
      'Client redirects are not proof of payment.',
    ],
    deliverables: [
      'State machine',
      'Idempotency plan',
      'Ledger model',
      'Webhook verification',
    ],
    designQuestions: [
      'Who generates the idempotency key?',
      'How do you reconcile provider state with your ledger?',
      'What is stored before the provider call?',
    ],
    tradeoffs: [
      'Synchronous capture versus authorize-then-capture.',
      'Strong ledger consistency versus provider eventual confirmation.',
    ],
    hints: [
      'Treat the provider as unreliable until a verified webhook or status check.',
      'Persist intent before calling the provider.',
      'Make webhook handling idempotent.',
    ],
    referenceDiscussion:
      'The service creates a payment intent with an idempotency key, calls the provider, and records ledger states such as requires_action, authorized, captured, and failed. Webhooks are signature-checked and applied once. Timeouts trigger status lookup, not a blind second charge. The ledger is the internal source of truth for product state.',
  }),
  lab({
    id: 'sd-autocomplete',
    title: 'Search autocomplete',
    relatedLessonIds: ['LES-124', 'LES-080'],
    relatedLabIds: ['caching'],
    problem: 'Design typeahead suggestions for a search box with low latency.',
    businessRequirements: [
      'Show useful suggestions after a few characters.',
      'Keep suggestion latency low while the user types.',
    ],
    functionalRequirements: [
      'Prefix lookup.',
      'Rank suggestions.',
      'Update suggestions as content changes.',
    ],
    nonFunctionalRequirements: [
      'p95 latency should stay small.',
      'Popular prefixes will be requested far more often than rare ones.',
    ],
    constraints: [
      'A SQL LIKE query against the full catalog will not hold at scale.',
      'Suggestions must not leak private documents.',
    ],
    deliverables: [
      'Index structure',
      'Ranking inputs',
      'Cache plan',
      'Update path',
    ],
    designQuestions: [
      'Trie, inverted index, or precomputed prefix lists?',
      'How do you cache the hottest prefixes?',
      'How do ACL checks apply to suggestions?',
    ],
    tradeoffs: [
      'Freshness of new documents versus cheaper batch rebuilds.',
      'Personalized ranking versus a shared popular-query cache.',
    ],
    hints: [
      'Precompute or index prefixes instead of scanning titles.',
      'Cache hot prefixes at the edge or in Redis.',
      'Filter unauthorized documents before returning suggestions.',
    ],
    referenceDiscussion:
      'Autocomplete usually serves from a prefix index or precomputed top suggestions, not from a live full-text scan. Hot prefixes are cached. Updates can be near-real-time or batched depending on product needs. Authorization filters belong in retrieval, not only in the UI.',
  }),
];
