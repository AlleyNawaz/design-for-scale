import type { QBankQuestion } from '@/domain/qbank-schema';

export const HIGH_LEVEL_DESIGN_QUESTIONS: QBankQuestion[] = [
  {
    id: 'hld-0001',
    slug: 'fanout-on-write-vs-fanout-on-read-feed',
    title: 'News Feed: Fan-Out on Write vs Fan-Out on Read',
    prompt: 'When designing a social media feed like X or Instagram, how do you decide between fan-out on write (push) and fan-out on read (pull), and why do large platforms combine both?',
    subject: 'high-level-design',
    topic: 'Feeds and Messaging',
    subtopic: 'Fan-Out Strategy',
    difficulty: 'intermediate',
    questionType: 'system_design',
    requiredKnowledge: ['Caching', 'Message queues', 'Skewed traffic'],
    companies: ['meta', 'linkedin', 'google', 'amazon', 'yahoo'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 97,
    answer: {
      directAnswer: 'Fan-out on write pushes each new post into every follower precomputed home-timeline cache (instant reads, expensive writes for celebrities). Fan-out on read merges recent posts from followed accounts when a user opens the app (cheap writes, heavier reads). Large platforms use a hybrid: push for ordinary users, pull for high-follower celebrity accounts.',
      simpleExplanation: 'If you have 200 friends, dropping your photo straight into each friend mailbox takes almost no effort and lets them read instantly. If a celebrity with 50 million followers posts, stuffing 50 million mailboxes crashes the post office. Instead, fans grab the celebrity latest post only when they open their app.',
      technicalExplanation: 'Assuming 100M DAU opening feeds 10 times/day (~11,500 avg read RPS, ~35K peak RPS), precomputed Redis timelines (`ZSET` of post IDs sorted by timestamp, capped at ~800 recent entries per active user) serve reads in single-digit milliseconds. On write, ordinary authors (<10,000 followers) publish an async event fanning out to follower lists. Accounts exceeding a follower threshold skip push fan-out; the read aggregator fetches their small recent-posts cache and merges it in memory with the user pushed timeline.',
      realWorldExample: 'Every major social graph platform separates normal accounts from mega-accounts so one viral celebrity post cannot create a multi-minute backlog across timeline worker queues.',
      comparison: {
        labelA: 'Fan-Out on Write (Push)',
        labelB: 'Fan-Out on Read (Pull)',
        rows: [
          { dimension: 'Read latency', optionA: 'Very fast (precomputed)', optionB: 'Slower (merges N authors)' },
          { dimension: 'Write cost (normal user)', optionA: 'Low async fan-out', optionB: 'Tiny (1 row write)' },
          { dimension: 'Celebrity post (50M)', optionA: 'Severe queue lag', optionB: 'Instant write' },
        ],
      },
      commonMistakes: [
        'Storing full duplicated post JSON inside every follower timeline instead of small post IDs hydrated from a shared post cache.',
        'Forgetting to skip inactive users (who have not logged in for months) during push fan-out, wasting massive Redis RAM.',
      ],
      edgeCases: [
        'When a user edits or deletes a post, storing only post IDs in timelines ensures edits appear everywhere instantly without rewriting millions of inbox entries.',
      ],
      interviewReadyAnswer: 'Push fan-out precomputes follower timelines asynchronously so reads stay super fast, while pull fan-out merges recent posts on read to keep writes cheap. I use a hybrid: push for regular accounts (storing post IDs only for active users) and pull/merge at read time for celebrities exceeding a follower threshold.',
      followUps: [
        {
          question: 'How do you handle a celebrity posting while 1M fans refresh simultaneously?',
          answer: 'Serve the celebrity recent-posts list from a heavily replicated Redis/L1 local cache (and CDN if public) so the read merge never hits the primary database.',
        },
        {
          question: 'What happens if a user blocks someone or unfollows them?',
          answer: 'Filter blocked IDs during hydration (or remove asynchronously from the timeline ZSET) so privacy rules apply immediately.',
        },
      ],
      relatedLessonIds: ['caching-eviction-stampedes'],
      relatedQuestionIds: ['wb-0002'],
      references: [],
    },
  },
  {
    id: 'hld-0002',
    slug: 'url-shortener-collision-free-id-design',
    title: 'Generating Unique Short Codes at Scale',
    prompt: 'In a URL shortener serving 500 writes/sec and 15,000 reads/sec, compare random hashing vs pre-allocated Base62 ranges for short-code generation.',
    subject: 'high-level-design',
    topic: 'Capacity Math',
    subtopic: 'ID Generation',
    difficulty: 'beginner',
    questionType: 'system_design',
    requiredKnowledge: ['Base62 encoding', 'Databases', 'Caching'],
    companies: ['amazon', 'google', 'meta', 'microsoft', 'yahoo'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Pre-allocated numeric ID ranges converted to Base62 guarantee zero collisions without retry queries and keep short codes compact (7 characters hold 3.5 trillion URLs). Random or MD5 truncated hashing risks collisions as the table grows, requiring extra DB uniqueness checks and retries.',
      simpleExplanation: 'Handing each ticket booth a pre-numbered roll of tickets (1 to 10,000, 10,001 to 20,000) ensures no two booths ever print the same ticket number. Guessing random numbers forces you to check the giant ledger book every single time.',
      technicalExplanation: 'With characters `[0-9a-zA-Z]` (62 symbols), `62^7 = 3,521,614,606,208` (~3.52 trillion) unique URLs. Even at 5M new links/day (1.8B/year), 7 characters last nearly 2,000 years. A lightweight coordinator database hands each API server a block of 10,000 IDs via atomic increment; the server assigns IDs from RAM with zero DB coordination, optionally XOR-scrambling/bit-permuting the integer before Base62 encoding so competitors cannot guess creation volume.',
      realWorldExample: 'Bitly-style shorteners and distributed ticket ID generators (Snowflake, Flickr ticket servers) rely on range leasing or node-scoped bit layouts to generate millions of unique IDs horizontally.',
      codeExample: {
        language: 'typescript',
        title: 'Base62 encoder for numeric IDs',
        code: `const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

function encodeBase62(num: number): string {
  if (num === 0) return '0';
  let n = num;
  let out = '';
  while (n > 0) {
    out = ALPHABET[n % 62] + out;
    n = Math.floor(n / 62);
  }
  return out;
}

console.log(encodeBase62(1000000), encodeBase62(3521614606207));`,
        expectedOutput: '4c92 ZZZZZZZ',
        explanation: 'Every non-negative integer maps bijectively (one-to-one) to a unique Base62 string with zero collision risk.',
        complexity: 'Time: O(log62(num)) <= 7 iterations.',
        edgeCases: ['In production, use `BigInt` for 64-bit IDs exceeding `Number.MAX_SAFE_INTEGER`.'],
      },
      commonMistakes: [
        'Returning HTTP 301 blindly when product requires accurate click analytics (301 caches permanently in browsers, bypassing your servers).',
        'Incrementing one global SQL sequence row synchronously inside every API call without local range batching.',
      ],
      edgeCases: [
        'Validate submitted URLs to block `javascript:` XSS schemes and internal RFC1918 SSRF addresses.',
      ],
      interviewReadyAnswer: 'I allocate non-overlapping numeric blocks (say 10,000 IDs) to each API server, optionally scramble the ID bits to prevent enumeration, and encode to Base62 (`62^7` gives 3.5 trillion codes). That eliminates collision retries and central DB bottlenecks on every write.',
      followUps: [
        {
          question: 'What happens if an API server crashes after using only 200 of its 10,000 pre-allocated IDs?',
          answer: 'The remaining 9,800 unused integers are simply skipped. Gaps are harmless in a 3.5-trillion namespace and keep crash recovery trivial.',
        },
        {
          question: 'Why prefer 302 Found over 301 Moved Permanently for tracked links?',
          answer: '302 tells browsers to ask your server again on future clicks so click analytics stay accurate and links can be updated or revoked immediately. 301 minimizes origin traffic when tracking is unneeded.',
        },
      ],
      relatedLessonIds: ['estimation-littles-law'],
      relatedQuestionIds: ['wb-0002'],
      references: [],
    },
  },
  {
    id: 'hld-0003',
    slug: 'geospatial-uber-matching-h3-hexagons',
    title: 'Geospatial Driver Indexing for Real-Time Dispatch',
    prompt: 'How should a ride-hailing system store millions of moving driver GPS updates per second and find the nearest available drivers fast?',
    subject: 'high-level-design',
    topic: 'Search and Discovery',
    subtopic: 'Geospatial Indexing',
    difficulty: 'expert',
    questionType: 'system_design',
    requiredKnowledge: ['Spatial hashing', 'Sharding', 'In-memory stores'],
    companies: ['uber', 'airbnb', 'google', 'datadog'],
    provenance: 'company_style_simulation',
    sources: [],
    status: 'published',
    qualityScore: 97,
    answer: {
      directAnswer: 'Do not write every GPS ping to a relational disk table. Map driver `(lat, lng)` coordinates into discrete hierarchical grid cells (such as Uber H3 hexagons or S2 cells) inside a regionally sharded in-memory store with short TTLs (10 to 15 seconds). Query the rider cell plus surrounding neighbor rings, then rank the shortlist using real road-network ETA.',
      simpleExplanation: 'Instead of asking a database to measure the distance to every car in the city every time someone needs a ride, divide the map into a honeycomb of tiny zones. Each car drops its pin in its current zone. When you need a ride, just peek at your zone and the six touching zones around you.',
      technicalExplanation: 'With 2M active drivers sending pings every 4 seconds (~500K writes/sec), 2M records x ~256 bytes uses only ~512 MB of RAM total. H3 hexagons improve over rectangular geohashes because all 6 neighboring cells sit at equal center-to-center distance (no diagonal corner skew). Sharding by city or region prevents high traffic in one city from affecting another. Once candidates are found, route-graph ETA filters out drivers trapped across a river or one-way highway. Assigning a driver requires an atomic conditional DB update (`WHERE status = \'AVAILABLE\'`) so two riders never double-book the same car.',
      realWorldExample: 'Real-time dispatch and food-delivery systems separate ephemeral moving locations (in-memory TTL index) from durable trip ledgers (ACID Postgres/distributed SQL).',
      commonMistakes: [
        'Querying `WHERE lat BETWEEN x-0.01 AND x+0.01` directly against PostgreSQL at 500,000 updates/sec.',
        'Dispatching purely by straight-line Euclidean distance instead of real driving ETA.',
      ],
      edgeCases: [
        'When a driver loses cellular signal inside a tunnel, the 15-second TTL automatically clears them from dispatch so riders are never matched to unreachable cars.',
      ],
      interviewReadyAnswer: 'Store live GPS pings in memory mapped to H3 hexagonal cells with 15-second TTLs, sharded by city. On ride request, check the rider cell plus neighboring k-rings, rank candidates by road-network ETA, and atomically lock/transition the driver state in the trip ledger to prevent double matching.',
      followUps: [
        {
          question: 'Why do hexagons beat square grids or geohash rectangles for radius search?',
          answer: 'In a square grid, diagonal neighbors are sqrt(2) (41 percent) farther away than orthogonal neighbors. Every neighbor of a hexagon sits at the exact same distance, giving cleaner expansion rings.',
        },
        {
          question: 'How do you prevent two dispatch workers from offering the same driver to two riders simultaneously?',
          answer: 'Transition driver status atomically via a single-threaded shard lease or conditional SQL update (`SET status = \'OFFERED\' WHERE driver_id = $1 AND status = \'AVAILABLE\'`), failing cleanly if 0 rows change.',
        },
      ],
      relatedLessonIds: ['acid-mvcc-isolation'],
      relatedQuestionIds: ['ds-0002'],
      references: [],
    },
  },
  {
    id: 'hld-0004',
    slug: 'elasticsearch-deep-pagination-and-search-after',
    title: 'Distributed Search Deep Pagination and Coordinator OOM Prevention',
    prompt: 'Why does querying page 1,000 (`from=10000&size=10`) crush a sharded Elasticsearch or OpenSearch cluster, and how do you fix it cleanly?',
    subject: 'high-level-design',
    topic: 'Search and Discovery',
    subtopic: 'Pagination',
    difficulty: 'intermediate',
    questionType: 'troubleshooting',
    requiredKnowledge: ['Scatter-gather', 'Sharding', 'Heap memory'],
    companies: ['amazon', 'shopify', 'airbnb', 'datadog'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Offset pagination (`from + size`) forces every shard to score, sort, and ship `from + size` documents back to the coordinating node so it can discard almost all of them and slice the final page. Replace deep offsets with `search_after` cursor pagination backed by a deterministic tie-breaker key and Point in Time (PIT) snapshot.',
      simpleExplanation: 'Imagine 10 regional libraries each asked for books ranked 10,001 to 10,010 worldwide. Because no library knows how the other 9 rank, every library has to box up its top 10,010 books and mail all 100,100 books to headquarters just to keep 10. A bookmark (`search_after`) says: send me the next 10 right after score 4.2, book ID 881.',
      technicalExplanation: 'With 10 shards and `from=10000, size=10`, each shard ranks and sends 10,010 sort entries, causing the coordinator to sort 100,100 entries in heap memory to return 10 documents. That grows O(depth * shards), fueling GC pauses and OOM crashes (which is why ES/OS cap `index.max_result_window` at 10,000 by default). Using `search_after` with a unique sort tie-breaker (`[score, doc_id]` or `[timestamp, doc_id]`) keeps every page O(size * shards) regardless of scroll depth. Pairing it with a PIT snapshot guarantees concurrent index refreshes cannot shift duplicates or gaps between pages.',
      realWorldExample: 'E-commerce bots scraping page 500 crashed search coordinators until the API capped offset paging at page 50 and migrated batch exports to `search_after` + PIT.',
      commonMistakes: [
        'Raising `index.max_result_window` to 1,000,000 instead of switching to cursor pagination.',
        'Using `search_after` sorted only by `created_at` without a unique tie-breaker `_id`, skipping duplicate timestamps.',
      ],
      edgeCases: [
        'Classic "jump directly to page 47" UI links do not fit `search_after`; expose shallow page numbers (1 to 20) plus infinite scroll or cursor export for deeper browsing.',
      ],
      interviewReadyAnswer: '`from + size` amplifies sorting to `(from + size) * shards` on every request, risking coordinator OOMs. Cap `from` shallowly and use `search_after` with a unique tie-breaker sort key plus a Point in Time snapshot so deep traversal stays constant memory and consistent.',
      followUps: [
        {
          question: 'Why must PIT snapshots be closed or given short `keep_alive` TTLs?',
          answer: 'Open snapshots pin deleted segment files on disk until released, blocking background merges from reclaiming space.',
        },
        {
          question: 'Why is the deprecated `scroll` API discouraged for user-facing pagination?',
          answer: '`scroll` holds heavyweight frozen search contexts in memory across nodes, making it poorly suited to high-concurrency public APIs.',
        },
      ],
      relatedLessonIds: ['LES-124'],
      relatedQuestionIds: ['hld-0003'],
      references: [],
    },
  },
  {
    id: 'hld-0005',
    slug: 'zero-downtime-search-reindex-alias-swap',
    title: 'Zero-Downtime Search Reindexing with Atomic Alias Swaps',
    prompt: 'How do you change an analyzed field mapping or stemming algorithm on a live 500M-document search index without taking search offline?',
    subject: 'high-level-design',
    topic: 'Search and Discovery',
    subtopic: 'Operations',
    difficulty: 'advanced',
    questionType: 'architecture',
    requiredKnowledge: ['Aliases', 'CDC', 'Bulk indexing'],
    companies: ['amazon', 'meta', 'google', 'airbnb'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'Never let applications hit physical versioned index names directly. Route reads and writes through an alias pointing at `products_v1`. Build `products_v2` with the new mapping, dual-write or buffer live CDC changes, backfill historical rows via tuned bulk batches (`refresh_interval: -1`), verify counts and offline NDCG relevance, then flip the alias atomically from `products_v1` to `products_v2` in one cluster state operation.',
      simpleExplanation: 'Instead of tearing down a busy store while shoppers are inside, build the upgraded store right next door, stock the shelves, forward every new delivery to both doors, verify everything checks out, and instantly swing the street sign over to the new entrance.',
      technicalExplanation: 'Lucene postings lists and field types are immutable once written into segments, so switching a `text` field to `keyword`, altering analyzer stemmers, or changing primary shard counts cannot happen in place. Create `products_v2` configured explicitly (`dynamic: strict`) with temporary backfill settings (`number_of_replicas: 0`, `refresh_interval: -1`) to maximize bulk indexing throughput while minimizing merge CPU overhead. Meanwhile, write live mutations via Kafka/CDC consumer offsets so newer updates carry higher source version numbers than stale historical backfill snapshots, preventing old records from overwriting fresh edits (use optimistic external versioning `version_type: external`). Before swapping traffic, restore replica count and normal refresh intervals, warm query caches with shadow replay traffic, compare total document counts plus offline NDCG/MRR scores against production, and issue a single atomic `_aliases` action removing `products_v1` and adding `products_v2`. Keep `products_v1` online briefly so rolling back an unexpected relevance regression takes one instant reverse alias swap rather than hours of emergency rebuilding.',
      realWorldExample: 'Large retail catalogs perform quarterly analyzer and vector-model upgrades behind read/write aliases so mobile apps never experience 404 index errors or partial empty search results.',
      commonMistakes: [
        'Letting an older backfill batch overwrite a newer live update because optimistic external versioning was omitted.',
        'Deleting `products_v1` immediately after swapping before monitoring p95 latency, zero-result rate, and click metrics.',
      ],
      edgeCases: [
        'When changing embedding models with different dimensions, keep both vector fields temporarily or rebuild into `v2` before flipping traffic because mixed-dimension vectors cannot compare directly.',
      ],
      interviewReadyAnswer: 'Point traffic at an alias (`products_read`) rather than `products_v1`. Create `products_v2`, backfill with tuned bulk settings while capturing live CDC deltas using external version numbers to prevent stale overwrites, validate counts and relevance offline, warm replicas, and atomically swap the alias while keeping `v1` ready for instant rollback.',
      followUps: [
        {
          question: 'Why disable replicas and refresh during initial bulk backfill?',
          answer: 'Zero replicas cut duplicate segment indexing work in half and `refresh_interval: -1` prevents creating thousands of tiny throwaway segments every second until loading completes.',
        },
        {
          question: 'What protects you from stale backfill records overwriting live user edits?',
          answer: 'External version numbers (`version = source_updated_at_epoch_ms` or DB sequence ID) instruct ES/OS to reject any incoming doc whose version is older than the currently stored copy.',
        },
      ],
      relatedLessonIds: ['LES-124'],
      relatedQuestionIds: ['hld-0004'],
      references: [],
    },
  },
  {
    id: 'hld-0006',
    slug: 'multi-region-hybrid-search-architecture',
    title: 'Multi-Region Hybrid Search with Local Low-Latency Reads',
    prompt: 'Design a global product and document search system serving users across US, EU, and APAC under 80 ms p95 latency while supporting both BM25 keywords, semantic vectors, and strict tenant ACLs.',
    subject: 'high-level-design',
    topic: 'Search and Discovery',
    subtopic: 'Multi-Region Design',
    difficulty: 'expert',
    questionType: 'system_design',
    requiredKnowledge: ['Hybrid search', 'Multi-region replication', 'Zero-trust ACLs'],
    companies: ['google', 'amazon', 'microsoft', 'snowflake'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 97,
    answer: {
      directAnswer: 'Serve reads strictly from local regional follower search clusters synchronized asynchronously from a durable primary database via CDC pipelines, keeping cross-ocean RTT off the user path. On every query, run parallel BM25 and dense vector ANN retrieval guarded by mandatory gateway `tenant_id` pre-filters, merge top-50 candidate lists via Reciprocal Rank Fusion (RRF), apply lightweight reranking on top 20, and return paginated results via `search_after`.',
      simpleExplanation: 'Put a fast local copy of the library in America, Europe, and Asia so readers never wait for an airplane to fetch a page. When a new book publishes, ship the update asynchronously to all branches. At each branch, check both exact words and overall meaning in parallel, lock every shelf to the reader company permissions first, combine the two rankings fairly, and show the best answers right away.',
      technicalExplanation: 'Synchronous quorum replication across continents adds 100 to 250 ms RTT to every bulk indexing batch and reduces write availability during submarine cable partitions. Instead, treat PostgreSQL or a regional durable datastore as the system of record, publish committed mutations via transactional outbox or Debezium CDC into Kafka, run embedding inference asynchronously in batched GPU workers, and apply idempotent externally versioned bulk writes into a leader search cluster. Cross-cluster replication (or parallel regional consumers) feeds local follower clusters in US, EU, and APAC while keeping regional residency data pinned inside compliant jurisdictions where mandated (for example keeping EU PII indices isolated in EU). Inside each region, enforce a zero-trust query gateway that injects mandatory `tenant_id` and ACL filter clauses before BM25 and HNSW execution, never post-filtering in app memory. Execute lexical and dense queries in parallel inside a tight timeout budget (for example 40 ms): if the vector engine degrades, gracefully degrade to BM25-only rather than failing the whole search page. Fuse ranks with RRF (`sum(1 / (60 + rank))`), optionally pass the top 20 candidates to a compact cross-encoder reranker if latency budget permits, and track zero-result rate, click position, replication lag, and Recall@K continuously. Route deep pages through `search_after` + PIT, protect clusters with token-bucket rate limits and strict regex/wildcard caps, and retain prior versioned indices behind aliases for instant rollback during embedding or analyzer upgrades.',
      realWorldExample: 'Hypothetical global SaaS workspace search (educational simulation): 150M documents split by data residency zone, local regional ES/OS replicas serving ~45 ms p95 hybrid search with graceful BM25 fallback.',
      commonMistakes: [
        'Attempting synchronous multi-region writes across search shards and killing bulk ingestion throughput.',
        'Allowing one slow vector shard or reranker GPU to hang the entire search page instead of degrading cleanly to cached BM25.',
      ],
      edgeCases: [
        'When regional data-residency laws forbid copying EU documents to US clusters, partition clusters by residency region and route tenant queries exclusively to their home jurisdiction.',
      ],
      interviewReadyAnswer: 'Use regional local follower clusters fed asynchronously via CDC + batched embedding workers so user queries never cross oceans. Inject mandatory `tenant_id` ACL pre-filters at the gateway, run BM25 and dense vector ANN in parallel with graceful BM25 fallback, merge ranks using RRF, rerank the top 20 when budget allows, and respect regional data residency boundaries.',
      followUps: [
        {
          question: 'How do you handle a degraded embedding service during peak traffic?',
          answer: 'Use a strict circuit breaker timeout (~25 ms) around query embedding; on timeout or error, fall back smoothly to BM25 + cached synonym expansion rather than returning HTTP 500.',
        },
        {
          question: 'Why enforce `dfs_query_then_fetch` rarely in global multi-shard systems?',
          answer: 'Global DF/IDF gathering adds an extra network round-trip per query. Only enable it on small skewed shards where uneven term stats visibly damage ranking quality.',
        },
      ],
      relatedLessonIds: ['LES-124', 'LES-125'],
      relatedQuestionIds: ['hld-0005', 'ai-0002'],
      references: [],
    },
  },
];
