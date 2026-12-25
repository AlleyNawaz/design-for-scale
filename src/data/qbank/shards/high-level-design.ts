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
];
