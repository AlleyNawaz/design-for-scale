export interface DeepCaseStudy {
  id: string;
  catalogNumber: number;
  title: string;
  domain: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  sourceNote: string;
  presetId?: string;
  summary: string;
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  capacityMath: Array<{ label: string; formula: string; result: string }>;
  apiDesign: Array<{ method: string; path: string; purpose: string }>;
  dataModel: string;
  architectureFlow: string[];
  readPath: string[];
  writePath: string[];
  cachingStrategy: string;
  replicationAndSharding: string;
  failureRecovery: Array<{ failure: string; mitigation: string }>;
  securityConsiderations: string[];
  observabilitySignals: string[];
  tradeoffs: Array<{ decision: string; chosen: string; rejected: string; why: string }>;
  followUpQuestions: string[];
}

export const DEEP_CASE_STUDIES: DeepCaseStudy[] = [
  {
    id: 'deep-url-shortener',
    catalogNumber: 1,
    title: 'Global URL Shortener (TinyURL)',
    domain: 'Web Infrastructure',
    difficulty: 'beginner',
    sourceNote: 'Reference engineering design (not tied to a single proprietary codebase).',
    presetId: 'url-shortener',
    summary: 'Generate collision-free 7-character Base62 aliases and redirect billions of clicks at sub-50 ms p95 latency.',
    functionalRequirements: [
      'Shorten any valid HTTP/HTTPS URL into a unique alias (optional custom slug + expiry).',
      'Redirect `GET /{code}` to the target URL.',
      'Capture click count, referrer, and country asynchronously without slowing redirects.',
    ],
    nonFunctionalRequirements: [
      '95% reads / 5% writes, ~99.99% availability on redirect path.',
      'p95 redirect latency < 50 ms at edge/cache hit.',
      '5-year link durability and zero enumerable sequential ID leaks.',
    ],
    capacityMath: [
      { label: 'Daily writes', formula: '500K users × 10 links = 5M/day → ÷ 86,400', result: '~58 avg / ~175 peak writes/s' },
      { label: 'Daily reads (100:1)', formula: '500M redirects/day → ÷ 86,400', result: '~5,787 avg / ~17.4K peak RPS' },
      { label: 'Base62 namespace', formula: '62^7 unique codes', result: '3.52 trillion aliases' },
      { label: '5-yr raw storage', formula: '5M/day × 365 × 5 × 500 B', result: '~4.56 TB raw (~13.7 TB w/ 3× repl)' },
    ],
    apiDesign: [
      { method: 'POST', path: '/v1/urls', purpose: 'Create short alias; validate URL scheme, optional custom_alias & expires_at.' },
      { method: 'GET', path: '/{code}', purpose: 'Return 302 Found (analytics visible) or 301 (aggressive browser cache).' },
      { method: 'GET', path: '/v1/urls/{code}/stats', purpose: 'Return aggregated click metrics (auth required).' },
    ],
    dataModel: `CREATE TABLE short_urls (
  code        VARCHAR(12) PRIMARY KEY, -- Base62 encoded range ID
  long_url    TEXT NOT NULL,
  owner_id    BIGINT,
  expires_at  TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Click events go to Kafka/ClickHouse asynchronously, never hot UPDATEs here.`,
    architectureFlow: ['Client', 'Edge CDN (hot viral links)', 'L7 LB / API Gateway', 'Shortener Service', 'Redis Cluster (LRU)', 'Sharded Postgres (by code)', 'Kafka → Analytics Worker'],
    readPath: [
      'Edge CDN absorbs top 1% viral redirects.',
      'Miss checks Redis (`code → long_url`); hit returns HTTP 302 in ~3–8 ms.',
      'Cache miss queries Postgres primary-key shard, backfills Redis with TTL jitter, emits async click event.',
    ],
    writePath: [
      'API validates URL scheme (`http/https` only) and checks rate limit.',
      'Service pops next integer from pre-allocated Ticket/Range segment (e.g., 10,000 IDs cached in RAM), encodes Base62.',
      'Inserts into Postgres (`ON CONFLICT` only for custom aliases) and returns `201 Created`.',
    ],
    cachingStrategy: 'Cache-aside Redis sized for top 20% daily hot links (80/20 rule: ~50 GB RAM) + negative caching (`NULL` for 30s) blocking brute-force bot scans.',
    replicationAndSharding: 'Shard by consistent-hashed `code` (or range ID prefix) across 4–8 Postgres shards with Multi-AZ sync standby + read replicas.',
    failureRecovery: [
      { failure: 'Viral link hits expired Redis key', mitigation: 'Singleflight coalescing + Edge CDN shielding + ±15% TTL jitter.' },
      { failure: 'ID allocator node crashes', mitigation: 'Each API server holds a local 10K-ID block; losing unused numbers is harmless; range DB stays Multi-AZ.' },
      { failure: 'Analytics queue backs up', mitigation: 'Decoupled fire-and-forget buffer ensures redirects keep serving 302 cleanly.' },
    ],
    securityConsiderations: [
      'Reject `javascript:` / `data:` / internal RFC1918 SSRF targets.',
      'Scan destinations against phishing/malware blocklists asynchronously.',
      'XOR-scramble sequential IDs before Base62 encoding to hide link creation volume.',
    ],
    observabilitySignals: ['Redirect p50/p95/p99 latency', 'Redis hit ratio & eviction rate', '404 negative-cache hit rate (scan detection)', 'Analytics consumer lag'],
    tradeoffs: [
      { decision: 'Redirect HTTP code', chosen: '302 Found', rejected: '301 Moved Permanently', why: '302 keeps click analytics accurate and allows instant link revocation/edit.' },
      { decision: 'ID generation', chosen: 'Pre-allocated ranges + Base62', rejected: 'MD5 hash + retry loop', why: 'Zero collision retries and bounded 7-char codes.' },
    ],
    followUpQuestions: [
      'How would you support custom vanity URLs without slowing random code creation?',
      'What happens if a single celebrity tweet drives 50,000 RPS to one short code?',
      'How do you expire billions of stale links cheaply without locking Postgres?',
    ],
  },
  {
    id: 'deep-rate-limiter',
    catalogNumber: 3,
    title: 'Distributed Rate Limiter',
    domain: 'Backend & Edge Infrastructure',
    difficulty: 'intermediate',
    sourceNote: 'Reference engineering design grounded in Envoy/Stripe/Cloudflare documented patterns.',
    summary: 'Protect shared APIs from retry storms and abuse across dozens of stateless gateways with sub-2 ms overhead.',
    functionalRequirements: [
      'Enforce per-user, per-API-key, per-IP, and per-route quotas.',
      'Return HTTP 429 with `Retry-After` and remaining-quota headers.',
      'Update rule limits dynamically without redeploying gateway fleets.',
    ],
    nonFunctionalRequirements: [
      'Added p99 latency < 2 ms per API call.',
      'High availability: clear fail-open vs fail-closed policy per route criticality.',
      'Minimal race-condition over-admission under burst traffic.',
    ],
    capacityMath: [
      { label: 'Target throughput', formula: '50,000 RPS across 30 API pods', result: '~1,667 RPS per pod' },
      { label: 'Redis memory (1M keys)', formula: '1M × ~128 bytes (hash + TTL)', result: '~128 MB RAM (tiny!)' },
      { label: 'Redis CPU headroom', formula: 'Single Lua eval ≈ 100K ops/s/shard', result: '1 shard saturates ~100K; shard 4× for safety' },
    ],
    apiDesign: [
      { method: 'INTERNAL', path: 'checkQuota(key, ruleId, cost=1)', purpose: 'Returns `{ allowed, remaining, resetEpochSec, retryAfterSec }`.' },
      { method: 'PUT', path: '/admin/rules/{ruleId}', purpose: 'Publish versioned quota rule to config store + push reload.' },
    ],
    dataModel: `-- Redis key: rl:{ruleId}:{subjectId}
-- Lua atomic Token Bucket state:
--   tokens (float), last_refill_ms (int)
--   EXPIRE set to ceil(capacity / refill_per_sec) * 2`,
    architectureFlow: ['Client', 'API Gateway Middleware', 'L1 Local Token Cache (optional)', 'Redis Cluster (Lua atomic)', 'Origin Services'],
    readPath: [
      'Gateway extracts key (`tenant_id` or IP) and looks up matched rule from in-memory rule table.',
      'Executes atomic Lua script on Redis shard to refill + decrement.',
      'Allowed → forwards upstream with `X-RateLimit-Remaining`; blocked → returns `429 Too Many Requests` immediately.',
    ],
    writePath: [
      'Admin publishes rule change → stored in Postgres → broadcasted to gateways via pub/sub or versioned config poll every 10s.',
    ],
    cachingStrategy: 'Cache static rules inside each gateway pod (0 RTT). Optionally batch-sync hot counters locally (every 100–250 ms) when 1% inaccuracy is acceptable.',
    replicationAndSharding: 'Shard Redis by consistent-hashed `{subjectId}` so all tokens for one tenant live on the same single-threaded shard (atomic Lua works locally).',
    failureRecovery: [
      { failure: 'Redis shard unreachable or times out (>5 ms)', mitigation: 'Auth/OTP/payment routes fail-closed (or strict low local cap); public reads fail-open with local fallback bucket.' },
      { failure: 'Client ignores 429 and retries tightly', mitigation: 'Edge/WAF temporary IP tarpit + exponential backoff docs.' },
    ],
    securityConsiderations: ['Extract true client IP safely from trusted proxy hops only (`X-Forwarded-For` spoofing guard).', 'Prevent key-space exhaustion from attacker-supplied headers.'],
    observabilitySignals: ['429 ratio by route & tenant', 'Rate-limiter check p99 latency', 'Redis timeout/fail-open counter', 'Top blocked tenants'],
    tradeoffs: [
      { decision: 'Algorithm', chosen: 'Token Bucket / Sliding Window Counter', rejected: 'Fixed Window', why: 'Fixed Window lets 2× burst slip across minute boundaries.' },
      { decision: 'Sync model', chosen: 'Central Redis Lua (normal) + local fallback', rejected: 'Strictly local per-pod memory', why: 'Local-only divides inconsistently across N pods under uneven LB.' },
    ],
    followUpQuestions: [
      'Why does `GET` then `SET` from app code break rate limiting?',
      'How would you rate-limit expensive GraphQL or LLM token queries differently from REST requests?',
    ],
  },
  {
    id: 'deep-notification',
    catalogNumber: 4,
    title: 'Multi-Channel Notification System',
    domain: 'Messaging & Async Workflows',
    difficulty: 'intermediate',
    sourceNote: 'Reference engineering design.',
    summary: 'Reliably deliver push, SMS, email, and in-app alerts with user preferences, deduplication, retries, and provider fallback.',
    functionalRequirements: [
      'Accept single or batched triggers via API/event bus.',
      'Respect per-user channel preferences, quiet hours, and opt-outs.',
      'Support templates, retries with exponential backoff, and dead-letter inspection.',
    ],
    nonFunctionalRequirements: [
      'Isolate urgent OTP/security alerts from bulk marketing blasts.',
      'At-least-once delivery with idempotency dedup preventing duplicate spam.',
      'Survive third-party vendor outages (SES, Twilio, APNs, FCM).',
    ],
    capacityMath: [
      { label: 'Daily volume', formula: '50M emails + 20M push + 2M SMS', result: '72M notifications/day (~833 avg / ~5K peak/s)' },
      { label: 'Payload size', formula: '~2 KB rendered metadata + audit', result: '~144 GB/day raw event log' },
    ],
    apiDesign: [
      { method: 'POST', path: '/v1/notifications', purpose: 'Requires `Idempotency-Key`; validates priority (`otp`, `transactional`, `marketing`).' },
      { method: 'PUT', path: '/v1/users/{id}/preferences', purpose: 'Toggle email/SMS/push channels & quiet-hour timezone.' },
    ],
    dataModel: `CREATE TABLE notification_logs (
  id             UUID PRIMARY KEY,
  idempotency_id TEXT UNIQUE NOT NULL,
  user_id        BIGINT NOT NULL,
  channel        TEXT NOT NULL, -- email|sms|push
  priority       TEXT NOT NULL,
  status         TEXT NOT NULL, -- queued|sent|failed|dlq
  attempts       INT DEFAULT 0,
  created_at     TIMESTAMPTZ DEFAULT now()
);`,
    architectureFlow: ['Producers', 'Notification API', 'Preference & Dedup Check', 'Priority Kafka Topics (OTP / Txn / Bulk)', 'Channel Workers', 'APNs / FCM / SES / Twilio', 'DLQ + Audit Log'],
    readPath: ['User dashboard queries recent in-app notifications from indexed `(user_id, created_at DESC)` table.'],
    writePath: [
      'API checks idempotency key, stores intent, publishes to priority-separated topic.',
      'Worker fetches template + user preferences, checks quiet hours/rate cap, sends via vendor adapter.',
      'Updates status log; retries transient 5xx/429 with backoff+jitter; routes permanent failures to DLQ.',
    ],
    cachingStrategy: 'Cache user notification preferences and rendered templates in Redis (short TTL, invalidated on preference update).',
    replicationAndSharding: 'Partition topics by `priority` (so 5M marketing blasts NEVER delay 100 OTP codes!) and `user_id`.',
    failureRecovery: [
      { failure: 'Primary SMS vendor returns 503 spike', mitigation: 'Circuit breaker routes OTP traffic automatically to secondary SMS provider.' },
      { failure: 'Poison payload crashes worker', mitigation: 'Max 5 retries → Dead Letter Queue + alert without stalling partition.' },
    ],
    securityConsiderations: ['Enforce cryptographic unsubscribe tokens (CAN-SPAM/GDPR).', 'Strip/redact OTP bodies from debug logs.'],
    observabilitySignals: ['End-to-end OTP delivery p95 latency', 'Vendor delivery/bounce rates', 'Per-priority topic queue lag', 'DLQ depth'],
    tradeoffs: [
      { decision: 'Queue isolation', chosen: 'Separate topics by priority', rejected: 'Single FIFO queue', why: 'Prevents head-of-line starvation of time-critical security alerts.' },
    ],
    followUpQuestions: ['How do you guarantee a user never gets charged/emailed twice when a worker crashes right after vendor 200 OK?'],
  },
  {
    id: 'deep-whatsapp',
    catalogNumber: 6,
    title: 'WhatsApp-Style Real-Time Chat',
    domain: 'Real-Time Messaging',
    difficulty: 'intermediate',
    sourceNote: 'Reference engineering design inspired by public XMPP/WebSocket messaging architectures.',
    presetId: 'realtime-chat',
    summary: 'Deliver ordered 1:1 and group messages with delivery receipts, offline inbox sync, presence, and media uploads.',
    functionalRequirements: [
      'Low-latency 1:1 and group chat (up to 512 members).',
      'Sent / Delivered / Read receipts + online/last-seen indicators.',
      'Offline sync when reconnecting on flaky mobile networks.',
    ],
    nonFunctionalRequirements: [
      '50M DAU, ordered messages per conversation.',
      'p95 online delivery latency < 150 ms.',
      'Zero message loss on server restarts.',
    ],
    capacityMath: [
      { label: 'Concurrent sockets', formula: '10%–20% of 50M DAU online', result: '5M–10M concurrent WebSockets' },
      { label: 'Message write rate', formula: '50M × 40 msgs/day ÷ 86,400', result: '~23K avg / ~70K peak msgs/s' },
      { label: 'Gateway RAM (50K/node)', formula: '10M ÷ 50K sockets/server', result: '~200 stateful gateway pods' },
    ],
    apiDesign: [
      { method: 'WS', path: '/ws?token=JWT', purpose: 'Persistent bidirectional socket for messages, ACKs, typing, receipts.' },
      { method: 'GET', path: '/v1/conversations/{id}/messages?after={msgId}', purpose: 'Catch-up sync using monotonic cursor.' },
      { method: 'POST', path: '/v1/media/presign', purpose: 'Return direct S3 upload URL so binaries skip chat servers.' },
    ],
    dataModel: `-- Wide-column / time-bucketed store (e.g., Cassandra/ScyllaDB)
CREATE TABLE messages (
  conversation_id UUID,
  bucket          INT,      -- YYYYMM keeps partitions bounded
  message_id      BIGINT,   -- Snowflake/ULID monotonic sort key
  sender_id       BIGINT,
  body            TEXT,
  PRIMARY KEY ((conversation_id, bucket), message_id)
) WITH CLUSTERING ORDER BY (message_id DESC);`,
    architectureFlow: ['Mobile Client', 'L4 LB', 'Stateful WS Gateways', 'Session Registry (Redis)', 'Chat Routing Service', 'Cassandra/ScyllaDB', 'Object Store + CDN (media)'],
    readPath: ['Reconnect sends `last_seen_message_id` → API fetches delta rows from current bucket (descending clustering key).'],
    writePath: [
      'Sender transmits frame with client UUID (`client_msg_id` for dedup).',
      'Service persists message durably first (marks Sent ✓), looks up recipient gateway in Redis.',
      'If online → pushes frame → receiver ACK triggers Delivered ✓✓. If offline → queues APNs/FCM push.',
    ],
    cachingStrategy: 'Redis maps `user_id → gateway_pod_id` (TTL refreshed by heartbeats). Keep last 50 hot messages optional at client SQLite.',
    replicationAndSharding: 'Partition messages by `(conversation_id, month_bucket)` preventing unbounded partition growth on multi-year active groups.',
    failureRecovery: [
      { failure: 'WebSocket gateway restarts (50K drops)', mitigation: 'Clients reconnect with randomized exponential jitter (avoids thundering herd!) and fetch missed IDs.' },
      { failure: 'Duplicate send on flaky cellular retry', mitigation: 'Dedup using `client_msg_id` unique key.' },
    ],
    securityConsiderations: ['End-to-end encryption keys (Signal Protocol) so servers route ciphertext blindly.', 'Short-lived signed URLs for media.'],
    observabilitySignals: ['WS active connection count', 'Send-to-delivered p95 latency', 'Reconnect storm rate', 'Offline push fallback ratio'],
    tradeoffs: [
      { decision: 'Group fan-out', chosen: 'Fan-out on write (<500 members)', rejected: 'Shared inbox pull for all', why: 'Small groups keep reads instant; giant broadcast channels switch to pull/fan-out on read.' },
    ],
    followUpQuestions: ['How do you prevent "typing..." and online presence heartbeats from overwhelming your database?'],
  },
  {
    id: 'deep-video-streaming',
    catalogNumber: 9,
    title: 'YouTube / Netflix Video Streaming',
    domain: 'Media & Streaming',
    difficulty: 'advanced',
    sourceNote: 'Reference engineering design reflecting documented adaptive-bitrate CDN principles.',
    presetId: 'video-pipeline',
    summary: 'Ingest massive raw uploads, transcode adaptive HLS/DASH renditions asynchronously, and stream globally at low buffering.',
    functionalRequirements: [
      'Resumable multipart upload of multi-GB raw video files.',
      'Async transcoding into 360p/720p/1080p/4K HLS segments.',
      'Global adaptive bitrate (ABR) playback with seek & thumbnails.',
    ],
    nonFunctionalRequirements: [
      'Isolate heavy upload/transcode compute from low-latency playback.',
      'Massive outbound egress bandwidth served off-origin via CDN.',
    ],
    capacityMath: [
      { label: 'Daily uploads', formula: '500K videos × 150 MB avg', result: '~75 TB/day raw (+ ~3× renditions)' },
      { label: 'Playback egress', formula: '50M views × 50 MB avg = 2.5 PB/day', result: '~230 Gbps avg / ~700 Gbps peak' },
    ],
    apiDesign: [
      { method: 'POST', path: '/v1/videos/upload-sessions', purpose: 'Initiate S3 multipart upload and return pre-signed chunk URLs.' },
      { method: 'GET', path: '/v1/videos/{id}/manifest.m3u8', purpose: 'Return signed CDN URL for adaptive HLS playlist.' },
    ],
    dataModel: `CREATE TABLE videos (
  id UUID PRIMARY KEY,
  creator_id BIGINT NOT NULL,
  status TEXT NOT NULL, -- uploading|transcoding|ready|failed
  manifest_url TEXT,
  duration_sec INT
);
CREATE TABLE video_renditions (
  video_id UUID REFERENCES videos(id),
  profile TEXT, -- 360p|720p|1080p|4k
  bitrate_kbps INT,
  storage_prefix TEXT
);`,
    architectureFlow: ['Creator Browser', 'Direct Pre-Signed Upload → S3 Raw', 'DAG Transcode Queue', 'Chunked GPU/CPU Workers', 'S3 Transcoded Segments', 'Global Edge CDN', 'Viewer Player (ABR)'],
    readPath: ['Player fetches `manifest.m3u8` → requests 4-second `.ts/.m4s` segments from nearest CDN PoP, switching quality per measured bandwidth.'],
    writePath: ['Client uploads chunks directly to S3 → completion event triggers DAG splitting video into parallel GOP chunks → workers transcode & stitch manifest.'],
    cachingStrategy: 'Edge CDN caches popular segments indefinitely (immutable content-hashed paths); origin shields absorb regional cache misses.',
    replicationAndSharding: 'Separate Metadata DB (sharded by `video_id`), Cold Raw S3 lifecycle tiering, and Warm/Hot CDN POPs.',
    failureRecovery: [
      { failure: 'Single transcode chunk fails', mitigation: 'Retry only that 10-second chunk task, never the entire 2-hour movie.' },
      { failure: 'Long movie blocks short uploads', mitigation: 'Separate priority queues by duration/tier.' },
    ],
    securityConsiderations: ['Signed expiring CDN URLs/cookies prevent hotlinking.', 'Optional Widevine/FairPlay DRM for paid titles.'],
    observabilitySignals: ['Rebuffer ratio (%)', 'Video startup time (TTFF)', 'Transcode p95 SLA', 'CDN cache offload ratio (>95% target)'],
    tradeoffs: [
      { decision: 'Upload path', chosen: 'Direct pre-signed to Object Storage', rejected: 'Proxy bytes through API pods', why: 'Saves GB/s of API memory & ingress bandwidth.' },
    ],
    followUpQuestions: ['How would you design instant "like/view count" updates without row-lock contention on viral videos?'],
  },
  {
    id: 'deep-uber',
    catalogNumber: 10,
    title: 'Uber Ride-Hailing & Geospatial Matching',
    domain: 'Geospatial & Real-Time Systems',
    difficulty: 'advanced',
    sourceNote: 'Reference engineering design reflecting widely published H3/geohash dispatch patterns.',
    summary: 'Ingest millions of moving GPS pings per second and match riders to nearby drivers atomically with zero double-booking.',
    functionalRequirements: [
      'Ingest driver location pings every 3–5 seconds.',
      'Query available drivers within a radius + compute ETA.',
      'Dispatch ride offers exclusively to one driver at a time with timeout fallback.',
    ],
    nonFunctionalRequirements: [
      'High write rate for ephemeral GPS updates.',
      'Strong atomicity when assigning a driver to a trip.',
    ],
    capacityMath: [
      { label: 'Location pings/sec', formula: '2M active drivers ÷ 4 sec interval', result: '~500,000 GPS updates/sec' },
      { label: 'Active ephemeral RAM', formula: '2M drivers × ~256 bytes', result: '~512 MB RAM (fits easily in sharded memory!)' },
    ],
    apiDesign: [
      { method: 'WS/POST', path: '/v1/drivers/location', purpose: 'Report `{ lat, lng, heading, status }` into geo-index.' },
      { method: 'POST', path: '/v1/rides/request', purpose: 'Create trip intent, fetch nearby H3 cells, dispatch offer.' },
      { method: 'POST', path: '/v1/rides/{id}/accept', purpose: 'Atomic conditional transition `OFFERED → ACCEPTED`.' },
    ],
    dataModel: `-- Ephemeral hot geo-index (Redis GEO / sharded in-memory H3 map):
--   h3_cell_res8 -> Set<driver_id>  (TTL 15s auto-drops offline drivers)
-- Durable Postgres trip ledger:
CREATE TABLE trips (
  id UUID PRIMARY KEY,
  rider_id BIGINT,
  driver_id BIGINT,
  status TEXT, -- requested|offered|accepted|in_progress|completed
  version INT NOT NULL DEFAULT 1
);`,
    architectureFlow: ['Driver App (4s GPS)', 'Ingestion Gateway', 'In-Memory H3 Geo Shards', 'Dispatch & Matching Service', 'Trip Ledger (Postgres)', 'Notification Push'],
    readPath: ['Matcher computes rider’s H3 cell + surrounding k-ring cells (neighboring hexagons) → filters available drivers → ranks by real road-graph ETA (not straight line!).'],
    writePath: ['Driver ping overwrites ephemeral cell entry with 15s TTL (never hammered into Postgres!). Durable trip state changes run atomically on Postgres.'],
    cachingStrategy: 'Keep active driver positions strictly in regional RAM with auto-expiring TTLs; persist sampled trip breadcrumbs asynchronously to analytics store.',
    replicationAndSharding: 'Shard geographically by city/region/H3 prefix so Manhattan traffic never slows Tokyo dispatch.',
    failureRecovery: [
      { failure: 'Two riders accept/match same driver simultaneously', mitigation: 'Atomic DB conditional update (`WHERE driver_status = AVAILABLE`) + Redis lease lock.' },
      { failure: 'Driver phone loses signal', mitigation: '15s TTL automatically removes driver from dispatch pool.' },
    ],
    securityConsiderations: ['Mask exact home addresses after ride completes.', 'Validate GPS spoof/velocity anomalies for fraud defense.'],
    observabilitySignals: ['Match time p95', 'GPS staleness lag', 'Driver offer acceptance rate', 'Double-assignment error count (target 0)'],
    tradeoffs: [
      { decision: 'Spatial index', chosen: 'H3 hexagons (uniform neighbors)', rejected: 'Naive SQL lat/lng BETWEEN scans', why: 'SQL range scans thrash CPU at 500K writes/s; hexagons avoid corner distortion of geohash rectangles.' },
    ],
    followUpQuestions: ['Why is straight-line Haversine distance misleading compared to road-network ETA across rivers or one-way streets?'],
  },
  {
    id: 'deep-ecommerce',
    catalogNumber: 12,
    title: 'E-Commerce Checkout & Ticket Booking',
    domain: 'Commerce & Transactional Consistency',
    difficulty: 'advanced',
    sourceNote: 'Reference engineering design.',
    presetId: 'ecommerce-checkout',
    summary: 'Guarantee zero overselling and idempotent payment commits during 10× flash-sale bursts while keeping catalog search fast.',
    functionalRequirements: [
      'Faceted full-text catalog search & product browsing.',
      'Temporary seat/inventory hold during checkout (e.g., 10-minute TTL).',
      'Idempotent payment authorization + reliable fulfillment events.',
    ],
    nonFunctionalRequirements: [
      'Zero double-selling of limited SKUs or event seats.',
      'Strong ACID ledger for orders/payments; eventual consistency OK for search index.',
    ],
    capacityMath: [
      { label: 'Normal vs flash peak', formula: '5K avg RPS → 50K RPS flash drop', result: '10× burst spike!' },
      { label: 'Catalog storage', formula: '50M SKUs × 4 KB metadata', result: '~200 GB (Elasticsearch/OpenSearch)' },
    ],
    apiDesign: [
      { method: 'POST', path: '/v1/holds', purpose: 'Reserve SKU/seat for 10 min atomically.' },
      { method: 'POST', path: '/v1/orders', purpose: 'Requires `Idempotency-Key`; commits order + outbox event.' },
    ],
    dataModel: `UPDATE inventory
SET available = available - $qty, reserved = reserved + $qty
WHERE sku_id = $id AND available >= $qty;
-- Order + outbox_events row inserted in SAME database transaction!`,
    architectureFlow: ['Client', 'Edge Cache / Queue Waiting Room', 'Catalog Service → OpenSearch', 'Checkout Service', 'Postgres ACID Orders + Outbox', 'Payment Gateway (PSP)', 'Kafka → Fulfillment / Email'],
    readPath: ['Browsing reads hit CDN/Redis + OpenSearch index, completely isolated from checkout database connections.'],
    writePath: ['Hold reserves row atomically → PSP charges with idempotency key → Postgres commits Order + Outbox row in one transaction → Debezium/poller publishes Kafka event.'],
    cachingStrategy: 'Cache product descriptions aggressively; NEVER rely solely on Redis cache to authorize final inventory stock.',
    replicationAndSharding: 'Shard hot flash-sale orders carefully; use virtual waiting rooms to throttle 100K simultaneous clicks into manageable checkout RPS.',
    failureRecovery: [
      { failure: 'DB commits order, Kafka publish fails', mitigation: 'Transactional Outbox guarantees event eventually publishes without dual-write drift.' },
      { failure: 'User closes tab during 10-min hold', mitigation: 'Scheduled sweeper releases expired holds back to `available`.' },
    ],
    securityConsiderations: ['Never store raw card PANs (tokenize via PCI-DSS PSP).', 'Always recompute totals server-side from authoritative catalog prices.'],
    observabilitySignals: ['Checkout conversion & p99 latency', 'Oversell invariant monitor (must = 0)', 'Outbox publish lag', 'PSP timeout/declines'],
    tradeoffs: [
      { decision: 'Search vs Ledger', chosen: 'Dedicated OpenSearch + Postgres ACID', rejected: 'Single DB for everything', why: 'Complex full-text facets starve critical checkout locks.' },
    ],
    followUpQuestions: ['How would you handle 200,000 fans clicking "Buy" for 5,000 concert seats at the exact same second?'],
  },
  {
    id: 'deep-ai-rag',
    catalogNumber: 16,
    title: 'AI Chat, RAG & LLM Inference Platform',
    domain: 'AI Infrastructure',
    difficulty: 'advanced',
    sourceNote: 'Reference engineering design incorporating documented vLLM/PagedAttention and hybrid-RAG practices.',
    summary: 'Serve streaming multi-tenant LLM chat with hybrid document retrieval, KV-cache efficiency, guardrails, and token budgets.',
    functionalRequirements: [
      'Ingest PDFs/docs asynchronously into searchable hybrid chunks.',
      'Retrieve grounded context and stream cited answers token-by-token (SSE).',
      'Enforce per-tenant token/cost budgets and prompt-injection defenses.',
    ],
    nonFunctionalRequirements: [
      'TTFT < 800 ms; steady streaming TPOT < 40 ms/token.',
      'Strict tenant ACL filtering BEFORE retrieved chunks enter the prompt.',
    ],
    capacityMath: [
      { label: 'Concurrent GPU memory', formula: '24 GB weights + 2.5 GB KV × 20 users', result: '~74 GB / 80 GB HBM GPU' },
      { label: '10M doc chunks (1536d FP32)', formula: '10M × 1536 × 4 bytes', result: '~61 GB raw vectors (~15 GB w/ SQ8/PQ)' },
    ],
    apiDesign: [
      { method: 'POST', path: '/v1/documents/ingest', purpose: 'Queue chunking, metadata extraction & embedding job.' },
      { method: 'POST', path: '/v1/chat/completions', purpose: 'SSE stream returning grounded tokens + source citation IDs.' },
    ],
    dataModel: `CREATE TABLE doc_chunks (
  id UUID PRIMARY KEY,
  tenant_id TEXT NOT NULL,   -- MANDATORY pre-filter ACL!
  doc_id UUID NOT NULL,
  content TEXT NOT NULL,
  embedding VECTOR(1536),
  tsv TSVECTOR               -- BM25/keyword hybrid leg
);`,
    architectureFlow: ['User', 'AI Gateway (Auth + Token Budget)', 'Semantic/Prefix Cache', 'Hybrid Retrieval (Vector + BM25 + ACL)', 'Reranker', 'vLLM GPU Fleet (Continuous Batching)', 'SSE Stream + Eval Telemetry'],
    readPath: [
      'Gateway checks tenant token quota and optional semantic cache.',
      'Hybrid search retrieves top-K chunks filtered strictly by `tenant_id` → reranks top 5.',
      'Prefix-aware router sends request to warm GPU worker → streams tokens via SSE.',
    ],
    writePath: ['Async ingestion workers parse PDFs → split overlapping chunks → compute embeddings → upsert Postgres/pgvector or dedicated vector DB.'],
    cachingStrategy: 'Cache shared system-prompt KV prefixes on GPU (`PagedAttention`) + Redis exact/semantic cache for repeated FAQs.',
    replicationAndSharding: 'Route tenants with sticky prefix affinity to warm GPU replicas; autoscale GPU fleet on queue depth / TTFT (not CPU %).',
    failureRecovery: [
      { failure: 'Primary LLM cluster saturated or down', mitigation: 'Graceful fallback to smaller fast model or rate-limited queue with clear Retry-After.' },
      { failure: 'Cross-tenant chunk leakage risk', mitigation: 'Enforce mandatory `tenant_id` pre-filter inside DB query (never post-filter in app code!).' },
    ],
    securityConsiderations: ['Treat retrieved docs as untrusted data (defend against indirect prompt injection).', 'Zero secret/PII leakage into external LLM logs.'],
    observabilitySignals: ['TTFT p95 & TPOT p95', 'KV-cache GPU utilization (%)', 'Cost per 1K tokens per tenant', 'Retrieval recall / citation accuracy evals'],
    tradeoffs: [
      { decision: 'Retrieval strategy', chosen: 'Hybrid Vector + BM25 + Reranker', rejected: 'Pure vector similarity', why: 'Exact error codes, IDs, and acronyms fail in dense embeddings alone.' },
    ],
    followUpQuestions: ['Why does KV-cache HBM capacity cap concurrency long before GPU compute FLOPs hit 100%?'],
  },
];

export function getDeepCaseByCatalogNumber(num: number): DeepCaseStudy | undefined {
  return DEEP_CASE_STUDIES.find((c) => c.catalogNumber === num);
}
