import type { SdGlossaryEntry } from './types';

export const SD_GLOSSARY: SdGlossaryEntry[] = [
  {
    "term": "HLD",
    "shortDef": "High-Level Design",
    "detail": "Maps major system components, stores, boundaries, APIs, and traffic flows before coding.",
    "example": "Drawing edge, feed service, cache, queue, and DB tiers.",
    "related": [],
    "misconception": "Mixing class-level getters into an HLD overview.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "LLD",
    "shortDef": "Low-Level Design",
    "detail": "Specifies classes, interfaces, methods, state machines, locks, and error handling inside one component.",
    "example": "Designing Spot, Ticket, and FeeStrategy for a parking lot.",
    "related": [],
    "misconception": "Treating LLD as blindly listing GoF pattern names.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Functional Requirement",
    "shortDef": "What a system must do",
    "detail": "Observable user or business capability exposed by the software.",
    "example": "Users can shorten a URL and redirect within the app.",
    "related": [],
    "misconception": "Putting latency numbers inside functional requirements.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Non-Functional Requirement",
    "shortDef": "How well a system operates",
    "detail": "Measurable quality targets like latency, uptime, durability, consistency, and privacy.",
    "example": "p95 redirect latency under 50 ms at 10k RPS.",
    "related": [],
    "misconception": "Writing vague adjectives like \"fast\" without numbers.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Constraint",
    "shortDef": "Fixed external boundary",
    "detail": "Budget, regulatory, timeline, or legacy interface limits outside team choice.",
    "example": "EU customer PII must remain in EEA regions.",
    "related": [],
    "misconception": "Ignoring hard compliance limits during HLD sketches.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "QPS",
    "shortDef": "Queries Per Second",
    "detail": "Database or cache queries arriving every second.",
    "example": "8,000 SQL SELECTs/sec on read replicas.",
    "related": [],
    "misconception": "Assuming 1 HTTP request always creates 1 DB query.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "RPS",
    "shortDef": "Requests Per Second",
    "detail": "Incoming HTTP/RPC requests arriving per second at the edge.",
    "example": "3,500 peak RPS after 3x daily multiplier.",
    "related": [],
    "misconception": "Provisioning servers strictly on 24h average RPS.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Throughput",
    "shortDef": "Completed work per second",
    "detail": "Maximum sustainable rate of requests, bytes, or jobs finished per unit time.",
    "example": "12,000 events/sec flushed by stream workers.",
    "related": [],
    "misconception": "Confusing throughput capacity with single-request latency.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Latency",
    "shortDef": "Single-request duration",
    "detail": "Elapsed time from client sending a request until receiving the response.",
    "example": "API responds in 42 ms median.",
    "related": [],
    "misconception": "Reporting only average latency and hiding slow spikes.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Tail Latency",
    "shortDef": "High-percentile latency",
    "detail": "Slowest 1% (p99) or 0.1% (p999) responses that dominate fan-out pages.",
    "example": "p99 jumps to 1.8 s during garbage collection pauses.",
    "related": [],
    "misconception": "Ignoring tail latency when issuing 30 parallel backend calls.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Availability",
    "shortDef": "Fraction of uptime",
    "detail": "Percentage of time or eligible requests succeeding within SLO targets.",
    "example": "99.9% allows ~43.2 min downtime per 30 days.",
    "related": [],
    "misconception": "Promising 100% uptime in production.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Reliability",
    "shortDef": "Correctness over time",
    "detail": "Probability a system delivers accurate expected behavior without silent corruption.",
    "example": "A service returning HTTP 200 with stale balances is available but unreliable.",
    "related": [],
    "misconception": "Equating HTTP 200 rate directly with user trust.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Durability",
    "shortDef": "Data survival guarantee",
    "detail": "Likelihood committed data survives hardware loss without silent bit-rot or drop.",
    "example": "Object storage replicating across 3 AZs for high durability.",
    "related": [],
    "misconception": "Assuming high availability implies zero data loss.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Scalability",
    "shortDef": "Growth handling ability",
    "detail": "Capacity to absorb rising traffic/data by adding resources smoothly.",
    "example": "Adding stateless pods behind a load balancer.",
    "related": [],
    "misconception": "Assuming vertical scaling alone handles 100x growth.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Elasticity",
    "shortDef": "Dynamic scale adjustment",
    "detail": "Ability to scale compute out on spikes and back in during idle hours.",
    "example": "Autoscaling workers overnight during batch peaks.",
    "related": [],
    "misconception": "Forgetting cold-boot lag during sudden flash surges.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Consistency",
    "shortDef": "Agreement across replicas",
    "detail": "Rules defining what value reads observe after concurrent or recent writes.",
    "example": "Strong reads for bank balances vs eventual feeds.",
    "related": [],
    "misconception": "Claiming strong consistency with async replicas.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Linearizability",
    "shortDef": "Single-copy illusion",
    "detail": "Strictest consistency where operations appear instantaneous in real-time order.",
    "example": "Consensus leader serving strictly up-to-date locks.",
    "related": [],
    "misconception": "Demanding linearizability on read-only analytics.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Sequential Consistency",
    "shortDef": "Shared logical order",
    "detail": "All nodes observe operations in one global order without strict wall-clock bounds.",
    "example": "Ordered log replay across consumers.",
    "related": [],
    "misconception": "Confusing sequential order with real-time linearizability.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Causal Consistency",
    "shortDef": "Cause-before-effect order",
    "detail": "Preserves order of causally linked writes while permitting concurrent divergence.",
    "example": "Chat reply never appears before the parent question.",
    "related": [],
    "misconception": "Assuming vector clocks solve every conflict automatically.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Eventual Consistency",
    "shortDef": "Converging replicas",
    "detail": "Given no new writes, replicas eventually converge to the same state.",
    "example": "DNS propagation or social like counts.",
    "related": [],
    "misconception": "Using eventual consistency for double-spend checks.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Read-Your-Writes",
    "shortDef": "Session self-consistency",
    "detail": "A user immediately sees updates they just submitted themselves.",
    "example": "Routing a writer to primary for 5 seconds post-edit.",
    "related": [],
    "misconception": "Sending a newly saved profile edit straight to a lagging replica.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Monotonic Reads",
    "shortDef": "Never go backward",
    "detail": "Once a user sees state v2, subsequent reads never regress to v1.",
    "example": "Pinning a session to one replica.",
    "related": [],
    "misconception": "Load balancing a reader randomly across unevenly lagged followers.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Replication",
    "shortDef": "Copying data across nodes",
    "detail": "Storing identical copies on multiple servers for redundancy or read scale.",
    "example": "Postgres primary streaming WAL to two standbys.",
    "related": [],
    "misconception": "Forgetting replication multiplies write IOPS and storage.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Synchronous Replication",
    "shortDef": "Wait for follower ack",
    "detail": "Primary commits only after replica(s) confirm durability.",
    "example": "Zero RPO failover between AZs.",
    "related": [],
    "misconception": "Ignoring added cross-AZ write RTT latency.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Asynchronous Replication",
    "shortDef": "Fire-and-forget stream",
    "detail": "Primary commits locally and ships updates afterward.",
    "example": "Fast writes with tiny replication lag.",
    "related": [],
    "misconception": "Assuming zero lost transactions on sudden primary crash.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Sharding",
    "shortDef": "Horizontal DB split",
    "detail": "Partitioning rows across independent database servers to scale writes.",
    "example": "Hashing user_id across 8 Postgres clusters.",
    "related": [],
    "misconception": "Sharding before indexing and caching bottlenecks are fixed.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Partitioning",
    "shortDef": "Logical data division",
    "detail": "Splitting a table or stream into smaller slices inside or across nodes.",
    "example": "Partitioning orders by month for fast archival.",
    "related": [],
    "misconception": "Using skewed partition keys creating hot spots.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Vertical Scaling",
    "shortDef": "Scale up single box",
    "detail": "Adding CPU, RAM, or faster NVMe SSD to one machine.",
    "example": "Upgrading Postgres from 16 to 64 cores.",
    "related": [],
    "misconception": "Treating vertical scaling as shameful early on.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Horizontal Scaling",
    "shortDef": "Scale out many boxes",
    "detail": "Distributing load across many commodity instances.",
    "example": "Running 20 stateless API containers.",
    "related": [],
    "misconception": "Trying to scale stateful monolith locks horizontally without partitioning.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Caching",
    "shortDef": "Fast temporary store",
    "detail": "Keeping hot computed results or rows in RAM/edge near callers.",
    "example": "Redis storing viral link mappings.",
    "related": [],
    "misconception": "Caching write-only data that is rarely read twice.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Cache-Aside",
    "shortDef": "Lazy app-managed cache",
    "detail": "App checks cache, falls back to DB on miss, then populates cache.",
    "example": "Standard product profile read path.",
    "related": [],
    "misconception": "Skipping invalidation when the underlying record changes.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Read-Through",
    "shortDef": "Cache loads on miss",
    "detail": "Cache layer itself fetches missing keys from DB transparently.",
    "example": "Managed caching proxy sitting in front of DB.",
    "related": [],
    "misconception": "Assuming cache outages magically bypass the proxy.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Write-Through",
    "shortDef": "Sync cache + DB write",
    "detail": "Writes update cache and backing store together before ack.",
    "example": "Strict freshness with slower write latency.",
    "related": [],
    "misconception": "Populating cache with cold keys nobody ever reads.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Write-Behind",
    "shortDef": "Async cache flush",
    "detail": "Writes hit cache immediately and flush asynchronously to DB.",
    "example": "High-frequency counter buffering.",
    "related": [],
    "misconception": "Using write-behind for irreplaceable money transactions.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Refresh-Ahead",
    "shortDef": "Proactive hot reload",
    "detail": "Refreshes hot keys slightly before TTL expires to prevent misses.",
    "example": "Home-page catalog config refreshed automatically.",
    "related": [],
    "misconception": "Enabling refresh-ahead on sparse unpredictable keys.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Cache Invalidation",
    "shortDef": "Removing stale entries",
    "detail": "Deleting or updating cached values after source mutations.",
    "example": "BUST key on product price edit.",
    "related": [],
    "misconception": "Relying solely on huge TTLs for mutable stock counts.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "TTL",
    "shortDef": "Time To Live",
    "detail": "Automatic expiry duration attached to cached or ephemeral keys.",
    "example": "Redis session expires after 24h.",
    "related": [],
    "misconception": "Giving bulk-loaded keys identical TTLs causing stampedes.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "LRU",
    "shortDef": "Least Recently Used",
    "detail": "Eviction policy dropping entries untouched for the longest time.",
    "example": "Redis allkeys-lru cache tier.",
    "related": [],
    "misconception": "Assuming LRU beats LFU on bursty scan workloads.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "LFU",
    "shortDef": "Least Frequently Used",
    "detail": "Eviction policy dropping entries accessed fewest times overall.",
    "example": "Hot trending hashtag caches.",
    "related": [],
    "misconception": "Forgetting decay prevents old viral keys sticking forever.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Cache Stampede",
    "shortDef": "Thundering herd miss",
    "detail": "Many concurrent callers miss an expiring hot key and slam the DB together.",
    "example": "Viral homepage key expiring at :00.",
    "related": [],
    "misconception": "Omitting request coalescing or TTL jitter.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Hot Key",
    "shortDef": "Skewed single key",
    "detail": "One viral item attracts disproportionate load on one cache shard.",
    "example": "Celebrity profile read 200k times/sec.",
    "related": [],
    "misconception": "Adding random shards without replicating the hot key locally.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Cache Penetration",
    "shortDef": "Repeated miss lookups",
    "detail": "Queries for nonexistent IDs bypass cache straight to DB every time.",
    "example": "Bot scanning random fake user IDs.",
    "related": [],
    "misconception": "Forgetting negative caching or Bloom filters.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Cache Avalanche",
    "shortDef": "Mass synchronized expiry",
    "detail": "Large fraction of cache keys expire or crash simultaneously.",
    "example": "Cache cluster restart during peak hour.",
    "related": [],
    "misconception": "Skipping jittered TTLs and origin rate caps.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Cache Warming",
    "shortDef": "Preloading hot data",
    "detail": "Priming cache before launching traffic to a fresh cluster.",
    "example": "Warming top 10k SKUs before flash sale.",
    "related": [],
    "misconception": "Flipping 100% traffic onto a cold empty cache.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "CDN",
    "shortDef": "Content Delivery Network",
    "detail": "Geographically distributed edge PoPs caching static/media payloads.",
    "example": "Serving HLS video segments near viewers.",
    "related": [],
    "misconception": "Bypassing CDN for public immutable images.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Origin Shield",
    "shortDef": "Centralized cache layer",
    "detail": "Intermediate PoP shielding origin servers from multi-PoP cache misses.",
    "example": "100 edges funneling misses through 1 shield.",
    "related": [],
    "misconception": "Letting every edge PoP pull origin independently.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Load Balancer",
    "shortDef": "Traffic distributor",
    "detail": "Forwards incoming connections across healthy backend replicas.",
    "example": "L7 ALB routing /api to healthy pods.",
    "related": [],
    "misconception": "Skipping active readiness health checks.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "L4 Load Balancing",
    "shortDef": "Transport-layer routing",
    "detail": "Routes TCP/UDP packets without inspecting HTTP headers or paths.",
    "example": "Ultra-fast NLB handling millions of sockets.",
    "related": [],
    "misconception": "Trying to route by URL path strictly at Layer 4.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "L7 Load Balancing",
    "shortDef": "Application-layer routing",
    "detail": "Inspects HTTP methods, paths, cookies, and headers for smart routing.",
    "example": "Sending /search to search pool and /pay to checkout.",
    "related": [],
    "misconception": "Assuming L7 adds zero CPU or TLS overhead.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Reverse Proxy",
    "shortDef": "Edge intermediary",
    "detail": "Terminates client TLS, routes to internal servers, caches, and compresses.",
    "example": "Nginx or Envoy fronting app containers.",
    "related": [],
    "misconception": "Exposing raw internal database ports to the internet.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Forward Proxy",
    "shortDef": "Client egress intermediary",
    "detail": "Routes outbound client traffic for filtering, caching, or NAT.",
    "example": "Corporate egress gateway controlling outbound calls.",
    "related": [],
    "misconception": "Confusing forward proxy with ingress reverse proxy.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "API Gateway",
    "shortDef": "Managed API edge",
    "detail": "Centralizes auth, throttling, routing, schemas, and request telemetry.",
    "example": "Kong/Envoy fronting domain microservices.",
    "related": [],
    "misconception": "Stuffing complex SQL joins and business rules inside the gateway.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Consistent Hashing",
    "shortDef": "Minimal-remap hash ring",
    "detail": "Maps nodes and keys onto a ring so node changes only move K/N keys.",
    "example": "Redis Cluster / distributed cache sharding.",
    "related": [],
    "misconception": "Using modulo hash(k) % N during frequent scaling.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Virtual Nodes",
    "shortDef": "Ring weight replicas",
    "detail": "Places multiple virtual positions per physical node to smooth key skew.",
    "example": "150 vnodes per shard node.",
    "related": [],
    "misconception": "Using 1 position per node and suffering 3x skew.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Sticky Sessions",
    "shortDef": "Client-to-pod affinity",
    "detail": "Pins a user session to one specific app instance.",
    "example": "Legacy stateful PHP sessions.",
    "related": [],
    "misconception": "Relying on sticky sessions instead of externalized Redis state.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Health Check",
    "shortDef": "Liveness/readiness probe",
    "detail": "Periodic check confirming whether an instance can accept traffic.",
    "example": "HTTP /ready verifying DB pool health.",
    "related": [],
    "misconception": "Pointing Kubernetes liveness probes at external flaky APIs.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Connection Pooling",
    "shortDef": "Reused socket cache",
    "detail": "Maintains warm reusable DB/HTTP connections avoiding handshake overhead.",
    "example": "PgBouncer multiplexing 5,000 clients onto 100 DB conns.",
    "related": [],
    "misconception": "Opening a fresh TLS+TCP connection per SQL query.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Rate Limiting",
    "shortDef": "Traffic throttling cap",
    "detail": "Rejects excess requests per user, IP, or tenant with HTTP 429.",
    "example": "Token bucket protecting login endpoints.",
    "related": [],
    "misconception": "Keying solely on spoofable client headers.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Token Bucket",
    "shortDef": "Burst-friendly limiter",
    "detail": "Refills tokens steadily up to a cap; each request consumes one token.",
    "example": "Allowing brief 20-req bursts at 5 req/s avg.",
    "related": [],
    "misconception": "Updating Redis get+set non-atomically.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Leaky Bucket",
    "shortDef": "Steady-rate smoother",
    "detail": "Queues bursts and drains requests out at a constant pace.",
    "example": "Smoothing outgoing partner webhook calls.",
    "related": [],
    "misconception": "Using leaky bucket where low-latency bursts should pass.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Fixed Window",
    "shortDef": "Simple interval counter",
    "detail": "Counts requests in aligned clock buckets (e.g., 12:00-12:01).",
    "example": "100 req/min basic quota.",
    "related": [],
    "misconception": "Ignoring 2x boundary spikes at 12:00:59 and 12:01:01.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Sliding Window",
    "shortDef": "Smooth rolling counter",
    "detail": "Interpolates current and previous windows to curb edge bursts.",
    "example": "Fair multi-tenant API throttling.",
    "related": [],
    "misconception": "Assuming huge memory logs are always required.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Admission Control",
    "shortDef": "Overload gatekeeper",
    "detail": "Rejects excess work early when latency/queue exceeds capacity.",
    "example": "Dropping low-priority requests at 85% CPU.",
    "related": [],
    "misconception": "Accepting infinite requests until OOM kills every pod.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Backpressure",
    "shortDef": "Slow-down signal",
    "detail": "Propagates consumer saturation upstream so producers pause or shed.",
    "example": "Bounded Kafka consumer fetch buffer.",
    "related": [],
    "misconception": "Using unbounded in-memory queues until crash.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Load Shedding",
    "shortDef": "Drop non-critical load",
    "detail": "Intentionally refuses low-value traffic to keep core paths alive.",
    "example": "Disabling recommendations during flash sale.",
    "related": [],
    "misconception": "Crashing checkout to serve optional widgets.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Message Broker",
    "shortDef": "Async queue router",
    "detail": "Stores and delivers messages decoupling producers from consumers.",
    "example": "RabbitMQ dispatching background invoice jobs.",
    "related": [],
    "misconception": "Treating a broker as a permanent relational database.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Event Stream",
    "shortDef": "Durable partitioned log",
    "detail": "Append-only replayable stream enabling multiple independent consumer groups.",
    "example": "Kafka topic powering billing, search, and analytics.",
    "related": [],
    "misconception": "Deleting messages immediately after one consumer reads them.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Pub/Sub",
    "shortDef": "Broadcast messaging",
    "detail": "Publishers emit topics without knowing subscriber identities.",
    "example": "OrderPlaced fan-out to email, analytics, and shipping.",
    "related": [],
    "misconception": "Assuming synchronous responses over pub/sub.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Consumer Group",
    "shortDef": "Scaled reader team",
    "detail": "Group of workers sharing topic partitions for parallel consumption.",
    "example": "8 workers consuming 8 Kafka partitions.",
    "related": [],
    "misconception": "Running 16 consumers on 4 partitions expecting 16x speed.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Dead-Letter Queue",
    "shortDef": "Poison-message parking",
    "detail": "Quarantine queue capturing messages exceeding max delivery retries.",
    "example": "Manual inspection/replay of malformed webhooks.",
    "related": [],
    "misconception": "Dropping failed messages silently without alerting.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Idempotency",
    "shortDef": "Safe repeat execution",
    "detail": "Running the exact same request multiple times yields the same state.",
    "example": "POST /payments with client Idempotency-Key.",
    "related": [],
    "misconception": "Assuming HTTP POST is naturally retry-safe.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Idempotency Key",
    "shortDef": "Client intent token",
    "detail": "Unique caller-generated ID deduplicating retried mutating calls.",
    "example": "UUID sent in header on checkout click.",
    "related": [],
    "misconception": "Generating the key server-side on every retry.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "At-Most-Once",
    "shortDef": "Zero retry delivery",
    "detail": "Message sent once; may be lost but never duplicated.",
    "example": "Best-effort live UI typing indicator.",
    "related": [],
    "misconception": "Using at-most-once for financial transfers.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "At-Least-Once",
    "shortDef": "Retry until ack",
    "detail": "Never drops messages but may deliver duplicates on crash/timeout.",
    "example": "SQS/Kafka default consumer flow.",
    "related": [],
    "misconception": "Writing non-idempotent handlers behind at-least-once queues.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Exactly-Once Semantics",
    "shortDef": "Effective single effect",
    "detail": "Achieved practically via atomic txn + idempotent deduplication.",
    "example": "Kafka transactional read-process-write.",
    "related": [],
    "misconception": "Thinking network packets never duplicate over TCP.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Outbox Pattern",
    "shortDef": "Atomic event publish",
    "detail": "Writes domain row and pending event row in one local SQL transaction.",
    "example": "Order commit + OrderCreated outbox row.",
    "related": [],
    "misconception": "Calling Kafka publish outside the DB txn and hoping neither fails.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "CDC",
    "shortDef": "Change Data Capture",
    "detail": "Streams committed DB WAL mutations asynchronously to downstream systems.",
    "example": "Debezium feeding Postgres updates into search.",
    "related": [],
    "misconception": "Running heavy SELECT * polling loops every second.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Saga Pattern",
    "shortDef": "Compensating workflow",
    "detail": "Multi-step distributed transaction undone via compensating actions on failure.",
    "example": "Reserve stock -> charge fails -> release stock.",
    "related": [],
    "misconception": "Expecting compensation to un-send already dispatched emails.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Two-Phase Commit",
    "shortDef": "Blocking atomic commit",
    "detail": "Coordinator prepares all shards then commits or aborts globally.",
    "example": "Distributed XA transaction across two DBs.",
    "related": [],
    "misconception": "Ignoring coordinator-crash lock blocking across WANs.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Quorum",
    "shortDef": "Minimum overlap vote",
    "detail": "Subsets satisfying R + W > N guarantee overlapping read/write nodes.",
    "example": "N=3, R=2, W=2.",
    "related": [],
    "misconception": "Setting W=1, R=1 while claiming strong consistency.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Consensus",
    "shortDef": "Cluster agreement",
    "detail": "Fault-tolerant protocol ensuring replicas agree on one log order.",
    "example": "Raft / Paxos electing cluster leaders.",
    "related": [],
    "misconception": "Using consensus on high-volume stateless API reads.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Leader Election",
    "shortDef": "Single coordinator pick",
    "detail": "Cluster agrees on one authoritative leader per monotonic term.",
    "example": "Raft leader accepting writes.",
    "related": [],
    "misconception": "Skipping term/epoch checks allowing stale leaders to write.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Split Brain",
    "shortDef": "Dual active leaders",
    "detail": "Network partition leaves two nodes both believing they are leader.",
    "example": "Two primary DBs accepting conflicting writes.",
    "related": [],
    "misconception": "Omitting quorum or STONITH fencing.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Fencing Token",
    "shortDef": "Monotonic write epoch",
    "detail": "Increasing ID checked by storage to reject stale leader writes.",
    "example": "Storage rejects token 41 after seeing token 42.",
    "related": [],
    "misconception": "Relying on wall-clock lock expiry alone.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "CAP Theorem",
    "shortDef": "Partition trade-off",
    "detail": "During a network partition, a store chooses Consistency or Availability.",
    "example": "CP banking ledger vs AP DNS/cart.",
    "related": [],
    "misconception": "Claiming a distributed store achieves CA during real partitions.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "PACELC",
    "shortDef": "Latency vs consistency",
    "detail": "Extends CAP: even with no partition, choose Latency or Consistency.",
    "example": "Dynamo tuning low latency vs strong reads.",
    "related": [],
    "misconception": "Thinking consistency costs nothing in healthy networks.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Partial Failure",
    "shortDef": "Degraded subset fault",
    "detail": "Some nodes fail or stall while others appear healthy.",
    "example": "One AZ drops packets to payment DB.",
    "related": [],
    "misconception": "Writing RPC calls assuming remote hosts always succeed or fail fast.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Circuit Breaker",
    "shortDef": "Fail-fast trip switch",
    "detail": "Stops calling a failing dependency temporarily so callers recover.",
    "example": "Closed -> Open -> Half-Open transition.",
    "related": [],
    "misconception": "Leaving retries pounding a visibly dead downstream service.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Bulkhead",
    "shortDef": "Failure compartment",
    "detail": "Isolates thread/connection pools so one slow feature cannot sink others.",
    "example": "Separate pools for checkout vs recommendations.",
    "related": [],
    "misconception": "Sharing one global HTTP client pool across all features.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Exponential Backoff",
    "shortDef": "Growing retry delays",
    "detail": "Doubles wait time between retries (1s, 2s, 4s) to let systems breathe.",
    "example": "Worker retrying HTTP 503 with max cap.",
    "related": [],
    "misconception": "Retrying immediately in a tight 0 ms while loop.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Jitter",
    "shortDef": "Randomized delay spread",
    "detail": "Adds randomness to backoff/TTLs preventing synchronized retry waves.",
    "example": "Full jitter on client reconnect storms.",
    "related": [],
    "misconception": "Letting 100k clients retry on the exact same millisecond.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Timeout",
    "shortDef": "Max wait deadline",
    "detail": "Caps how long a caller waits before aborting and failing/falling back.",
    "example": "250 ms RPC timeout on non-critical search.",
    "related": [],
    "misconception": "Leaving default infinite or 60 s HTTP client timeouts.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Retry Budget",
    "shortDef": "Bounded retry ratio",
    "detail": "Caps retries (e.g., max 10% extra load) preventing cascading storms.",
    "example": "Envoy/gRPC circuit retry cap.",
    "related": [],
    "misconception": "Multiplying 3x retries across 4 layered hops (81x load).",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Graceful Degradation",
    "shortDef": "Controlled feature cut",
    "detail": "Disables optional features under stress to protect core revenue paths.",
    "example": "Serving generic trending list during rec outage.",
    "related": [],
    "misconception": "Returning HTTP 500 on checkout when reviews lag.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Failover",
    "shortDef": "Backup promotion",
    "detail": "Redirects traffic to healthy standby node or region on outage.",
    "example": "Multi-AZ RDS automatic standby promotion.",
    "related": [],
    "misconception": "Never testing failover before a real outage hits.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "RPO",
    "shortDef": "Recovery Point Objective",
    "detail": "Maximum tolerable data loss measured in time (e.g., 5 minutes).",
    "example": "Async backup frequency matches RPO.",
    "related": [],
    "misconception": "Assuming RPO=0 without synchronous replication.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "RTO",
    "shortDef": "Recovery Time Objective",
    "detail": "Maximum tolerable downtime to restore service after an outage.",
    "example": "Regional restore verified in < 30 minutes.",
    "related": [],
    "misconception": "Writing RTO=5 min on paper with manual 4-hour scripts.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "SLO",
    "shortDef": "Service Level Objective",
    "detail": "Internal measurable reliability target over a rolling window.",
    "example": "99.95% requests < 200 ms over 30d.",
    "related": [],
    "misconception": "Setting external customer SLAs tighter than internal SLOs.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "SLI",
    "shortDef": "Service Level Indicator",
    "detail": "Quantitative ratio measuring real user experience (good / eligible).",
    "example": "Non-5xx fast API responses / total requests.",
    "related": [],
    "misconception": "Measuring raw CPU instead of user-facing success rate.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "SLA",
    "shortDef": "Service Level Agreement",
    "detail": "Contractual reliability promise with financial/legal remedies.",
    "example": "99.9% monthly uptime contract.",
    "related": [],
    "misconception": "Treating SLA and internal SLO as identical numbers.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Error Budget",
    "shortDef": "Allowed unreliability",
    "detail": "Remaining downtime allowed before freezing risky releases (1 - SLO).",
    "example": "99.9% gives 43.2 min/month budget.",
    "related": [],
    "misconception": "Viewing every tiny error as catastrophic failure.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Failure Domain",
    "shortDef": "Shared blast radius",
    "detail": "Set of components likely to fail together (rack, AZ, region, account).",
    "example": "Two pods in the same AZ share one power domain.",
    "related": [],
    "misconception": "Calling dual-pod same-rack deploys highly available.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Cell-Based Architecture",
    "shortDef": "Watertight tenant slices",
    "detail": "Splits a platform into independent mini-deployments capping blast radius.",
    "example": "100 cells limiting bad rollout to 1%.",
    "related": [],
    "misconception": "Sharing one primary DB across all cells.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Active-Active",
    "shortDef": "Multi-region live write",
    "detail": "Two or more regions serve live traffic simultaneously.",
    "example": "Global low-latency reads and regional writers.",
    "related": [],
    "misconception": "Ignoring conflict resolution and cross-region RTT.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Active-Passive",
    "shortDef": "Standby disaster region",
    "detail": "One primary region serves live traffic; secondary stays warm/cold.",
    "example": "Simpler strong consistency with failover RTO.",
    "related": [],
    "misconception": "Letting standby region drift untested for months.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Object Storage",
    "shortDef": "Scalable blob store",
    "detail": "Stores immutable files/objects via flat HTTP keys and metadata.",
    "example": "S3 storing video segments and backups.",
    "related": [],
    "misconception": "Trying to run relational SQL joins on object buckets.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Block Storage",
    "shortDef": "Virtual raw disk volume",
    "detail": "Low-latency attachable SSD volume used by databases and VMs.",
    "example": "EBS/gp3 backing Postgres data directory.",
    "related": [],
    "misconception": "Sharing raw block disks across uncoordinated web pods.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "File Storage",
    "shortDef": "POSIX shared tree",
    "detail": "Hierarchical directory filesystem mounted across machines.",
    "example": "EFS/NFS storing shared legacy configs.",
    "related": [],
    "misconception": "Storing millions of huge media videos on NFS.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Pre-Signed URL",
    "shortDef": "Temporary direct link",
    "detail": "Short-lived signed token letting clients upload/download directly to S3.",
    "example": "15-minute PUT URL for avatar upload.",
    "related": [],
    "misconception": "Proxying huge uploads straight through API pods.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Multipart Upload",
    "shortDef": "Chunked parallel upload",
    "detail": "Splits large files into resumable independent parts committed together.",
    "example": "Uploading 2 GB video reliably over Wi-Fi.",
    "related": [],
    "misconception": "Sending a 2 GB single HTTP POST request.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Content-Addressable Storage",
    "shortDef": "Hash-keyed blobs",
    "detail": "Identifies immutable chunks by SHA-256 hash enabling natural dedup.",
    "example": "Git objects and cloud-drive chunks.",
    "related": [],
    "misconception": "Using mutable filenames as cache keys.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Inverted Index",
    "shortDef": "Term-to-doc lookup",
    "detail": "Maps normalized words to sorted posting lists of containing documents.",
    "example": "Elasticsearch/OpenSearch full-text index.",
    "related": [],
    "misconception": "Scanning raw text columns with SQL LIKE %q%.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Posting List",
    "shortDef": "Doc IDs per term",
    "detail": "Compressed sorted list of documents holding a specific token.",
    "example": "Fast AND/OR intersection with skip lists.",
    "related": [],
    "misconception": "Storing uncompressed raw text strings inside posting lists.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "BM25",
    "shortDef": "Probabilistic lexical rank",
    "detail": "Modern TF-IDF variant accounting for term saturation and doc length.",
    "example": "Default keyword scoring in Lucene/ES.",
    "related": [],
    "misconception": "Ignoring field boosts (title vs body).",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Vector Search",
    "shortDef": "Semantic nearest neighbor",
    "detail": "Finds items closest in embedding space via cosine or dot product.",
    "example": "Finding conceptually similar docs without exact keywords.",
    "related": [],
    "misconception": "Expecting vectors to match exact SKU codes well.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "HNSW",
    "shortDef": "Hierarchical graph ANN",
    "detail": "Layered proximity graph delivering fast high-recall vector search.",
    "example": "pgvector/OpenSearch approximate retrieval.",
    "related": [],
    "misconception": "Ignoring RAM cost and filtered-search recall drops.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Hybrid Search",
    "shortDef": "Lexical + vector fusion",
    "detail": "Combines BM25 exact matching and dense semantic retrieval.",
    "example": "RRF merging keyword SKU hits and intent hits.",
    "related": [],
    "misconception": "Adding raw incompatible BM25 + cosine numbers naively.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "RRF",
    "shortDef": "Reciprocal Rank Fusion",
    "detail": "Merges ranked lists cleanly using 1/(k + rank) with no score scaling.",
    "example": "Blending lexical top-50 and vector top-50.",
    "related": [],
    "misconception": "Manually tuning brittle magic score multipliers first.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "RAG",
    "shortDef": "Retrieval-Augmented Gen",
    "detail": "Grounds LLM prompts with freshly retrieved authorized source chunks.",
    "example": "Internal policy Q&A with clickable citations.",
    "related": [],
    "misconception": "Enforcing document ACLs only inside prompt text.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Geohash",
    "shortDef": "Prefix spatial string",
    "detail": "Interleaves lat/lng bits into base32 strings sharing nearby prefixes.",
    "example": "Nearby driver cell lookups.",
    "related": [],
    "misconception": "Skipping 8 neighbor cells along boundary edges.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Quadtree",
    "shortDef": "Adaptive 2D spatial tree",
    "detail": "Recursively splits dense map regions into four quadrants.",
    "example": "Dense Manhattan vs sparse rural POI tiles.",
    "related": [],
    "misconception": "Rebuilding static trees every second for moving fleets.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "R-Tree",
    "shortDef": "Bounding-box spatial index",
    "detail": "Balanced tree grouping nearby polygons/points in minimum rectangles.",
    "example": "PostGIS spatial intersection queries.",
    "related": [],
    "misconception": "Using plain B-trees on separate lat and lng columns.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "H3",
    "shortDef": "Hexagonal spatial grid",
    "detail": "Uber open-source hierarchical hexagons with uniform neighbor distances.",
    "example": "Surge pricing and dispatch zones.",
    "related": [],
    "misconception": "Assuming square grid diagonals equal edge distances.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Haversine Formula",
    "shortDef": "Great-circle distance",
    "detail": "Computes surface distance between two lat/lng points on a sphere.",
    "example": "Exact radius check after coarse cell filter.",
    "related": [],
    "misconception": "Using flat Euclidean sqrt(dx^2+dy^2) near high latitudes.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Geofencing",
    "shortDef": "Virtual boundary trigger",
    "detail": "Detects when a moving coordinate enters or exits a polygon.",
    "example": "Airport pickup queue notification.",
    "related": [],
    "misconception": "Checking exact polygons on 1M coords without spatial pruning.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "CQRS",
    "shortDef": "Command/Query Split",
    "detail": "Separates write mutation models from tailored read projections.",
    "example": "Postgres write table + OpenSearch read view.",
    "related": [],
    "misconception": "Assuming CQRS forces full Event Sourcing.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Event Sourcing",
    "shortDef": "Append-only state log",
    "detail": "Stores immutable facts as source of truth; folds state from replay.",
    "example": "Double-entry accounting journal.",
    "related": [],
    "misconception": "Applying ES blindly to simple user profile CRUD.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Upcaster",
    "shortDef": "Historical event adapter",
    "detail": "Transforms old serialized event schemas to current version on replay.",
    "example": "Renaming field cleanly inside replay reader.",
    "related": [],
    "misconception": "Mutating immutable historical events in place.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Crypto-Shredding",
    "shortDef": "Key-destroy erasure",
    "detail": "Encrypts PII per subject key; deleting key satisfies GDPR erase.",
    "example": "Erasing user email inside append-only audit log.",
    "related": [],
    "misconception": "Trying to run DELETE on immutable WORM storage.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Multi-Tenancy",
    "shortDef": "Shared SaaS isolation",
    "detail": "Serves multiple distinct customer orgs safely on shared platform infra.",
    "example": "B2B workspace software with tenant_id scoping.",
    "related": [],
    "misconception": "Forgetting tenant filtering in background jobs or caches.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Silo Model",
    "shortDef": "Dedicated tenant infra",
    "detail": "Separate VPC, compute, and DB stamped per regulated enterprise tenant.",
    "example": "HIPAA banking customer isolation.",
    "related": [],
    "misconception": "Manually maintaining bespoke Silo forks.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Pool Model",
    "shortDef": "Shared tenant infra",
    "detail": "Tenants share compute and storage isolated logically via RLS/keys.",
    "example": "Self-serve SMB SaaS margin tier.",
    "related": [],
    "misconception": "Skipping per-tenant quotas and noisy-neighbor limits.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Bridge Model",
    "shortDef": "Hybrid tenant isolation",
    "detail": "Shared stateless compute paired with isolated DB schemas or instances.",
    "example": "Mid-market tenant backup isolation.",
    "related": [],
    "misconception": "Ignoring connection-pool growth across 500 schemas.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Noisy Neighbor",
    "shortDef": "Tenant resource hog",
    "detail": "One tenant burst degrades shared latency for every neighbor.",
    "example": "Giant CSV export saturating DB pool.",
    "related": [],
    "misconception": "Providing zero per-tenant concurrency or rate limits.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Data Residency",
    "shortDef": "Regional law pinning",
    "detail": "Legal requirement keeping personal data inside a home jurisdiction.",
    "example": "EU customer PII staying inside EEA.",
    "related": [],
    "misconception": "Pinning primary DB while shipping logs to US-East.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Fan-Out on Write",
    "shortDef": "Push timeline build",
    "detail": "Precomputes recipient feeds asynchronously when an author posts.",
    "example": "Ordinary users (<50k followers).",
    "related": [],
    "misconception": "Pushing viral 50M-follower posts to every inbox.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Fan-Out on Read",
    "shortDef": "Pull timeline merge",
    "detail": "Fetches and merges recent posts from followed accounts on read.",
    "example": "Celebrity mega-account merge.",
    "related": [],
    "misconception": "Running uncached pull joins for 1,000 followed accounts.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Hybrid Fan-Out",
    "shortDef": "Push normal + pull huge",
    "detail": "Combines push for ordinary authors and pull merge for celebrities.",
    "example": "Large social media timelines.",
    "related": [],
    "misconception": "Picking one extreme for both normal and mega accounts.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "WebSocket",
    "shortDef": "Full-duplex TCP channel",
    "detail": "Persistent bidirectional socket for low-latency chat/live updates.",
    "example": "Real-time 1:1 messaging.",
    "related": [],
    "misconception": "Holding stateful socket maps solely in one pod without directory.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Server-Sent Events",
    "shortDef": "One-way server stream",
    "detail": "Lightweight HTTP stream pushing server updates to browser clients.",
    "example": "Live token streaming from LLM APIs.",
    "related": [],
    "misconception": "Using WebSockets when only server->client pushes are needed.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Long Polling",
    "shortDef": "Held HTTP fallback",
    "detail": "Client keeps request open until server has data or timeout hits.",
    "example": "Legacy corporate proxy environments.",
    "related": [],
    "misconception": "Spawning tight 100 ms short-polling storms.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Heartbeat",
    "shortDef": "Periodic liveness ping",
    "detail": "Lightweight signal confirming client or worker remains alive.",
    "example": "Driver presence TTL refreshed every 10 s.",
    "related": [],
    "misconception": "Storing permanent online flags with no expiry TTL.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Adaptive Bitrate",
    "shortDef": "Dynamic video quality",
    "detail": "Player switches video chunk resolution based on live bandwidth.",
    "example": "HLS/DASH smooth streaming on mobile.",
    "related": [],
    "misconception": "Serving one giant un-segmented 4K MP4 file.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "HLS",
    "shortDef": "HTTP Live Streaming",
    "detail": "Segments video into small HTTP chunks listed inside .m3u8 playlists.",
    "example": "Browser/mobile video playback.",
    "related": [],
    "misconception": "Streaming raw bytes without CDN caching.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "MPEG-DASH",
    "shortDef": "Adaptive streaming std",
    "detail": "Vendor-neutral segmented streaming format paired with MPD manifests.",
    "example": "Cross-platform VOD delivery.",
    "related": [],
    "misconception": "Confusing packaging container format with video codec.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Transcoding",
    "shortDef": "Video format conversion",
    "detail": "Decodes master media and re-encodes into multiple bitrates/codecs.",
    "example": "Converting 4K upload into 240p..1080p ladder.",
    "related": [],
    "misconception": "Running video encoding synchronously inside HTTP upload handler.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Double-Entry Ledger",
    "shortDef": "Balanced journal book",
    "detail": "Every financial move records equal debits and credits immutably.",
    "example": "User -50 / Merchant +50 posting pair.",
    "related": [],
    "misconception": "Updating mutable `balance = balance - 50` in place.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Reconciliation",
    "shortDef": "External balance audit",
    "detail": "Automated job matching internal ledger totals vs PSP settlement files.",
    "example": "Nightly Stripe payout diff check.",
    "related": [],
    "misconception": "Assuming webhooks never drop or arrive late.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Webhook",
    "shortDef": "Async event callback",
    "detail": "Provider sends signed HTTP POST when external state changes.",
    "example": "Payment settled notification.",
    "related": [],
    "misconception": "Trusting client redirect URL instead of verified webhook.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "HMAC",
    "shortDef": "Keyed message signature",
    "detail": "Cryptographic digest proving webhook authenticity and integrity.",
    "example": "Verifying X-Signature header with timing-safe compare.",
    "related": [],
    "misconception": "Comparing HMAC digests with naive `===` strings.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "State Machine",
    "shortDef": "Explicit transition graph",
    "detail": "Restricts entities strictly to valid statuses and guarded transitions.",
    "example": "PENDING -> PAID -> SHIPPED -> DELIVERED.",
    "related": [],
    "misconception": "Letting callers PATCH arbitrary status strings directly.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Optimistic Locking",
    "shortDef": "Version check on write",
    "detail": "Updates succeed only if row version matches read version.",
    "example": "UPDATE orders SET v=v+1 WHERE id=? AND v=?.",
    "related": [],
    "misconception": "Skipping conflict retry/409 handling.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Pessimistic Locking",
    "shortDef": "Hold lock before read",
    "detail": "Acquires DB row/mutex lock blocking concurrent writers immediately.",
    "example": "SELECT ... FOR UPDATE on low-volume transfer.",
    "related": [],
    "misconception": "Holding DB locks across slow external HTTP calls.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Deadlock",
    "shortDef": "Circular lock wait",
    "detail": "Two transactions wait forever on resources held by each other.",
    "example": "Transfer A->B racing B->A.",
    "related": [],
    "misconception": "Failing to acquire locks in deterministic sorted ID order.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Normalization",
    "shortDef": "Eliminate redundancy",
    "detail": "Structures relational tables so facts live in one authoritative row.",
    "example": "3NF customer and order schema.",
    "related": [],
    "misconception": "Over-joining massive read dashboards live at peak.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Denormalization",
    "shortDef": "Intentional read copy",
    "detail": "Duplicates read attributes to avoid expensive joins on hot paths.",
    "example": "Snapshotting unit_price inside order_items.",
    "related": [],
    "misconception": "Duplicating mutable data without sync strategy.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Composite Index",
    "shortDef": "Multi-column B-tree",
    "detail": "Index ordered by leading equality columns then range/sort columns.",
    "example": "INDEX(tenant_id, created_at DESC).",
    "related": [],
    "misconception": "Putting range column ahead of equality column.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Covering Index",
    "shortDef": "Index-only scan",
    "detail": "Includes all queried columns so DB never touches heap table pages.",
    "example": "Faster feed/order lookup queries.",
    "related": [],
    "misconception": "Blindly adding huge text blobs inside index INCLUDE lists.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Cursor Pagination",
    "shortDef": "Keyset paging",
    "detail": "Fetches next page using WHERE id < last_id LIMIT N in O(log N).",
    "example": "Infinite timeline scrolling.",
    "related": [],
    "misconception": "Using OFFSET 500000 causing full skipped scans.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Offset Pagination",
    "shortDef": "Skip-N paging",
    "detail": "Skips first N rows to jump to arbitrary page numbers.",
    "example": "Small admin table (pages 1-10).",
    "related": [],
    "misconception": "Using OFFSET on rapidly mutating live feeds (duplicates/gaps).",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Bloom Filter",
    "shortDef": "Compact membership test",
    "detail": "Tiny probabilistic bitset proving \"definitely absent\" or \"maybe present\".",
    "example": "Blocking fake cache keys & crawler duplicates.",
    "related": [],
    "misconception": "Assuming Bloom filters return zero false positives.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Count-Min Sketch",
    "shortDef": "Approx frequency count",
    "detail": "Sublinear sketch estimating heavy hitters/hot keys in streams.",
    "example": "Detecting trending queries cheaply.",
    "related": [],
    "misconception": "Using approximate sketches for exact billing totals.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "HyperLogLog",
    "shortDef": "Approx unique count",
    "detail": "Estimates massive cardinality (unique DAU) in ~12 KB memory.",
    "example": "Redis PFADD/PFCOUNT.",
    "related": [],
    "misconception": "Expecting exact integer uniqueness for invoices.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Trie",
    "shortDef": "Prefix tree",
    "detail": "Tree indexing strings character-by-character for autocomplete.",
    "example": "Top-K search typeahead suggestions.",
    "related": [],
    "misconception": "Loading unbounded gigabytes into one unsharded Trie.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Timing Wheel",
    "shortDef": "O(1) delayed scheduler",
    "detail": "Circular bucket array triggering delayed tasks on clock ticks.",
    "example": "Expiring millions of connection/hold timers.",
    "related": [],
    "misconception": "Polling SQL every 10 ms for short-lived timers.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Tokenization (Auth)",
    "shortDef": "Opaque session/JWT",
    "detail": "Replaces raw credentials or card PANs with scoped tokens.",
    "example": "Short-lived JWT access + rotating refresh.",
    "related": [],
    "misconception": "Packing sensitive secrets inside base64 JWT payloads.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Zero Trust",
    "shortDef": "Verify every request",
    "detail": "Eliminates implicit network-perimeter trust via identity and policy.",
    "example": "mTLS + workload auth between internal pods.",
    "related": [],
    "misconception": "Treating private VPC CIDR as safe automatically.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "mTLS",
    "shortDef": "Mutual TLS",
    "detail": "Both client and server present verified X.509 certificates.",
    "example": "Service-to-service mesh encryption.",
    "related": [],
    "misconception": "Using decade-long static unrotated certs.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "IDOR",
    "shortDef": "Insecure Object Ref",
    "detail": "Vulnerability letting user A read user B resource by swapping ID.",
    "example": "GET /orders/999 lacking owner check.",
    "related": [],
    "misconception": "Assuming UUIDs replace server-side authorization checks.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "BOLA",
    "shortDef": "Broken Object Auth",
    "detail": "API failing to enforce ownership/tenant scope on target objects.",
    "example": "OWASP API #1 risk.",
    "related": [],
    "misconception": "Checking role only while forgetting resource ownership.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "SSRF",
    "shortDef": "Server Request Forgery",
    "detail": "Attacker tricks backend into fetching internal metadata/private IPs.",
    "example": "Web crawler fetching 169.254.169.254.",
    "related": [],
    "misconception": "Fetching raw user-supplied URLs without egress allowlists.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "WAF",
    "shortDef": "Web App Firewall",
    "detail": "Edge filter blocking known exploit signatures and malicious bots.",
    "example": "Managed edge firewall before LB.",
    "related": [],
    "misconception": "Treating WAF as a substitute for parameterized queries.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "DDoS",
    "shortDef": "Distributed Flood",
    "detail": "Massive botnet traffic exhausting bandwidth or origin capacity.",
    "example": "Edge Anycast scrubbing + rate caps.",
    "related": [],
    "misconception": "Trying to absorb multi-Gbps floods on one app VM.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "OLTP",
    "shortDef": "Transactional DB",
    "detail": "Low-latency concurrent row reads/writes enforcing ACID.",
    "example": "Postgres checkout & ledger.",
    "related": [],
    "misconception": "Running full-year BI aggregations directly on prod OLTP.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "OLAP",
    "shortDef": "Analytical DB",
    "detail": "Columnar scan-heavy engine summarizing billions of historical rows.",
    "example": "ClickHouse/Snowflake/Iceberg warehouse.",
    "related": [],
    "misconception": "Running high-QPS single-row user profile lookups on OLAP.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "ETL",
    "shortDef": "Extract Transform Load",
    "detail": "Transforms raw source data before loading into target warehouse.",
    "example": "Strict PII scrubbing pre-load.",
    "related": [],
    "misconception": "Forgetting idempotency on failed mid-batch reruns.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "ELT",
    "shortDef": "Extract Load Transform",
    "detail": "Loads raw data into lakehouse/warehouse and transforms via SQL/dbt.",
    "example": "Modern cloud analytics stacks.",
    "related": [],
    "misconception": "Loading unredacted secrets straight into open raw buckets.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Data Lakehouse",
    "shortDef": "Transactional lake",
    "detail": "Combines cheap object storage with ACID open table formats.",
    "example": "Iceberg/Delta over S3 Parquet.",
    "related": [],
    "misconception": "Neglecting small-file compaction jobs.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Watermark",
    "shortDef": "Event-time progress",
    "detail": "Heuristic tracking completeness threshold for out-of-order streams.",
    "example": "5-min grace window for late mobile clicks.",
    "related": [],
    "misconception": "Assuming processing time equals user event time.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "ADR",
    "shortDef": "Architecture Decision",
    "detail": "Short immutable markdown capturing context, options, decision, and trade-offs.",
    "example": "ADR-030 documenting lazy chunking.",
    "related": [],
    "misconception": "Deleting rejected ADRs and losing historical rationale.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "C4 Model",
    "shortDef": "Layered diagrams",
    "detail": "System Context, Container, Component, Code views for clear comms.",
    "example": "Maintained Levels 1-2 for onboarding.",
    "related": [],
    "misconception": "Stuffing all four zoom levels into one unreadable chart.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Strangler Fig",
    "shortDef": "Incremental rewrite",
    "detail": "Wraps legacy behind facade, shifts slices gradually after parity checks.",
    "example": "Modernizing monolith billing safely.",
    "related": [],
    "misconception": "Running a multi-year big-bang rewrite in isolation.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Shadow Traffic",
    "shortDef": "Live read mirroring",
    "detail": "Replays production requests to candidate service ignoring output.",
    "example": "Diffing new pricing engine vs legacy.",
    "related": [],
    "misconception": "Shadowing non-idempotent credit-card charges live.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Feature Flag",
    "shortDef": "Runtime toggle",
    "detail": "Decouples code deployment from feature activation and rollback.",
    "example": "Gradual 1% -> 10% -> 100% rollout.",
    "related": [],
    "misconception": "Leaving hundreds of stale dead flags permanently.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Canary Release",
    "shortDef": "Tiny slice rollout",
    "detail": "Routes 1-5% live traffic to new build verifying SLOs before widening.",
    "example": "Canary cell catching regression early.",
    "related": [],
    "misconception": "Skipping automated error/latency rollback thresholds.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Blue-Green Deploy",
    "shortDef": "Dual-env switch",
    "detail": "Runs identical idle env for instant cutover and fast rollback.",
    "example": "Zero-downtime stateless release.",
    "related": [],
    "misconception": "Forgetting backward-compatible DB schema expand-contract.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Expand-Contract",
    "shortDef": "Safe schema change",
    "detail": "Add new column -> dual-write/backfill -> switch reads -> drop old.",
    "example": "Renaming user_name safely online.",
    "related": [],
    "misconception": "Dropping live columns while old pods still read them.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Distributed Tracing",
    "shortDef": "End-to-end span map",
    "detail": "Tracks single request latency across every microservice hop.",
    "example": "OpenTelemetry trace_id across gateway->DB.",
    "related": [],
    "misconception": "Omitting trace context propagation across async queues.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Structured Logging",
    "shortDef": "Machine-readable logs",
    "detail": "JSON logs with fixed keys (trace_id, tenant_id, status, ms).",
    "example": "Instant queryable incident filtering.",
    "related": [],
    "misconception": "Printing raw concatenated text with embedded PII.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Cardinality Explosion",
    "shortDef": "Unbounded metric tags",
    "detail": "Putting high-unique IDs (userId, orderId) inside metric labels.",
    "example": "Crashing Prometheus TSDB memory.",
    "related": [],
    "misconception": "Logging per-request UUIDs as metric labels.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "FinOps",
    "shortDef": "Cloud unit economics",
    "detail": "Aligning engineering architecture with cost-per-request and margin.",
    "example": "Measuring $/1M requests alongside p99.",
    "related": [],
    "misconception": "Reviewing cloud bills only once a quarter.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Egress Cost",
    "shortDef": "Outbound transfer fee",
    "detail": "Provider charge for traffic leaving a cloud region or AZ.",
    "example": "Chatty cross-AZ RPC multiplying bills.",
    "related": [],
    "misconception": "Sizing compute while completely ignoring transfer cost.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "No-Op / Status Quo",
    "shortDef": "Baseline option",
    "detail": "Always compare proposed architecture against doing nothing/tuning.",
    "example": "Tuning indexes vs splitting microservices.",
    "related": [],
    "misconception": "Presenting only one pre-selected option in an RFC.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Domain Boundary",
    "shortDef": "Business seam",
    "detail": "Logical line encapsulating cohesive rules, data, and language.",
    "example": "Orders vs Billing bounded contexts.",
    "related": [],
    "misconception": "Splitting software strictly by UI/DB layer teams.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Bounded Context",
    "shortDef": "DDD model boundary",
    "detail": "Explicit scope where domain terms and invariants stay consistent.",
    "example": "Customer in Support vs Shipping.",
    "related": [],
    "misconception": "Forcing one giant unified enterprise God-model.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Anti-Corruption Layer",
    "shortDef": "Schema translator",
    "detail": "Adapter shielding core domain from messy legacy/vendor payloads.",
    "example": "Translating ERP codes into clean types.",
    "related": [],
    "misconception": "Letting vendor DTOs spread across core logic.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Aggregate Root",
    "shortDef": "Invariant gatekeeper",
    "detail": "Single entry object keeping small child entities transactionally valid.",
    "example": "Order managing its OrderLines.",
    "related": [],
    "misconception": "Referencing mutable foreign Aggregates directly.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Conway Law",
    "shortDef": "Org shapes architecture",
    "detail": "Systems mirror the communication structures of building teams.",
    "example": "3 handoff teams creating 3 coupled services.",
    "related": [],
    "misconception": "Re-architecting services without aligning ownership.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Fitness Function",
    "shortDef": "Automated arch check",
    "detail": "Objective CI test or monitor verifying invariants stay preserved.",
    "example": "Blocking illegal cross-module imports.",
    "related": [],
    "misconception": "Documenting architecture rules only in wikis.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Two-Way Door",
    "shortDef": "Reversible decision",
    "detail": "Low-cost choice teams can safely change without heavy committee review.",
    "example": "Internal helper library choice.",
    "related": [],
    "misconception": "Blocking two-way doors inside weekly review boards.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "One-Way Door",
    "shortDef": "Irreversible decision",
    "detail": "High-blast-radius commitment justifying deep RFCs and prototypes.",
    "example": "Public tenant ID or ledger format.",
    "related": [],
    "misconception": "Rushing irreversible decisions without written trade-offs.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Single Point of Failure",
    "shortDef": "SPOF",
    "detail": "Any component whose failure stops the entire critical path.",
    "example": "Single-AZ un-replicated primary DB.",
    "related": [],
    "misconception": "Claiming HA while keeping one shared auth DB.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Little Law",
    "shortDef": "L = lambda * W",
    "detail": "Average concurrency equals arrival rate times average residence time.",
    "example": "1,000 RPS * 0.1 s = 100 active reqs.",
    "related": [],
    "misconception": "Ignoring slow downstream stalls multiplying queue depth.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Amdahl Law",
    "shortDef": "Serial bottleneck cap",
    "detail": "Speedup is ultimately bounded by the non-parallelizable fraction.",
    "example": "10% serial step caps max speedup at 10x.",
    "related": [],
    "misconception": "Adding 100 workers expecting 100x faster lock step.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Head-of-Line Blocking",
    "shortDef": "Front-item stall",
    "detail": "One slow item delays everything queued behind it.",
    "example": "HTTP/1.1 serial queue or poison message.",
    "related": [],
    "misconception": "Ignoring async multiplexing or isolated queues.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Thundering Herd",
    "shortDef": "Mass simultaneous wake",
    "detail": "Many waiting workers/clients wake and stampede one shared target.",
    "example": "Expired hot key or pod restart storm.",
    "related": [],
    "misconception": "Skipping randomized backoff jitter.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Poison Pill",
    "shortDef": "Unprocessable message",
    "detail": "Payload crashing consumers deterministically on every retry.",
    "example": "Malformed JSON breaking worker parser.",
    "related": [],
    "misconception": "Retrying poison messages forever without DLQ.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Graceful Shutdown",
    "shortDef": "Clean drain exit",
    "detail": "Stops accepting new load, finishes in-flight work, closes pools cleanly.",
    "example": "Handling SIGTERM before K8s SIGKILL.",
    "related": [],
    "misconception": "Killing active TCP requests abruptly on deploy.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Static Stability",
    "shortDef": "Survive control outage",
    "detail": "Data plane keeps serving using cached state even if control plane dies.",
    "example": "Gateway routing from stale snapshot.",
    "related": [],
    "misconception": "Requiring live control-plane RPC per packet.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Shuffle Sharding",
    "shortDef": "Combinatorial isolation",
    "detail": "Assigns each tenant a unique subset of workers limiting shared blast.",
    "example": "100 workers giving huge tenant combinations.",
    "related": [],
    "misconception": "Putting all whales onto one shared pool.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Service Mesh",
    "shortDef": "Sidecar network layer",
    "detail": "Offloads mTLS, retries, timeouts, and tracing across pods.",
    "example": "Envoy/Linkerd data plane.",
    "related": [],
    "misconception": "Adopting mesh complexity for a 2-service monolith.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Sidecar Pattern",
    "shortDef": "Co-located helper",
    "detail": "Runs auxiliary proxy/log agent beside the main app container.",
    "example": "Fluent Bit shipping JSON logs.",
    "related": [],
    "misconception": "Assuming sidecars use zero CPU or memory.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Control Plane",
    "shortDef": "Config & lifecycle brain",
    "detail": "Manages provisioning, policies, routing metadata, and upgrades.",
    "example": "SaaS tenant provisioning plane.",
    "related": [],
    "misconception": "Coupling heavy control-plane logic into live data paths.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Data Plane",
    "shortDef": "Live request worker",
    "detail": "Executes high-throughput user traffic fast with minimal external calls.",
    "example": "Edge proxy forwarding live HTTP.",
    "related": [],
    "misconception": "Querying control-plane admin DB on every request.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Schema Registry",
    "shortDef": "Contract catalog",
    "detail": "Versions event/API schemas enforcing backward/forward compatibility.",
    "example": "Avro/Protobuf/JSON Schema checks in CI.",
    "related": [],
    "misconception": "Allowing unannounced breaking field renames.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Backward Compatibility",
    "shortDef": "New reads old data",
    "detail": "Updated consumers parse older serialized payloads safely.",
    "example": "Adding optional field with default value.",
    "related": [],
    "misconception": "Renaming required JSON fields without expand-contract.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Forward Compatibility",
    "shortDef": "Old reads new data",
    "detail": "Older consumers safely ignore newly added unknown fields.",
    "example": "Rolling deployment mixed versions.",
    "related": [],
    "misconception": "Using strict parsers that crash on unknown keys.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Semantic Caching",
    "shortDef": "Meaning-based cache",
    "detail": "Caches LLM responses matched by high-similarity query embeddings.",
    "example": "FAQ bot skipping repeated GPU calls.",
    "related": [],
    "misconception": "Sharing semantic cache hits across unauthorized ACL roles.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "TTFT",
    "shortDef": "Time To First Token",
    "detail": "Latency until a streaming LLM emits its very first token.",
    "example": "Streaming UX target < 600 ms.",
    "related": [],
    "misconception": "Measuring only total generation time on chat apps.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Token Budget",
    "shortDef": "Prompt/output cap",
    "detail": "Bounds LLM context size and spend per request/tenant.",
    "example": "Capping RAG chunks at 3,000 tokens.",
    "related": [],
    "misconception": "Passing unbounded documents into giant prompts.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Guardrails",
    "shortDef": "Deterministic AI check",
    "detail": "Validates LLM inputs/outputs with schemas, rules, and policy filters.",
    "example": "JSON schema check before calling API tool.",
    "related": [],
    "misconception": "Trusting raw free-text model outputs to run SQL.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Human-in-the-Loop",
    "shortDef": "Manual approval gate",
    "detail": "Pauses high-risk automated/agent actions for human confirmation.",
    "example": "Approving >$500 refund tool calls.",
    "related": [],
    "misconception": "Letting autonomous agents run destructive writes unreviewed.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Cold Start",
    "shortDef": "First-run startup lag",
    "detail": "Latency spike when launching idle serverless/containers or empty caches.",
    "example": "Java/container boot adding 1-3 s.",
    "related": [],
    "misconception": "Ignoring cold starts on latency-critical checkout APIs.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Warm Pool",
    "shortDef": "Pre-initialized capacity",
    "detail": "Maintains ready standby instances/connections absorbing bursts fast.",
    "example": "Pre-warmed Lambda or DB pool.",
    "related": [],
    "misconception": "Leaving huge idle warm pools running 24/7 with no cap.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Virtual Waiting Room",
    "shortDef": "Burst admission queue",
    "detail": "Buffers extreme ticket-drop bursts smoothly ahead of core checkout.",
    "example": "Concert seat sale queue.",
    "related": [],
    "misconception": "Crashing the entire payment DB at T+0 seconds.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Surge Pricing",
    "shortDef": "Dynamic load balance",
    "detail": "Adjusts marketplace price balancing local supply and demand spikes.",
    "example": "Ride-sharing metro surge factor.",
    "related": [],
    "misconception": "Computing surge synchronously blocking rider reads.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "ETA Estimation",
    "shortDef": "Arrival prediction",
    "detail": "Estimates travel time combining live traffic, road graph, and history.",
    "example": "Dispatch showing \"4 min away\".",
    "related": [],
    "misconception": "Using straight-line Haversine distance for city ETAs.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Soft-Close Anti-Sniping",
    "shortDef": "Auction tail extension",
    "detail": "Extends ending timer briefly when late bids arrive in final seconds.",
    "example": "Online auction fairness.",
    "related": [],
    "misconception": "Ending strictly at fixed clock with mobile RTT lag.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Negative Caching",
    "shortDef": "Cache missing lookups",
    "detail": "Caches \"not found\" result briefly so bots cannot hammer the DB.",
    "example": "30 s TTL on invalid slug 404.",
    "related": [],
    "misconception": "Caching missing keys forever after real creation.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Dual-Write Risk",
    "shortDef": "Unsynced twin updates",
    "detail": "Writing two stores without atomic txn lets partial failures diverge.",
    "example": "Writing SQL + ES separately in controller.",
    "related": [],
    "misconception": "Assuming try/catch rollback works across network drops.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Read Replica Lag",
    "shortDef": "Follower delay",
    "detail": "Time gap between primary commit and async follower visibility.",
    "example": "200 ms lag during bulk migration.",
    "related": [],
    "misconception": "Serving immediate post-write confirmations off lagging replicas.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "WAL",
    "shortDef": "Write-Ahead Log",
    "detail": "Sequential append log guaranteeing crash recovery before page writes.",
    "example": "Postgres WAL + replication stream.",
    "related": [],
    "misconception": "Disabling fsync in production durability paths.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "MVCC",
    "shortDef": "Multi-Version Concurrency",
    "detail": "Readers view snapshot versions without blocking concurrent writers.",
    "example": "Postgres REPEATABLE READ snapshots.",
    "related": [],
    "misconception": "Ignoring dead-tuple bloat and autovacuum lag.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "B-Tree",
    "shortDef": "Balanced sorted index",
    "detail": "Logarithmic tree enabling fast point lookups and range scans.",
    "example": "Primary/composite SQL indexes.",
    "related": [],
    "misconception": "Using hash indexes for ORDER BY / BETWEEN range queries.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "LSM-Tree",
    "shortDef": "Write-optimized tree",
    "detail": "Buffers writes in memory, flushes sorted SSTables, compacts in bg.",
    "example": "Cassandra/RocksDB write-heavy logs.",
    "related": [],
    "misconception": "Ignoring read/space amplification during compaction.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "SSTable",
    "shortDef": "Sorted String Table",
    "detail": "Immutable sorted disk segment used inside LSM storage engines.",
    "example": "RocksDB flush files.",
    "related": [],
    "misconception": "Mutating SSTables in place instead of compacting.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Wide-Column Store",
    "shortDef": "Sparse row-family DB",
    "detail": "Scales massive partitioned writes keyed by partition + clustering keys.",
    "example": "Chat message history (chat_id, seq_id).",
    "related": [],
    "misconception": "Running arbitrary unindexed ad-hoc joins.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Time-Series DB",
    "shortDef": "Timestamp-optimized DB",
    "detail": "Compresses sequential metric/sensor streams with fast window queries.",
    "example": "Prometheus/Timescale metrics.",
    "related": [],
    "misconception": "Using high-cardinality tags as series labels.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Graph Database",
    "shortDef": "Relationship-first DB",
    "detail": "Optimizes multi-hop traversals across connected entities and edges.",
    "example": "Fraud ring or social shortest path.",
    "related": [],
    "misconception": "Using graph DBs for flat invoice tables.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Document Database",
    "shortDef": "JSON aggregate store",
    "detail": "Stores self-contained nested documents matching read shapes.",
    "example": "Sparse product catalogs.",
    "related": [],
    "misconception": "Modeling deeply interconnected bank ledgers without joins.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Key-Value Store",
    "shortDef": "Simple O(1) map DB",
    "detail": "Minimal high-throughput lookup store keyed strictly by primary key.",
    "example": "Session store / feature flags.",
    "related": [],
    "misconception": "Forcing complex multi-field reporting on pure KV.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "CAP vs ACID",
    "shortDef": "Cluster vs local txn",
    "detail": "ACID governs single-node/txn integrity; CAP governs partitioned clusters.",
    "example": "Combining ACID shards inside CP setup.",
    "related": [],
    "misconception": "Using ACID and CAP interchangeably.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "P95 / P99",
    "shortDef": "Latency percentiles",
    "detail": "95% or 99% of requests finish faster than this threshold.",
    "example": "p99 < 250 ms SLO.",
    "related": [],
    "misconception": "Bragging about fast mean latency while p99 stalls.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "SLO Burn Rate",
    "shortDef": "Budget drain speed",
    "detail": "Ratio comparing current error rate vs target error-budget pace.",
    "example": "14.4x fast burn alert wakes on-call.",
    "related": [],
    "misconception": "Paging engineers on a single transient HTTP 500.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Chaos Drill",
    "shortDef": "Controlled fault test",
    "detail": "Hypothesis-driven experiment verifying fallback and recovery safety.",
    "example": "Stopping one staging cache pod.",
    "related": [],
    "misconception": "Running destructive unguarded experiments in prod.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Blast Radius",
    "shortDef": "Max fault impact scope",
    "detail": "Bounded subset of users, tenants, or zones affected by one failure.",
    "example": "Cell capping impact to 1%.",
    "related": [],
    "misconception": "Deploying global schema drops with 100% blast radius.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Least Privilege",
    "shortDef": "Minimum needed access",
    "detail": "Grant identities only exact permissions required for the task.",
    "example": "Read-only analytics role.",
    "related": [],
    "misconception": "Handing every microservice wildcard admin creds.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Defense in Depth",
    "shortDef": "Layered security",
    "detail": "Multiple independent controls (edge, auth, authZ, DB RLS, audit).",
    "example": "WAF + JWT + object ownership + RLS.",
    "related": [],
    "misconception": "Relying on one perimeter firewall alone.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Secret Rotation",
    "shortDef": "Periodic key refresh",
    "detail": "Replaces credentials/certificates automatically limiting leak lifetime.",
    "example": "Short-lived workload identity certs.",
    "related": [],
    "misconception": "Hardcoding static API keys in source repos.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Audit Trail",
    "shortDef": "Immutable action log",
    "detail": "Tamper-evident record of who performed which sensitive change and when.",
    "example": "Ledger adjustment log.",
    "related": [],
    "misconception": "Logging plain text passwords inside audit rows.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "PII Minimization",
    "shortDef": "Collect less data",
    "detail": "Avoid storing unnecessary personal data to shrink breach/GDPR scope.",
    "example": "Storing coarse city instead of raw GPS.",
    "related": [],
    "misconception": "Copying raw emails into every analytics event forever.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Token Bucket vs Leaky",
    "shortDef": "Burst vs smooth shape",
    "detail": "Token bucket allows controlled bursts; leaky enforces flat outflow.",
    "example": "API burst vs webhook smoothing.",
    "related": [],
    "misconception": "Picking leaky bucket for bursty interactive UI calls.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Idempotent Consumer",
    "shortDef": "Duplicate-safe worker",
    "detail": "Deduplicates message_id before applying side effect inside one txn.",
    "example": "Outbox relay consumer.",
    "related": [],
    "misconception": "Ignoring network redeliveries after worker ack timeout.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Rebalancing",
    "shortDef": "Shard redistribution",
    "detail": "Moves partitions across nodes as cluster capacity grows or shrinks.",
    "example": "Kafka consumer rebalance.",
    "related": [],
    "misconception": "Running aggressive rebalancing during peak traffic spikes.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Shard Key",
    "shortDef": "Data placement key",
    "detail": "Attribute determining which partition owns a given record.",
    "example": "tenant_id or user_id hash.",
    "related": [],
    "misconception": "Choosing boolean or monotonic date shard keys.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Scatter-Gather",
    "shortDef": "Parallel fan-out query",
    "detail": "Aggregator queries all shards in parallel and merges top-K results.",
    "example": "Distributed search query.",
    "related": [],
    "misconception": "Allowing one slow shard to stall the entire page forever.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Read Repair",
    "shortDef": "Lazy divergence fix",
    "detail": "Updates stale replica when a quorum read detects mismatched versions.",
    "example": "Dynamo-style eventual heal.",
    "related": [],
    "misconception": "Skipping background anti-entropy sweeps completely.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Anti-Entropy",
    "shortDef": "Background Merkle sync",
    "detail": "Periodically compares replica hash trees fixing silent drift.",
    "example": "Reconciling cold historical partitions.",
    "related": [],
    "misconception": "Assuming read repair fixes rarely read cold rows.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Bloom False Positive",
    "shortDef": "Probable match error",
    "detail": "Filter may say \"present\" when absent, never \"absent\" when present.",
    "example": "DB checks SSTable unnecessarily sometimes.",
    "related": [],
    "misconception": "Deleting records based strictly on Bloom hits.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Vector Clock",
    "shortDef": "Causal version tuple",
    "detail": "Tracks per-node counters detecting concurrent conflicting updates.",
    "example": "Shopping cart conflict merge.",
    "related": [],
    "misconception": "Assuming vector clocks stay tiny with millions of clients.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "CRDT",
    "shortDef": "Conflict-free data type",
    "detail": "Mathematically merges concurrent updates without coordination.",
    "example": "G-Counter likes or collaborative text.",
    "related": [],
    "misconception": "Expecting CRDTs to enforce bank overdraft invariants.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "MapReduce / Batch",
    "shortDef": "Bulk parallel compute",
    "detail": "Splits large stored datasets across workers for periodic aggregations.",
    "example": "Nightly warehouse rollup.",
    "related": [],
    "misconception": "Running multi-minute batch jobs on live API paths.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Stream Windowing",
    "shortDef": "Time-sliced aggregation",
    "detail": "Groups unbounded event streams into tumbling/sliding/session windows.",
    "example": "5-min error count rollups.",
    "related": [],
    "misconception": "Ignoring late-arriving data dropping from closed windows.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Compaction",
    "shortDef": "Merge small files",
    "detail": "Rewrites tiny storage/LSM segments into larger indexed chunks.",
    "example": "Iceberg bin-packing daily.",
    "related": [],
    "misconception": "Leaving millions of 1 KB Parquet files slowing scans.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Telemetry",
    "shortDef": "Signals emitted live",
    "detail": "Metrics, structured logs, and traces revealing system health.",
    "example": "OpenTelemetry collector pipeline.",
    "related": [],
    "misconception": "Shipping zero latency histograms to dashboards.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "RED Method",
    "shortDef": "Service health trio",
    "detail": "Rate, Errors, and Duration monitoring for request-driven APIs.",
    "example": "Checkout endpoint golden dashboard.",
    "related": [],
    "misconception": "Tracking only host RAM instead of user request health.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "USE Method",
    "shortDef": "Resource health trio",
    "detail": "Utilization, Saturation, and Errors monitoring for infra resources.",
    "example": "DB CPU/disk/queue depth checks.",
    "related": [],
    "misconception": "Watching utilization while missing queue saturation.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Golden Signals",
    "shortDef": "SRE core quartet",
    "detail": "Latency, Traffic, Errors, and Saturation.",
    "example": "Gateway production SLO board.",
    "related": [],
    "misconception": "Alerting on 40 noisy internal threshold metrics.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Request Coalescing",
    "shortDef": "Single-flight merge",
    "detail": "Deduplicates identical concurrent misses into one upstream fetch.",
    "example": "Stopping hot-key stampedes.",
    "related": [],
    "misconception": "Forwarding 500 identical cache misses to Postgres.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Hedged Request",
    "shortDef": "Duplicate tail race",
    "detail": "Fires backup request if primary stalls past p95, takes first winner.",
    "example": "Cutting fan-out read tails.",
    "related": [],
    "misconception": "Hedging non-idempotent mutating POST writes.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Connection Multiplex",
    "shortDef": "Many streams per socket",
    "detail": "Carries concurrent RPCs simultaneously over one TCP connection.",
    "example": "HTTP/2 and gRPC channels.",
    "related": [],
    "misconception": "Opening 100 fresh sockets per parallel page render.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Graceful Fallback",
    "shortDef": "Safe degraded answer",
    "detail": "Returns cached/static/empty result instead of hard error.",
    "example": "Popular items on ranker timeout.",
    "related": [],
    "misconception": "Returning hard 500 when optional service slows.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Synthetic Monitoring",
    "shortDef": "Proactive probe checks",
    "detail": "Runs automated fake user journeys continuously catching breaks early.",
    "example": "Global login/redirect canary checks.",
    "related": [],
    "misconception": "Waiting for angry tweets to discover dead login.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "RUM",
    "shortDef": "Real User Monitoring",
    "detail": "Measures real browser latency, Web Vitals, and errors from users.",
    "example": "Tracking mobile p95 checkout time.",
    "related": [],
    "misconception": "Relying solely on fast office-fiber synthetic checks.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Shadow Mode",
    "shortDef": "Silent verification",
    "detail": "Runs candidate logic in parallel logging diffs without altering users.",
    "example": "Verifying migration parity.",
    "related": [],
    "misconception": "Triggering real emails or charges inside shadow runs.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "RFC",
    "shortDef": "Request For Comments",
    "detail": "Collaborative written proposal aligning teams before major changes.",
    "example": "Multi-team API redesign RFC.",
    "related": [],
    "misconception": "Skipping peer review on irreversible migrations.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Tech Debt",
    "shortDef": "Future change friction",
    "detail": "Short-term shortcuts raising ongoing defect, ops, or delivery cost.",
    "example": "Tangled billing coupling slowing launches.",
    "related": [],
    "misconception": "Requesting vague cleanup sprints with no business metric.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Postmortem",
    "shortDef": "Blameless incident doc",
    "detail": "Captures timeline, contributing factors, impact, and concrete fixes.",
    "example": "Learning from regional failover lag.",
    "related": [],
    "misconception": "Blaming an individual operator instead of weak guardrails.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Runbook",
    "shortDef": "Actionable ops guide",
    "detail": "Step-by-step recovery checklist for on-call responders.",
    "example": "Resolving DLQ backlog spike.",
    "related": [],
    "misconception": "Writing stale runbooks never tested during drills.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Toil",
    "shortDef": "Manual repetitive ops",
    "detail": "Automatable operational work scaling linearly with traffic.",
    "example": "Manually resetting stuck workers weekly.",
    "related": [],
    "misconception": "Normalizing manual heroics instead of automating.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "API Versioning",
    "shortDef": "Safe contract evolution",
    "detail": "Manages breaking API changes cleanly via versions or expand-contract.",
    "example": "Sunset headers + v2 migration.",
    "related": [],
    "misconception": "Breaking active mobile app clients overnight.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "GraphQL Depth Limit",
    "shortDef": "Query cost safeguard",
    "detail": "Blocks deeply nested recursive queries exhausting backend CPU.",
    "example": "Max depth=6 + complexity budget.",
    "related": [],
    "misconception": "Exposing unrestricted arbitrary nested queries publicly.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "gRPC",
    "shortDef": "Typed binary RPC",
    "detail": "HTTP/2 + Protobuf high-performance internal service contract.",
    "example": "Gateway -> Orders internal call.",
    "related": [],
    "misconception": "Exposing un-transcoded gRPC blindly to plain REST consumers.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "REST",
    "shortDef": "Resource HTTP style",
    "detail": "Standard verb/URL/status API convention easy to cache and debug.",
    "example": "GET /orders/{id}, POST /orders.",
    "related": [],
    "misconception": "Using HTTP 200 for every error payload.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Pagination Token",
    "shortDef": "Opaque continuation key",
    "detail": "Signed cursor encoding last sort tuple hiding internal SQL columns.",
    "example": "next_cursor in JSON response.",
    "related": [],
    "misconception": "Exposing guessable sequential database IDs publicly.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Dead-Man Switch",
    "shortDef": "Missing-heartbeat alert",
    "detail": "Fires when expected periodic job or alert pipeline stops reporting.",
    "example": "Detecting silent cron/monitor death.",
    "related": [],
    "misconception": "Assuming zero alerts means zero problems.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Tenant Quota",
    "shortDef": "Per-org usage cap",
    "detail": "Limits RPS, storage, seats, or tokens fairly per customer.",
    "example": "Preventing runaway batch export.",
    "related": [],
    "misconception": "Applying only one global shared rate limit.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Object-Level Auth",
    "shortDef": "Per-record check",
    "detail": "Verifies caller permission on the exact target resource ID.",
    "example": "Checking order.tenant_id == jwt.tenant_id.",
    "related": [],
    "misconception": "Checking only that the JWT is valid.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Origin Pull",
    "shortDef": "Lazy CDN fetch",
    "detail": "Edge PoP requests missing assets from origin on first user hit.",
    "example": "Standard image CDN caching.",
    "related": [],
    "misconception": "Skipping Origin Shield for globally popular drops.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Cache Purge",
    "shortDef": "Active CDN delete",
    "detail": "Explicitly invalidates edge-cached objects by URL or surrogate tag.",
    "example": "Clearing updated product page cache.",
    "related": [],
    "misconception": "Expecting instantaneous purge across 300 PoPs in 1 ms.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Surrogate Key",
    "shortDef": "Grouped cache tag",
    "detail": "Labels many cached pages with one entity tag for bulk purge.",
    "example": "Tagging pages by product_id.",
    "related": [],
    "misconception": "Invalidating one SKU edit by purging the entire CDN.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "DNS TTL",
    "shortDef": "Record cache lifetime",
    "detail": "Controls how long resolvers cache IP answers before re-checking.",
    "example": "Lowering TTL to 60 s before failover.",
    "related": [],
    "misconception": "Expecting instant DNS cutover with 24h TTL.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Anycast",
    "shortDef": "Nearest-edge BGP route",
    "detail": "Shares one IP globally so BGP routes users to the closest PoP.",
    "example": "Global DDoS & CDN ingress.",
    "related": [],
    "misconception": "Assuming stateful TCP flows never shift under BGP churn.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Region",
    "shortDef": "Geo data center cluster",
    "detail": "Physically separate metropolitan deployment zone for latency/DR.",
    "example": "us-east vs eu-central.",
    "related": [],
    "misconception": "Treating two AZs in one city as disaster-region proof.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Availability Zone",
    "shortDef": "Isolated local DC",
    "detail": "Separate power/cooling/network facility inside one region.",
    "example": "Multi-AZ Postgres standby.",
    "related": [],
    "misconception": "Ignoring full-region outages when claiming multi-region DR.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Sovereign Cloud",
    "shortDef": "Strict local compliance",
    "detail": "Infrastructure guaranteeing data, keys, and ops stay in jurisdiction.",
    "example": "EEA-pinned banking SaaS.",
    "related": [],
    "misconception": "Leaking metadata or logs outside the sovereign boundary.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Cold Tiering",
    "shortDef": "Cheaper rare storage",
    "detail": "Moves aging infrequently accessed data to lower-cost archive classes.",
    "example": "Moving logs >30d to S3 Glacier.",
    "related": [],
    "misconception": "Leaving petabytes of 2-year-old logs on hot NVMe SSD.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "Unit Economics",
    "shortDef": "Cost per outcome",
    "detail": "Measures infra/AI cost per request, user, or transaction.",
    "example": "$0.04/DAU/month.",
    "related": [],
    "misconception": "Judging architecture solely on gross monthly invoice.",
    "lessonRef": "writing-rfcs-and-adrs"
  },
  {
    "term": "SLO Budget Policy",
    "shortDef": "Error-driven action",
    "detail": "Defines team response (freeze vs harden) when error budget drains.",
    "example": "Paused feature push after fast burn.",
    "related": [],
    "misconception": "Leaving error budgets purely decorative with zero action.",
    "lessonRef": "writing-rfcs-and-adrs"
  }
];
