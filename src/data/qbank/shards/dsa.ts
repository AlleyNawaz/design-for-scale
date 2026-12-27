import type { QBankQuestion } from '@/domain/qbank-schema';
import { MATH_DSA_QUESTIONS } from '../mathematics-engineering-items.ts';
import { GAME_DSA_QUESTIONS } from '../game-engineering-items.ts';
import { ROBOTICS_DSA_QUESTIONS } from '../robotics-engineering-items.ts';

export const DSA_QUESTIONS: QBankQuestion[] = [
  {
    id: 'dsa-0001',
    slug: 'how-hashmap-works-internally',
    title: 'How a Hash Map Works Internally',
    prompt: 'How does a Hash Map provide average O(1) lookup, insertion, and deletion, and what happens when collisions occur?',
    subject: 'dsa',
    topic: 'Hash Tables',
    subtopic: 'Collision Resolution',
    difficulty: 'beginner',
    questionType: 'algorithm',
    language: 'typescript',
    requiredKnowledge: ['Arrays', 'Hashing basics'],
    companies: ['google', 'amazon', 'meta', 'microsoft', 'uber', 'yahoo'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'A hash map computes a numeric hash of each key, maps that integer to a bucket index using modulo or bitmasking on an internal array, and stores the entry there. When two keys land in the same bucket (a collision), the map resolves it using separate chaining (linked lists or trees) or open addressing (probing nearby slots).',
      simpleExplanation: 'Think of a library where a quick formula turns any book title into a shelf number. Usually you walk straight to that shelf and find your book instantly. If two books map to the same shelf number, you keep a neat mini-stack on that shelf and check just those few books.',
      technicalExplanation: 'Operations run in O(1) average time when the hash function spreads keys uniformly and the load factor (entries divided by capacity) stays below a threshold such as 0.75. When exceeded, the table allocates a larger backing array (typically 2x) and rehashes every entry. Worst-case lookup degrades to O(n) if all keys collide into one bucket, though Java 8+ converts long bucket chains (length >= 8) into balanced red-black trees for O(log n) worst-case bounds.',
      realWorldExample: 'API gateways cache user sessions, rate-limit counters, and idempotency keys in hash maps (Redis hashes or in-memory maps) to avoid scanning millions of records per request.',
      codeExample: {
        language: 'typescript',
        title: 'Minimal separate-chaining hash map',
        code: `class SimpleHashMap<V> {
  private buckets: Array<Array<[string, V]>>;

  constructor(private capacity = 8) {
    this.buckets = Array.from({ length: capacity }, () => []);
  }

  private index(key: string): number {
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) {
      h ^= key.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) % this.capacity;
  }

  set(key: string, value: V): void {
    const bucket = this.buckets[this.index(key)];
    const hit = bucket.find(([k]) => k === key);
    if (hit) hit[1] = value;
    else bucket.push([key, value]);
  }

  get(key: string): V | undefined {
    const bucket = this.buckets[this.index(key)];
    return bucket.find(([k]) => k === key)?.[1];
  }
}

const map = new SimpleHashMap<number>();
map.set('api', 200);
map.set('db', 5432);
console.log(map.get('api'), map.get('missing'));`,
        expectedOutput: '200 undefined',
        explanation: 'FNV-1a hashes the string key into a 32-bit unsigned integer, maps it into a bucket slot, and scans only the short array at that slot.',
        complexity: 'Average O(1) get/set. Worst-case O(n) if all keys collide into one bucket.',
        edgeCases: ['Production implementations add dynamic resizing when load factor crosses ~0.75 to avoid long chains.'],
      },
      commonMistakes: [
        'Forgetting to handle key updates by pushing duplicate keys into the same bucket.',
        'Using mutable objects as hash map keys: mutating the field after insertion makes the key unfindable.',
      ],
      edgeCases: [
        'Hash-flooding denial-of-service attacks deliberately craft keys that collide into one bucket; modern runtimes randomize hash seeds per process (SipHash) to defeat them.',
      ],
      interviewReadyAnswer: 'A hash map hashes each key to an index in an underlying array for average O(1) access. Collisions are resolved via separate chaining or open addressing. Keeping the load factor low with periodic resizing (usually 2x) preserves constant-time performance, while randomized hash seeds protect against collision-flooding attacks.',
      followUps: [
        {
          question: 'When does open addressing beat separate chaining?',
          answer: 'Open addressing (linear or quadratic probing) packs entries inside one contiguous array without pointer nodes, giving much better CPU cache locality at moderate load factors. However, deletions require tombstone markers and performance drops faster near 100 percent full.',
        },
        {
          question: 'Why does a hash map resize occasionally cost O(n) yet still stay O(1) amortized?',
          answer: 'Doubling capacity means you only pay the O(n) rehash after inserting n/2 new items. Spreading that O(n) cost across those n/2 insertions yields O(1) amortized work per insert.',
        },
      ],
      relatedLessonIds: ['LES-027'],
      relatedQuestionIds: ['dsa-0002'],
      references: [],
    },
  },
  {
    id: 'dsa-0002',
    slug: 'design-lru-cache-o1',
    title: 'Design an O(1) LRU Cache',
    prompt: 'Implement an LRU (Least Recently Used) cache supporting O(1) `get` and `put` operations.',
    subject: 'dsa',
    topic: 'Hash Tables',
    subtopic: 'Linked List + Map',
    difficulty: 'intermediate',
    questionType: 'coding',
    language: 'typescript',
    requiredKnowledge: ['Hash maps', 'Doubly linked lists'],
    companies: ['google', 'amazon', 'meta', 'microsoft', 'uber', 'stripe', 'bloomberg'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 98,
    answer: {
      directAnswer: 'Combine a hash map (for O(1) key lookup) with a doubly linked list (for O(1) move-to-front and eviction from the tail). Every `get` or `put` moves the accessed node to the head; when full, remove the node right before the tail.',
      simpleExplanation: 'Imagine a stack of books you read often. When you pick up a book, you place it back on top so you remember it is fresh. If your shelf runs out of space, you remove the dusty book at the bottom. A directory index (hash map) tells you instantly where any book sits in the pile.',
      technicalExplanation: 'Using dummy head and tail sentinel nodes avoids null-pointer edge cases when inserting into an empty list or removing the sole item. Removing any node takes O(1) only because the list is doubly linked (`prev` and `next` pointers). JavaScript `Map` also preserves insertion order, allowing an even shorter solution, but interviewers normally expect the explicit doubly linked list to prove pointer mastery.',
      realWorldExample: 'Operating system page caches, CDN edge nodes, and Redis eviction policies rely on LRU (or approximated LRU/LFU) to keep hot records in fast RAM while evicting cold entries automatically.',
      codeExample: {
        language: 'typescript',
        title: 'O(1) LRU Cache with doubly linked list and sentinel nodes',
        code: `class LRUNode {
  prev: LRUNode | null = null;
  next: LRUNode | null = null;
  constructor(public key: number, public val: number) {}
}

class LRUCache {
  private map = new Map<number, LRUNode>();
  private head = new LRUNode(0, 0);
  private tail = new LRUNode(0, 0);

  constructor(private capacity: number) {
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  private remove(node: LRUNode): void {
    node.prev!.next = node.next;
    node.next!.prev = node.prev;
  }

  private pushFront(node: LRUNode): void {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next!.prev = node;
    this.head.next = node;
  }

  get(key: number): number {
    const node = this.map.get(key);
    if (!node) return -1;
    this.remove(node);
    this.pushFront(node);
    return node.val;
  }

  put(key: number, value: number): void {
    if (this.capacity <= 0) return;
    const existing = this.map.get(key);
    if (existing) {
      existing.val = value;
      this.remove(existing);
      this.pushFront(existing);
      return;
    }
    if (this.map.size >= this.capacity) {
      const lru = this.tail.prev!;
      this.remove(lru);
      this.map.delete(lru.key);
    }
    const created = new LRUNode(key, value);
    this.map.set(key, created);
    this.pushFront(created);
  }
}

const cache = new LRUCache(2);
cache.put(1, 10);
cache.put(2, 20);
console.log(cache.get(1));
cache.put(3, 30);
console.log(cache.get(2), cache.get(3));`,
        expectedOutput: `10
-1 30`,
        explanation: 'Accessing key 1 moves it ahead of key 2, so inserting key 3 evicts key 2 (the least recently used entry).',
        complexity: 'Time: O(1) for both get and put. Space: O(capacity).',
        edgeCases: ['Capacity 0 must return immediately without mutating sentinel pointers. Updating an existing key must NOT evict another key.'],
      },
      commonMistakes: [
        'Forgetting to delete the evicted node key from the hash map, leaving stale entries and leaking memory.',
        'Forgetting that `put` on an already existing key counts as recent use and must move that node to the front.',
      ],
      edgeCases: [
        'Under a one-off sequential scan larger than cache size, pure LRU evicts genuinely hot working-set items (scan pollution). Production systems often favor LFU or TinyLFU.',
      ],
      interviewReadyAnswer: 'I pair a hash map storing key-to-node pointers with a doubly linked list ordered from most recently used at the head to least recently used at the tail, using dummy sentinel nodes for clean updates. Both `get` and `put` unlink and re-insert nodes in O(1) time and evict the tail node when over capacity.',
      followUps: [
        {
          question: 'How does Redis implement LRU without maintaining one global doubly linked list?',
          answer: 'Redis uses approximated LRU: it stores a small timestamp on each key, randomly samples a handful of keys (default 5) when eviction is needed, and evicts the oldest one in that sample. That saves pointer memory and achieves accuracy close to exact LRU.',
        },
        {
          question: 'How do you make an LRU cache thread-safe under high read concurrency?',
          answer: 'A single global mutex causes contention because even `get()` mutates list order. Sharding the cache into 16 or 32 independent segments (each with its own lock) or batching recency updates cuts contention dramatically.',
        },
      ],
      relatedLessonIds: ['caching-eviction-stampedes'],
      relatedQuestionIds: ['dsa-0001'],
      references: [],
    },
  },
  {
    id: 'dsa-0003',
    slug: 'two-sum-hashmap-solution',
    title: 'Two Sum in Linear Time',
    prompt: 'Given an integer array and a target sum, return the indices of two distinct elements that add up to the target in O(n) time.',
    subject: 'dsa',
    topic: 'Arrays and Strings',
    subtopic: 'Complement Lookup',
    difficulty: 'beginner',
    questionType: 'coding',
    language: 'typescript',
    requiredKnowledge: ['Arrays', 'Hash maps'],
    companies: ['google', 'amazon', 'meta', 'microsoft', 'adobe', 'apple'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Iterate through the array once while storing each seen value and its index in a hash map. For each element `x`, check whether `target - x` is already in the map; if so, return both indices immediately.',
      simpleExplanation: 'Instead of comparing every pair of numbers (slow when the list grows), keep a quick notebook of numbers you have already passed. For each new number, just ask: have I already seen the partner number needed to reach the target?',
      technicalExplanation: 'Checking the complement before inserting the current element ensures you never accidentally match an element with itself when `x * 2 === target`. It also naturally handles duplicate valid pairs like `[3, 3]` with target `6` because the first `3` is already recorded when the second `3` arrives.',
      realWorldExample: 'Financial reconciliation scripts match offsetting debit and credit ledger items across large daily batches using hash lookups instead of nested O(n^2) loops.',
      codeExample: {
        language: 'typescript',
        title: 'Single-pass O(n) Two Sum',
        code: `function twoSum(nums: number[], target: number): [number, number] | null {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) {
      return [seen.get(need)!, i];
    }
    seen.set(nums[i], i);
  }
  return null;
}

console.log(twoSum([2, 7, 11, 15], 9));
console.log(twoSum([3, 3], 6));`,
        expectedOutput: `[ 0, 1 ]
[ 0, 1 ]`,
        explanation: 'Each lookup and insert runs in average O(1), returning the earliest valid index pair in one linear scan.',
        complexity: 'Time: O(n) average. Space: O(n) for the map.',
        edgeCases: ['Handles negative integers, duplicate numbers, and returns null when no pair exists.'],
      },
      commonMistakes: [
        'Populating the entire map first and returning the same index twice for `nums[i] * 2 === target`.',
        'Sorting the array without tracking original indices when indices (not values) are required.',
      ],
      edgeCases: [
        'If the input is already sorted and memory is constrained, two pointers from both ends solve the problem in O(n) time and O(1) extra space.',
      ],
      interviewReadyAnswer: 'I scan the array once, checking whether `target - num` already exists in a hash map of value to index before inserting the current value. That runs in O(n) time and O(n) space and cleanly avoids pairing an element with itself.',
      followUps: [
        {
          question: 'How does the solution change if the input array is already sorted?',
          answer: 'Use two pointers starting at index 0 and n - 1. Move left forward if the sum is too small and right backward if the sum is too large, achieving O(n) time with O(1) extra space.',
        },
        {
          question: 'How do you extend this pattern to Three Sum?',
          answer: 'Sort the array, fix one element `i`, skip duplicates, and run the O(n) two-pointer scan on the remaining suffix for total O(n^2) time.',
        },
      ],
      relatedLessonIds: ['LES-027'],
      relatedQuestionIds: ['dsa-0001'],
      references: [],
    },
  },
  {
    id: 'dsa-0004',
    slug: 'dijkstra-shortest-path-vs-bellman-ford',
    title: 'Dijkstra Shortest Path and Negative Weight Failure',
    prompt: 'How does Dijkstra algorithm find shortest paths in weighted graphs, and why does it fail when edge weights can be negative?',
    subject: 'dsa',
    topic: 'Graphs',
    subtopic: 'Shortest Path',
    difficulty: 'intermediate',
    questionType: 'algorithm',
    language: 'typescript',
    requiredKnowledge: ['Graphs', 'Priority queues (heaps)'],
    companies: ['google', 'uber', 'meta', 'amazon', 'linkedin'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'Dijkstra repeatedly pops the unvisited node with the smallest known distance from a min-heap and relaxes its outgoing edges. It assumes edge weights are non-negative so that once a node is popped, no future path through remaining nodes can ever be shorter.',
      simpleExplanation: 'Imagine exploring cities starting from home, always walking to the closest unvisited city next. Because every road adds positive distance, taking a detour through a farther city can never produce a shortcut. If a magical road had negative distance, that detour might suddenly beat the path you already locked in.',
      technicalExplanation: 'With a binary min-heap and adjacency list, Dijkstra runs in O((V + E) log V) time. When popping `(dist, u)`, stale heap entries (`dist > best[u]`) are skipped. That greedy invariant holds strictly because all edges `w >= 0` guarantee `dist[u] + w >= dist[u]`. A single negative edge breaks this invariant, allowing an already-settled node to be reached more cheaply later.',
      realWorldExample: 'Navigation apps use Dijkstra (extended with A* heuristics or contraction hierarchies) to compute fastest driving routes across road graphs where travel times are always positive.',
      codeExample: {
        language: 'typescript',
        title: 'Dijkstra shortest paths on non-negative graph (simple sorted queue for clarity)',
        code: `type Edge = [to: number, weight: number];

function dijkstra(n: number, adj: Edge[][], start: number): number[] {
  const dist = Array<number>(n).fill(Infinity);
  dist[start] = 0;
  const pq: Array<[d: number, u: number]> = [[0, start]];

  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0]); // Use a binary min-heap in production for O(log V)
    const [d, u] = pq.shift()!;
    if (d > dist[u]) continue;
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;
        pq.push([dist[v], v]);
      }
    }
  }
  return dist;
}

const graph: Edge[][] = [
  [[1, 4], [2, 1]],
  [[3, 1]],
  [[1, 2], [3, 5]],
  [],
];
console.log(dijkstra(4, graph, 0));`,
        expectedOutput: '[ 0, 3, 1, 4 ]',
        explanation: 'Path 0 -> 2 -> 1 -> 3 costs 1 + 2 + 1 = 4, beating direct 0 -> 1 -> 3 (cost 5).',
        complexity: 'O((V + E) log V) with a binary heap. Space: O(V + E).',
        edgeCases: ['Unreachable vertices stay Infinity. Note: replace array sorting with a real min-heap in interviews or large graphs.'],
      },
      commonMistakes: [
        'Forgetting to skip stale heap entries (`if (d > dist[u]) continue`), causing wasted re-relaxation.',
        'Claiming Dijkstra always fails only on negative cycles (even a single negative edge with no cycle breaks it).',
      ],
      edgeCases: [
        'For graphs with negative weights, use Bellman-Ford (O(VE)), which also detects negative cycles.',
      ],
      interviewReadyAnswer: 'Dijkstra uses a min-heap to greedily settle the closest unvisited node and relax its neighbors in O((V + E) log V). It fails with negative weights because its core invariant assumes extending a longer path can never reduce total distance. When negative edges exist, switch to Bellman-Ford.',
      followUps: [
        {
          question: 'When is BFS faster than Dijkstra?',
          answer: 'When every edge has identical weight (unweighted graph), a plain FIFO queue visits vertices in exact non-decreasing distance order in O(V + E), skipping the log V heap overhead.',
        },
        {
          question: 'How does A* improve on Dijkstra for map routing?',
          answer: 'A* adds an admissible heuristic (such as straight-line distance to the goal) to prioritize nodes pointing toward the destination, exploring far fewer vertices while preserving optimality.',
        },
      ],
      relatedLessonIds: ['LES-032'],
      relatedQuestionIds: ['dsa-0005'],
      references: [],
    },
  },
  {
    id: 'dsa-0005',
    slug: 'topological-sort-cycle-detection-kahn',
    title: 'Topological Sort and Cycle Detection with Kahn Algorithm',
    prompt: 'How do you compute a valid build or task execution order with dependencies, and how do you detect circular dependencies?',
    subject: 'dsa',
    topic: 'Graphs',
    subtopic: 'Topological Sort',
    difficulty: 'intermediate',
    questionType: 'algorithm',
    language: 'typescript',
    requiredKnowledge: ['Directed graphs', 'Queues'],
    companies: ['google', 'amazon', 'meta', 'airbnb', 'snowflake'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Use Kahn algorithm (BFS topological sort): compute each node in-degree, enqueue all nodes with in-degree 0, repeatedly pop a node into the output, and decrement its neighbors in-degrees. If fewer than N nodes are emitted, the graph contains a cycle and no valid order exists.',
      simpleExplanation: 'Think of university courses with prerequisites. First take every course with zero prerequisites. Each time you finish a course, cross it off the prerequisite list of other courses. If you still have unstarted courses left when nobody has zero prerequisites left, those courses block each other in a circle.',
      technicalExplanation: 'Every vertex and directed edge is processed exactly once, giving linear O(V + E) time. A directed acyclic graph (DAG) always has at least one vertex with in-degree 0. Removing it leaves a smaller DAG, so induction guarantees all V vertices get appended. A cycle keeps every member in-degree >= 1 forever, making `order.length < numNodes` an exact cycle test.',
      realWorldExample: 'Package managers (npm, cargo), CI/CD build graphs (Bazel, Make), and data-warehouse orchestrators (Airflow, dbt) run topological sorts to execute tasks strictly after their upstream dependencies finish.',
      codeExample: {
        language: 'typescript',
        title: 'Kahn BFS topological sort with cycle check',
        code: `function topoSort(n: number, edges: Array<[number, number]>): number[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  const indeg = Array<number>(n).fill(0);

  for (const [u, v] of edges) {
    adj[u].push(v);
    indeg[v] += 1;
  }

  const queue: number[] = [];
  for (let i = 0; i < n; i++) {
    if (indeg[i] === 0) queue.push(i);
  }

  const order: number[] = [];
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head];
    order.push(u);
    for (const v of adj[u]) {
      indeg[v] -= 1;
      if (indeg[v] === 0) queue.push(v);
    }
  }
  return order.length === n ? order : [];
}

console.log('DAG:', topoSort(4, [[0, 1], [0, 2], [1, 3], [2, 3]]));
console.log('Cycle:', topoSort(2, [[0, 1], [1, 0]]));`,
        expectedOutput: `DAG: [ 0, 1, 2, 3 ]
Cycle: []`,
        explanation: 'Nodes 1 and 2 unlock only after node 0 finishes; node 3 unlocks after both 1 and 2 complete. The cyclic input emits zero nodes.',
        complexity: 'Time: O(V + E). Space: O(V + E).',
        edgeCases: ['Multiple valid topological orders often exist; use a min-heap instead of a plain queue if lexicographically smallest order is required.'],
      },
      commonMistakes: [
        'Forgetting to check `order.length === n` and returning a partial list when a cycle exists.',
        'Calling `queue.shift()` repeatedly in JavaScript arrays (O(n) per shift) instead of using a head index pointer.',
      ],
      edgeCases: [
        'Disconnected components with isolated nodes still appear safely because every node with initial in-degree 0 gets enqueued.',
      ],
      interviewReadyAnswer: 'I track each node in-degree, seed a queue with all zero in-degree nodes, and peel them off layer by layer while decrementing neighbors. This runs in O(V + E). If the resulting order has fewer than N nodes, a circular dependency exists.',
      followUps: [
        {
          question: 'How does DFS detect cycles differently from Kahn algorithm?',
          answer: 'DFS colors nodes as unvisited (0), visiting/on-stack (1), and finished (2). Encountering an edge pointing to a visiting (1) node proves a back-edge cycle exists.',
        },
        {
          question: 'How can you find parallel execution batches for a CI build?',
          answer: 'Process Kahn BFS one level (current queue size) at a time. Every task popped in the same wave has zero remaining unmet dependencies and can run concurrently.',
        },
      ],
      relatedLessonIds: ['LES-032'],
      relatedQuestionIds: ['dsa-0004'],
      references: [],
    },
  },
  {
    id: 'dsa-0006',
    slug: 'dynamic-programming-memoization-vs-tabulation',
    title: 'Dynamic Programming: Memoization vs Tabulation',
    prompt: 'When should you use Dynamic Programming, and what are the real trade-offs between top-down memoization and bottom-up tabulation?',
    subject: 'dsa',
    topic: 'Dynamic Programming',
    subtopic: 'Memoization vs Tabulation',
    difficulty: 'advanced',
    questionType: 'comparison',
    language: 'typescript',
    requiredKnowledge: ['Recursion', 'Complexity analysis'],
    companies: ['google', 'meta', 'amazon', 'microsoft', 'bloomberg'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Use Dynamic Programming when a problem has overlapping subproblems and optimal substructure. Top-down memoization writes natural recursion with a cache (computing only reachable states); bottom-up tabulation fills a table iteratively (avoiding recursion stack overflow and unlocking space optimization).',
      simpleExplanation: 'Imagine solving a big jigsaw where the same small corner keeps appearing in several questions. Instead of rebuilding it every time, write down its answer once. Memoization solves from the big question down and caches answers as needed; tabulation builds from tiny answers up until reaching the target.',
      technicalExplanation: 'Without caching, naive recursive solutions recompute identical subproblems exponentially (for example, Fibonacci takes O(2^n)). Caching reduces time to O(number of states x work per state). Memoization uses O(depth) call stack space in addition to the cache table, risking stack overflow when depth hits tens of thousands. Tabulation iterates in strict topological order of dependencies, often allowing rolling arrays that cut space from O(n) or O(n*m) down to O(1) or O(m).',
      realWorldExample: 'Diff tools (`git diff`), spell checkers (edit distance), route cost optimization, and knapsack-style cloud bin-packing planners rely heavily on DP tables.',
      codeExample: {
        language: 'typescript',
        title: 'Climbing stairs: O(1)-space bottom-up tabulation',
        code: `function climbStairs(n: number): number {
  if (n <= 2) return n;
  let prev2 = 1; // ways(1)
  let prev1 = 2; // ways(2)
  for (let i = 3; i <= n; i++) {
    const curr = prev1 + prev2;
    prev2 = prev1;
    prev1 = curr;
  }
  return prev1;
}

console.log('n=5:', climbStairs(5), 'n=10:', climbStairs(10));`,
        expectedOutput: 'n=5: 8 n=10: 89',
        explanation: 'Each step depends only on the previous two states, so bottom-up tabulation compresses storage from O(n) down to O(1).',
        complexity: 'Time: O(n). Space: O(1).',
        edgeCases: ['For very large n, Fibonacci-like counts overflow standard 53-bit JavaScript safe integers around n=78; use BigInt when needed.'],
      },
      comparison: {
        labelA: 'Top-Down Memoization',
        labelB: 'Bottom-Up Tabulation',
        rows: [
          { dimension: 'Ease of writing', optionA: 'Matches recurrence directly', optionB: 'Requires explicit dependency order' },
          { dimension: 'States computed', optionA: 'Only reachable states', optionB: 'All table cells up to target' },
          { dimension: 'Stack overflow risk', optionA: 'Yes, for deep recursion', optionB: 'No, purely iterative' },
          { dimension: 'Space optimization', optionA: 'Harder (full cache kept)', optionB: 'Easy with rolling variables' },
        ],
      },
      commonMistakes: [
        'Forgetting to define the exact meaning of `dp[i]` before writing transitions.',
        'Using greedy heuristics on problems like coin change with arbitrary denominations where greedy fails.',
      ],
      edgeCases: [
        'When state keys are sparse (for example, large jumps across integers up to 10^9), top-down memoization with a hash map beats allocating an enormous dense array.',
      ],
      interviewReadyAnswer: 'DP applies when subproblems repeat and optimal solutions build from optimal sub-solutions. Memoization starts recursively from the goal and caches only needed states; tabulation builds iteratively from base cases, avoiding call-stack limits and making rolling-array space compression straightforward.',
      followUps: [
        {
          question: 'When does a greedy algorithm fail where DP succeeds?',
          answer: 'Consider coins `[1, 3, 4]` and target `6`. Greedy picks `4 + 1 + 1` (3 coins), whereas DP finds `3 + 3` (2 coins) because greedy never reconsiders earlier local choices.',
        },
        {
          question: 'How do you identify the state dimensions of a DP problem?',
          answer: 'List the exact minimal variables that change between recursive calls and uniquely determine the subproblem result (such as `(index, remainingBudget)`).',
        },
      ],
      relatedLessonIds: ['LES-033'],
      relatedQuestionIds: ['dsa-0001'],
      references: [],
    },
  },
  {
    id: 'dsa-0007',
    slug: 'two-pointer-sorted-postings-intersection',
    title: 'Two-Pointer Sorted Postings List Intersection',
    prompt: 'How do search engines intersect two sorted document ID postings lists in O(|A| + |B|) time, and how do skip pointers speed up skewed lists?',
    subject: 'dsa',
    topic: 'Two Pointers',
    subtopic: 'Sorted Merge',
    difficulty: 'beginner',
    questionType: 'algorithm',
    language: 'typescript',
    requiredKnowledge: ['Sorted arrays', 'Two pointers'],
    companies: ['google', 'amazon', 'meta', 'microsoft'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Maintain pointer `i` on list A and pointer `j` on list B. If `A[i] === B[j]`, emit the match and advance both pointers; otherwise advance whichever pointer points to the smaller ID. When one list is massively shorter (say 100 vs 5 million), add skip pointers or binary search (`galloping`) into the longer list to achieve O(|A| log |B|).',
      simpleExplanation: 'Imagine checking which names appear on two alphabetized attendance sheets. Put one finger at the top of each page. When they match, write down the name and move both fingers down. Otherwise, slide only the finger sitting on the earlier letter.',
      technicalExplanation: 'Because inverted index postings lists store doc IDs in strictly ascending order, moving the smaller pointer can never skip a valid match. Standard two-pointer merge takes O(|A| + |B|) comparisons and zero extra hash-table memory. In real Lucene segments, postings are split into compressed blocks accompanied by skip tables holding max docID per block so `advance(target)` jumps straight past irrelevant blocks during `rare AND common` queries.',
      realWorldExample: 'Intersecting `"kubernetes"` (5,000 docs) with `"the"` (2,000,000 docs) finishes in microseconds via skip pointers rather than decoding all 2 million integers.',
      codeExample: {
        language: 'typescript',
        title: 'Linear two-pointer sorted postings intersection',
        code: `function intersectPostings(a: number[], b: number[]): number[] {
  const out: number[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push(a[i]);
      i += 1;
      j += 1;
    } else if (a[i] < b[j]) {
      i += 1;
    } else {
      j += 1;
    }
  }
  return out;
}

console.log(intersectPostings([1, 4, 9, 15], [4, 7, 15, 22]));`,
        expectedOutput: '[ 4, 15 ]',
        explanation: 'Because both postings lists are strictly ascending, advancing the smaller pointer never skips any shared document ID.',
        complexity: 'Time: O(|A| + |B|). Space: O(1) auxiliary beyond output array.',
        edgeCases: ['Empty postings list returns [] immediately in O(1).'],
      },
      commonMistakes: [
        'Converting a 5M-entry postings list into a HashSet on every query, wasting heap and GC.',
        'Intersecting longest lists first instead of sorting query terms ascending by document frequency.',
      ],
      edgeCases: [
        'Duplicate doc IDs inside an uncompacted postings list would emit duplicates unless deduplicated during segment write or merge.',
      ],
      interviewReadyAnswer: 'Use a two-pointer scan advancing whichever sorted list holds the smaller docID in O(|A| + |B|) time and O(1) extra space. For heavily skewed lists (`rare AND common`), always sort terms rarest-first and use skip pointers or binary search to skip blocks in the long list.',
      followUps: [
        {
          question: 'Why start multi-term boolean AND intersections with the rarest term?',
          answer: 'The smallest postings list immediately caps the maximum possible result count and lets you leap ahead rapidly in every longer list.',
        },
        {
          question: 'How does delta encoding shrink sorted postings lists?',
          answer: 'Instead of storing full 32-bit docIDs `[1000, 1003, 1009]`, store tiny gaps `[1000, 3, 6]`, which pack tightly into variable-byte or bit-packed blocks.',
        },
      ],
      relatedLessonIds: ['LES-124'],
      relatedQuestionIds: ['dsa-0005'],
      references: [],
    },
  },
  {
    id: 'dsa-0008',
    slug: 'geohash-boundary-seam-neighbor-expansion',
    title: 'Fixing the Geohash Boundary-Edge Miss Bug',
    prompt: 'Two coffee shops sit 50 meters apart yet fail to match using Geohash prefix filtering. Why does that happen and what exact lookup fixes it?',
    subject: 'dsa',
    topic: 'Hashing',
    subtopic: 'Spatial Hashing',
    difficulty: 'intermediate',
    questionType: 'debugging',
    requiredKnowledge: ['Geohash', 'Z-order curves', 'Haversine'],
    companies: ['uber', 'airbnb', 'google', 'amazon'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Geohash maps 2D space onto a 1D Z-order curve string. Two points sitting inches apart on opposite sides of a grid cell boundary (such as the equator or prime meridian) can have completely different prefixes. Fix it by expanding the lookup to the target cell plus all 8 surrounding neighbor cells, then refining candidates with exact spherical Haversine distance.',
      simpleExplanation: 'Think of ZIP codes or street borders. Two houses right across the road from each other belong to different ZIP codes. If you only search inside your own ZIP code, you miss your neighbor directly across the street. Checking your cell plus all 8 touching border cells fixes it completely.',
      technicalExplanation: 'Geohash interleaves longitude and latitude bisection bits into a Base32 string. Prefix truncation works great for grouping inside one rectangle, yet fails sharply across recursive split lines (worst case at `0 deg` latitude or `0 deg` longitude where the very first characters diverge completely). Every proximity query must therefore compute the 9-cell neighborhood (center + N/S/E/W/NE/NW/SE/SW) at the precision matching the desired radius, deduplicate fetched candidates, and discard corner false positives using Haversine or PostGIS geography distance.',
      realWorldExample: 'Nearby clinic search across Greenwich (`lon 0.000`) failed silently until neighbor-cell expansion replaced single-prefix SQL `LIKE "u10%"` queries.',
      commonMistakes: [
        'Querying only `WHERE geohash LIKE :prefix%` without checking the 8 neighboring cells.',
        'Skipping final Haversine filtering and returning diagonal corner points outside the requested radius.',
      ],
      edgeCases: [
        'Near the poles or the 180-degree antimeridian, longitude wraps around and cell widths distort sharply; consider S2 or H3 spherical grids instead.',
      ],
      interviewReadyAnswer: 'Adjacent points across a Z-order seam diverge completely in Geohash prefix characters. Always fetch the target cell plus all 8 neighboring cells at an appropriate precision, then apply exact Haversine distance filtering to drop corner false positives.',
      followUps: [
        {
          question: 'How does Uber H3 improve over Geohash for radius rings?',
          answer: 'Hexagons have 6 equidistant neighbors rather than 4 edge + 4 farther diagonal square neighbors, making k-ring expansion more uniform.',
        },
        {
          question: 'Why avoid raw Euclidean distance on latitude/longitude degrees?',
          answer: 'Degrees of longitude shrink toward the poles proportionally to `cos(latitude)`, causing large east-west errors at mid and high latitudes.',
        },
      ],
      relatedLessonIds: ['LES-125'],
      relatedQuestionIds: ['hld-0003'],
      references: [],
    },
  },
  {
    id: 'dsa-0009',
    slug: 'levenshtein-edit-distance-fuzzy-search',
    title: 'Fuzzy Search and Levenshtein Edit Distance Optimization',
    prompt: 'How do search engines compute edit distance for typo tolerance, and why is naive O(N * L * M) Levenshtein scanning across an entire dictionary too slow?',
    subject: 'dsa',
    topic: 'Dynamic Programming',
    subtopic: 'String Matching',
    difficulty: 'intermediate',
    questionType: 'algorithm',
    requiredKnowledge: ['Dynamic programming', 'Tries / FST'],
    companies: ['google', 'amazon', 'meta', 'shopify'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Levenshtein distance counts minimum single-character insertions, deletions, or substitutions via dynamic programming in O(L * M) time (O(min(L, M)) space with two rows). Running it against millions of vocabulary terms per keystroke is far too slow; Lucene compiles a Levenshtein automaton and intersects it directly with a compact Finite State Transducer (FST) term dictionary in sub-millisecond time.',
      simpleExplanation: 'Instead of comparing a misspelled word against every single word in a giant dictionary one by one, the search engine turns the typo rule into a tiny maze and walks only the matching letter paths inside its alphabetical index tree, ignoring 99.9 percent of unrelated words immediately.',
      technicalExplanation: 'With bounded edit distance `d` (typically 1 or 2), naive DP skips length differences exceeding `d` trivially, yet scanning 5 million distinct dictionary terms still burns milliseconds per query. Modern search engines (Lucene, Elasticsearch, OpenSearch) build a deterministic Levenshtein automaton for `(query, maxEdits)` and traverse the sorted term dictionary FST in lockstep, pruning entire prefixes instantly whenever the automaton enters a rejecting dead state. Adding `prefix_length >= 1` (requiring exact first letter) reduces branching exponentially while still catching most real typos.',
      realWorldExample: 'E-commerce autocomplete combines edge n-grams for clean prefix typing with Damerau-Levenshtein fuzziness (counting adjacent transpositions like `"serach"` -> `"search"` as distance 1).',
      codeExample: {
        language: 'typescript',
        title: 'Space-optimized Levenshtein edit distance',
        code: `function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[b.length];
}

console.log(editDistance('serch', 'search'));`,
        expectedOutput: '1',
        explanation: 'Keeps only one rolling DP row representing deletions, insertions, and substitutions to compute minimum edit count.',
        complexity: 'Time: O(L * M). Space: O(M).',
        edgeCases: ['Early exit immediately when |L - M| exceeds maxEdits.'],
      },
      commonMistakes: [
        'Allowing `editDistance = 2` on short 2- or 3-letter acronyms, returning wildly unrelated matches.',
        'Forgetting adjacent character transpositions (Damerau-Levenshtein vs plain Levenshtein).',
      ],
      edgeCases: [
        'High fuzziness with Unicode scripts or large dictionaries can expand to thousands of terms; cap `max_expansions` strictly (for example 50).',
      ],
      interviewReadyAnswer: 'Compute pairwise edit distance with space-optimized DP (`O(min(L, M))` space). In production search dictionaries, intersect a Levenshtein automaton directly against the sorted FST term index with small `maxEdits` (1 or 2), `prefix_length`, and `max_expansions` to avoid scanning unrelated terms.',
      followUps: [
        {
          question: 'How does Damerau-Levenshtein differ from standard Levenshtein?',
          answer: 'Damerau-Levenshtein treats swapping two adjacent characters (for example `"hte"` -> `"the"`) as 1 edit instead of 2, matching common keyboard typos better.',
        },
        {
          question: 'Why enforce `prefix_length >= 1` on fuzzy queries?',
          answer: 'Users rarely mistype the very first character, and fixing it cuts the search automaton branch factor dramatically on the first dictionary level.',
        },
      ],
      relatedLessonIds: ['LES-124'],
      relatedQuestionIds: ['dsa-0007'],
      references: [],
    },
  },
  {
    id: 'dsa-0010',
    slug: 'dijkstra-negative-weights-bellman-ford',
    title: 'Why Dijkstra Fails on Negative Edge Weights vs Bellman-Ford',
    prompt: 'Explain with a counterexample why Dijkstra shortest-path algorithm breaks on negative edge weights, and when to switch to Bellman-Ford.',
    subject: 'dsa',
    topic: 'Graph Algorithms',
    subtopic: 'Shortest Paths',
    difficulty: 'intermediate',
    questionType: 'algorithm',
    requiredKnowledge: ['Greedy algorithms', 'Graphs', 'Heaps'],
    companies: ['google', 'meta', 'amazon', 'uber'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Dijkstra assumes popping the smallest tentative distance finalizes that vertex forever because future non-negative edges can only keep paths equal or longer. A negative edge later discovered along another route can reduce an already finalized vertex distance, violating the greedy invariant. Use Bellman-Ford (O(VE)) when negative weights exist; it relaxes every edge V-1 times and also detects negative-weight cycles on a Vth pass.',
      simpleExplanation: 'Imagine choosing the cheapest taxi fare into town and immediately locking the ticket permanently. If a second route charges a tiny bit more up front and then hands you a $100 cashback coupon at the end, locking the first route early misses the real bargain.',
      technicalExplanation: 'Counterexample: edges `S -> A (4)`, `S -> B (5)`, `B -> A (-3)`. Dijkstra pops `A` at cost 4 first and marks it settled. Later `B` pops at cost 5 and discovers `B -> A` giving total cost `5 + (-3) = 2 < 4`. Re-opening nodes turns Dijkstra exponential on crafted graphs. Bellman-Ford iterates all edges `V-1` times guaranteeing shortest simple paths across up to `V-1` edges even with negative weights, and detects reachable negative cycles if any edge relaxes further on iteration `V`.',
      realWorldExample: 'Road routing uses non-negative distances (Dijkstra/A*); currency arbitrage and constraint systems allow negative log-rates (Bellman-Ford).',
      codeExample: {
        language: 'typescript',
        title: 'Bellman-Ford relaxation with negative cycle check',
        code: `export function bellmanFord(n: number, edges: Array<[number, number, number]>, src: number) {
  const dist = Array(n).fill(Infinity);
  dist[src] = 0;
  for (let i = 0; i < n - 1; i += 1) {
    for (const [u, v, w] of edges) {
      if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    }
  }
  const hasNegCycle = edges.some(([u, v, w]) => dist[u] + w < dist[v]);
  return { dist, hasNegCycle };
}`,
        explanation: 'Relaxes all edges V-1 times; a further relaxation on pass V proves a reachable negative cycle exists.',
        expectedOutput: 'Returns dist=[0,2,5] for S->A(4), S->B(5), B->A(-3) with hasNegCycle=false.',
      },
      commonMistakes: [
        'Assuming simply shifting all edge weights by +C fixes Dijkstra (wrong: paths with fewer edges get boosted unequally).',
        'Ignoring unreachable `Infinity` checks when relaxing edges.',
      ],
      edgeCases: [
        'Graphs with a negative-weight cycle have no finite shortest path for reachable nodes downstream.',
      ],
      interviewReadyAnswer: 'Dijkstra finalizes vertices greedily assuming edges never shrink distances; a negative edge later invalidates settled distances (`S->A:4, S->B:5, B->A:-3`). Use Bellman-Ford (O(VE)) for negative weights and negative-cycle detection.',
      followUps: [
        { question: 'Why does adding +K to every edge NOT preserve shortest paths?', answer: 'A 10-edge path gains +10K while a 2-edge path gains only +2K, distorting route choices.' },
        { question: 'Which shortest-path algorithm works in O(V+E) on unweighted graphs?', answer: 'Plain Breadth-First Search (BFS).' },
      ],
      relatedLessonIds: ['LES-032'],
      relatedQuestionIds: ['dsa-0011'],
      references: [],
    },
  },
  {
    id: 'dsa-0011',
    slug: 'sliding-window-longest-unique-substring',
    title: 'Sliding Window Pattern: Longest Substring Without Repeating Characters',
    prompt: 'Solve Longest Substring Without Repeating Characters in O(N) time and explain why sliding window fails when negative numbers break monotonicity.',
    subject: 'dsa',
    topic: 'Arrays & Strings',
    subtopic: 'Sliding Window',
    difficulty: 'intermediate',
    questionType: 'algorithm',
    requiredKnowledge: ['Sliding window', 'Hash maps', 'Strings'],
    companies: ['meta', 'amazon', 'microsoft', 'bloomberg'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Maintain a window `[left, right]` plus a Map storing each character most-recent index. Advance `right` across the string; if `s[right]` was seen at index `>= left`, jump `left` directly to `lastSeen + 1` so the window stays duplicate-free in O(N) total time and O(min(N, alphabet)) space.',
      simpleExplanation: 'Move a stretching rubber frame across the letters. Whenever the right edge bumps into a letter already sitting inside the frame, snap the left edge just past the older twin instead of starting over from scratch.',
      technicalExplanation: 'Note the subtle bug guarding `seen.get(ch) >= left`: characters last seen BEFORE `left` already exited the window and must NEVER drag `left` backward! Sliding windows work whenever expanding monotonically grows some constraint (unique count, positive sum) and shrinking monotonically relieves it. When negative numbers enter a target-sum subarray problem, shrinking can raise the sum, breaking sliding window guarantees; switch to Prefix Sum + Hash Map instead.',
      realWorldExample: 'Network tokenizers and log-window deduplicators maintain bounded O(1)-amortized sliding frames.',
      codeExample: {
        language: 'typescript',
        title: 'O(N) sliding window with last-seen jump',
        code: `export function longestUnique(s: string): number {
  const seen = new Map<string, number>();
  let left = 0;
  let best = 0;
  for (let r = 0; r < s.length; r += 1) {
    if (seen.has(s[r]) && seen.get(s[r])! >= left) left = seen.get(s[r])! + 1;
    seen.set(s[r], r);
    best = Math.max(best, r - left + 1);
  }
  return best;
}`,
        explanation: 'Checking >= left prevents stale indices outside the current window from dragging left backward.',
        expectedOutput: 'longestUnique("abcabcbb") === 3, longestUnique("abba") === 2.',
      },
      commonMistakes: [
        'Forgetting `&& seen.get(ch) >= left` (fails on `"abba"` returning 3 instead of 2).',
        'Attempting sliding window on subarray sum = K with negative integers.',
      ],
      edgeCases: [
        'Empty string (`"" -> 0`), all identical chars (`"aaaa" -> 1`), Unicode surrogate pairs.',
      ],
      interviewReadyAnswer: 'Track `left` and a last-seen character index map, jumping `left = last + 1` only when `last >= left`. Runs in O(N) time and O(min(N,K)) space; switch to Prefix Sum maps when negatives break window monotonicity.',
      followUps: [
        { question: 'Test your code quickly on `"abba"` mentally.', answer: 'At index 3 (`a`), seen[a]=0 < left=2, so `left` stays 2 yielding length 2.' },
        { question: 'How would you handle multi-GB streaming characters?', answer: 'Bounded alphabet map keeps state tiny while discarding outdated positions.' },
      ],
      relatedLessonIds: ['LES-029'],
      relatedQuestionIds: ['dsa-0010', 'dsa-0012'],
      references: [],
    },
  },
  {
    id: 'dsa-0012',
    slug: 'kahn-topological-sort-cycle-detection',
    title: 'Detecting Cycles & Ordering Dependencies with Kahn Topological Sort',
    prompt: 'Given course prerequisites `[course, prereq]`, how do you return a valid study order and detect impossible circular dependencies in O(V + E)?',
    subject: 'dsa',
    topic: 'Graph Algorithms',
    subtopic: 'Topological Sort',
    difficulty: 'intermediate',
    questionType: 'algorithm',
    requiredKnowledge: ['BFS', 'DAGs', 'Indegrees'],
    companies: ['google', 'amazon', 'meta', 'linkedin'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Compute each node `indegree` (count of unmet prerequisites), push every zero-indegree node into a BFS queue, and repeatedly pop a node, append it to the output order, and decrement neighbors indegrees (enqueueing any hitting zero). If output length equals `V`, it is a valid topological order; if shorter, a cycle trapped the remaining nodes.',
      simpleExplanation: 'Take classes with zero remaining prerequisites first. Each time you finish one, cross it off every follow-up class checklist. If leftover classes still wait on each other at the end, you discovered a circular dependency.',
      technicalExplanation: 'Kahn BFS naturally runs iteratively (zero Python/JS recursion-depth overflow on deep 100k-node DAGs!) and emits one exact cycle-free execution order usable in build systems, package managers, and Airflow/ETL DAG schedulers. Time and space are both O(V + E). Note edge direction carefully: for prerequisite `[a, b]` ("take `b` before `a`"), direct the edge `b -> a` so `indegree[a]` increments.',
      realWorldExample: 'CI build graphs, Terraform resource dependency plans, and dbt model DAGs all run topological ordering with cycle detection.',
      codeExample: {
        language: 'typescript',
        title: 'Kahn BFS topological sort with cycle check',
        code: `export function topoOrder(n: number, prereqs: Array<[number, number]>): number[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  const deg = Array<number>(n).fill(0);
  for (const [a, b] of prereqs) { adj[b].push(a); deg[a] += 1; }
  const q: number[] = [];
  for (let i = 0; i < n; i += 1) if (deg[i] === 0) q.push(i);
  const out: number[] = [];
  while (q.length > 0) {
    const u = q.shift()!;
    out.push(u);
    for (const v of adj[u]) if (--deg[v] === 0) q.push(v);
  }
  return out.length === n ? out : [];
}`,
        explanation: 'Nodes trapped in a cycle never reach indegree 0, so out.length < n cleanly exposes cyclic graphs.',
        expectedOutput: 'topoOrder(2, [[1,0]]) => [0,1]; cyclic [[1,0],[0,1]] => [].',
      },
      commonMistakes: [
        'Reversing edge direction and outputting prerequisites AFTER dependent courses.',
        'Forgetting isolated nodes with 0 edges.',
      ],
      edgeCases: [
        'Disconnected graphs, self-loops `[0, 0]`, duplicate prerequisite pairs.',
      ],
      interviewReadyAnswer: 'Run Kahn BFS over directed edges `prereq -> course`, queue zero-indegree nodes, decrement dependents, and compare `out.length === n` to detect cycles cleanly in O(V+E) without recursion-limit risks.',
      followUps: [
        { question: 'How do you output the lexicographically smallest valid order?', answer: 'Swap the FIFO queue for a min-heap (priority queue) picking the smallest ready vertex first.' },
        { question: 'How does DFS 3-color cycle detection compare?', answer: 'DFS uses 0/1/2 visiting states (unvisited/on-stack/done) and reverses post-order, though deep chains can overflow call stacks.' },
      ],
      relatedLessonIds: ['LES-032'],
      relatedQuestionIds: ['dsa-0010', 'dsa-0013'],
      references: [],
    },
  },
  {
    id: 'dsa-0013',
    slug: 'coin-change-dp-vs-greedy-counterexample',
    title: 'Dynamic Programming: Coin Change & Why Greedy Fails',
    prompt: 'Explain why greedy coin selection fails for minimum coins on arbitrary denominations, define the DP state and transition, and implement bottom-up tabulation.',
    subject: 'dsa',
    topic: 'Dynamic Programming',
    subtopic: '1D Tabulation',
    difficulty: 'intermediate',
    questionType: 'algorithm',
    requiredKnowledge: ['Dynamic programming', 'Greedy proofs', 'Tabulation'],
    companies: ['amazon', 'google', 'microsoft', 'adobe'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Greedy fails because picking the largest coin does not preserve global optimality for non-canonical coin sets: with coins `[1, 3, 4]` and target `6`, greedy picks `4 + 1 + 1` (3 coins) instead of `3 + 3` (2 coins). Define `dp[a]` as the minimum coins needed to form exact amount `a`, initialize `dp[0] = 0` and rest `Infinity`, and compute `dp[a] = min(dp[a], dp[a - c] + 1)` across every coin `c <= a` in O(amount * coins) time.',
      simpleExplanation: 'Always grabbing the biggest bill works cleanly for standard US money, yet fails on odd coin sets. Dynamic programming builds the cheapest answer for $1, $2, $3 up to your target so every bigger step simply adds one coin to an already proven best smaller step.',
      technicalExplanation: 'Bottom-up tabulation avoids recursive memoization stack overhead when `amount` is large. Returning `dp[amount] === Infinity ? -1 : dp[amount]` cleanly handles impossible targets (like coins `[2]` targeting `3`). Contrast the loop order against Coin Change II (number of combinations): counting combinations puts the `coin` loop OUTSIDE `amount` so `[1,2]` and `[2,1]` count once, whereas minimum-coin minimization permits either order safely.',
      realWorldExample: 'Resource pack sizing, postage optimization, and vending change dispensing rely on DP when coin supplies are irregular.',
      codeExample: {
        language: 'typescript',
        title: 'Bottom-up minimum coins DP',
        code: `export function coinChange(coins: number[], amount: number): number {
  const dp = Array<number>(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a += 1) {
    for (const c of coins) {
      if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
        explanation: 'Computes optimal substructure bottom-up from 0 to amount, avoiding recursive overhead and greedy traps.',
        expectedOutput: 'coinChange([1,3,4], 6) === 2, coinChange([2], 3) === -1.',
      },
      commonMistakes: [
        'Proposing greedy largest-first without testing a small counterexample.',
        'Returning `Infinity` instead of `-1` on unreachable amounts.',
      ],
      edgeCases: [
        '`amount === 0` returns `0`; unsorted coin lists; impossible sums.',
      ],
      interviewReadyAnswer: 'Show greedy fails (`[1,3,4]` target `6`: `4+1+1` vs optimal `3+3`), then define `dp[a]` = min coins for sum `a` with `dp[0]=0` and transition `min(dp[a-c]+1)` in O(A*C) time and O(A) space.',
      followUps: [
        { question: 'How do you reconstruct the actual coins chosen?', answer: 'Maintain a parallel `parentCoin[a]` array recording which coin achieved the minimum, then walk backward from `amount`.' },
        { question: 'When does US coin greedy work?', answer: 'Canonical coin systems satisfy mathematical dominance properties guaranteeing largest-first optimality.' },
      ],
      relatedLessonIds: ['LES-033'],
      relatedQuestionIds: ['dsa-0012'],
      references: [],
    },
  },
  dsaQuestion({
    id: 'dsa-0014',
    slug: 'avl-rotation-restores-height-balance',
    title: 'AVL Rotations Restore Height Balance',
    prompt: 'After inserting 30, then 20, then 10 into an empty AVL tree, which rotation restores balance, what is the new root, and why is a plain BST allowed to become a linked list?',
    topic: 'Trees',
    subtopic: 'AVL rotations',
    difficulty: 'beginner',
    questionType: 'algorithm',
    lessons: ['LES-030'],
    related: ['dsa-0015'],
    direct: 'The insertions create a left-left chain. A right rotation at 30 makes 20 the root, with 10 on the left and 30 on the right. A plain BST has no balance rule, so the same ordered inserts become a height-3 list and searches degrade toward linear time.',
    simple: 'An AVL tree watches the height of the left and right child. If one side grows too tall, it rotates nodes until both sides differ by at most one. A plain binary search tree only keeps smaller keys left and larger keys right, so sorted inserts can make a long chain.',
    technical: 'AVL balance is height(left) minus height(right). After inserting 30, 20, and 10, node 30 has balance 2 and its left child 20 also leans left. The left-left case is repaired by a right rotation at 30. The new root is 20, height stays logarithmic for this tiny tree, and inorder order remains 10, 20, 30. Other cases need left, left-right, or right-left rotations. LES-030 already introduces AVL and red-black trees. The algorithm laboratory steps AVL insertion on bounded keys. A rotation preserves the search-tree order and changes only local parent and child links. Height updates must follow the rotation, or later balance checks read stale heights.',
    example: 'A dictionary that receives already sorted keys needs a balanced tree or a hash table. A plain BST would make each later lookup walk the whole chain.',
    interview: 'Name the left-left case, the right rotation, the new root 20, and the reason a plain BST can become linear.',
    code: {
      language: 'text',
      title: 'Left-left insert sequence',
      code: 'insert 30\ninsert 20\ninsert 10\nright-rotate at 30\nroot becomes 20',
      explanation: 'The sequence is the teaching AVL case. It is not a measured tree benchmark.',
      expectedOutput: 'Root 20 with children 10 and 30.',
    },
  }),
  dsaQuestion({
    id: 'dsa-0015',
    slug: 'union-find-path-compression-and-union-by-rank',
    title: 'Union-Find Path Compression and Union by Rank',
    prompt: 'How do path compression and union by rank keep union-find nearly constant time, and what connectivity question does the structure answer?',
    topic: 'Disjoint sets',
    subtopic: 'Union-find',
    difficulty: 'intermediate',
    questionType: 'algorithm',
    lessons: ['LES-031'],
    related: ['dsa-0014'],
    direct: 'Union-find stores a forest of parent pointers. Find follows parents to a root and can compress the path so later finds are short. Union by rank attaches the shorter tree under the taller one. Together they answer whether two items are in the same component and support Kruskal minimum spanning trees.',
    simple: 'Each item starts alone. Union joins two groups. Find asks which group an item belongs to. Compression and rank keep those questions from walking long chains.',
    technical: 'Without care, a sequence of unions can create a linked list and make find linear. Union by rank or size keeps trees shallow. Path compression sets nodes on a find path to point nearer the root. The amortized cost is inverse Ackermann, which is treated as nearly constant for practical sizes. The structure does not store the actual path between items, only connectivity. Kruskal sorts edges and unions endpoints when they are in different components. LES-031 already introduces union-find. The teaching laboratory bounds the number of items. Deleting an arbitrary edge is not a cheap union-find operation, which is a common design limit.',
    example: 'A network tool can union machines that share a cable and later ask whether two machines are already connected before adding a redundant link.',
    interview: 'Explain parent roots, path compression, union by rank, and that the structure answers connectivity rather than path reconstruction by itself.',
    code: {
      language: 'text',
      title: 'Teaching union-find steps',
      code: 'union(0,1)\nunion(1,2)\nfind(0) == find(2)\nfind(0) != find(3)',
      explanation: 'The steps show connectivity after two unions.',
      expectedOutput: '0 and 2 share a component. 3 remains separate.',
    },
  }),
  dsaQuestion({
    id: 'dsa-0016',
    slug: 'kmp-prefix-function-and-fallback',
    title: 'KMP Prefix Function and Mismatch Fallback',
    prompt: 'What does the KMP prefix function store, what is the prefix function of ababaca, and why can KMP skip rechecking characters that a naive scan would revisit?',
    topic: 'Strings',
    subtopic: 'Knuth-Morris-Pratt',
    difficulty: 'intermediate',
    questionType: 'algorithm',
    lessons: ['LES-034'],
    related: ['dsa-0017'],
    direct: 'The prefix value at index i is the length of the longest proper prefix of the pattern slice ending at i that is also a suffix of that slice. For ababaca the values are 0,0,1,2,3,0,1. On a mismatch, KMP falls back through those values instead of restarting the pattern at the next text character.',
    simple: 'KMP remembers how much of the pattern already matches itself. After a mismatch it reuses that overlap instead of starting the comparison over from scratch.',
    technical: 'A naive matcher can take Theta(n m) time on repetitive text. KMP builds the prefix table in Theta(m) and scans the text in Theta(n). When text and pattern characters differ, the next pattern index is the prefix value of the previous matched prefix. Overlapping matches are reported by falling back after a full match rather than skipping ahead by the whole pattern length. LES-034 already introduces string matching. The laboratory bounds string length and shows the same prefix values. A rolling hash in Rabin-Karp is a different method and must still confirm candidate matches because hashes can collide.',
    example: 'A log scanner looking for a repeated error token can use KMP so a long near-match does not restart from the first character of the pattern every time.',
    interview: 'Define the prefix value, quote 0,0,1,2,3,0,1 for ababaca, and explain fallback after a mismatch.',
    code: {
      language: 'text',
      title: 'Prefix function example',
      code: 'pattern = ababaca\nprefix  = 0 0 1 2 3 0 1',
      explanation: 'These values are the documented KMP prefix function for that pattern.',
      expectedOutput: '0,0,1,2,3,0,1',
    },
  }),
  dsaQuestion({
    id: 'dsa-0017',
    slug: 'dijkstra-refuses-negative-edge-weights',
    title: 'Why Dijkstra Refuses Negative Edge Weights',
    prompt: 'Why is Dijkstra invalid on a graph with a negative edge, what should a laboratory do instead of silently running it, and when is Bellman-Ford the documented alternative?',
    topic: 'Graphs',
    subtopic: 'Shortest paths',
    difficulty: 'intermediate',
    questionType: 'conceptual',
    lessons: ['LES-032'],
    related: ['dsa-0010'],
    direct: 'Dijkstra settles a vertex when it leaves the priority structure, assuming no later edge can produce a smaller distance. A negative edge can do exactly that, so a settled distance may be wrong. A correct laboratory refuses Dijkstra and points to Bellman-Ford, which relaxes every edge repeatedly and can also report a reachable negative cycle.',
    simple: 'Dijkstra assumes every road has a non-negative cost. If one road can reduce a distance after a city was declared finished, the finished answer can be wrong.',
    technical: 'The greedy settlement proof uses non-negative weights. On edges 0 to 1 weight 4, 0 to 2 weight 5, and 1 to 2 weight -2, a premature settlement of node 2 at distance 5 misses the later path of cost 2. Bellman-Ford handles that case and detects a cycle whose total weight is negative. Adding a constant to every weight does not repair Dijkstra, because paths with different lengths change by different amounts. LES-032 already covers shortest paths. The graph workbench returns an explicit refusal for negative weights. Unreachable nodes stay unreachable and must not be reported as distance zero.',
    example: 'A routing model that includes a rebate or a negative residual edge cannot use plain Dijkstra and still claim a shortest path.',
    interview: 'State the non-negative requirement, give the refusal behavior, and name Bellman-Ford for negative weights.',
    code: {
      language: 'text',
      title: 'Negative edge fixture',
      code: '0->1 weight 4\n0->2 weight 5\n1->2 weight -2\nDijkstra: refuse\nBellman-Ford distance to 2: 2',
      explanation: 'The fixture is a teaching graph, not a measured network.',
      expectedOutput: 'Dijkstra is refused. Bellman-Ford returns distance 2.',
    },
  }),
  dsaQuestion({
    id: 'dsa-0018',
    slug: 'amortized-dynamic-array-resize',
    title: 'Amortized Cost of Dynamic Array Resize',
    prompt: 'Why can appending to a dynamic array be amortized O(1) even though a resize copies every existing element, and how is that different from a worst-case O(n) append?',
    topic: 'Complexity',
    subtopic: 'Amortized analysis',
    difficulty: 'intermediate',
    questionType: 'technical_explanation',
    lessons: ['LES-025', 'LES-026'],
    related: ['dsa-0001'],
    direct: 'Most appends write one slot and cost O(1). When the array is full, a doubling resize copies n elements and costs O(n). Doubling means those expensive copies happen rarely enough that the average cost per append over a long sequence stays constant. One individual append can still be worst-case O(n).',
    simple: 'The array usually has a free slot. Occasionally it copies everything into a larger array. Because the capacity doubles, the rare copies are paid for by the many cheap appends that follow.',
    technical: 'Aggregate analysis sums the copy costs 1 + 2 + 4 + ... + n, which is less than 2n, so n appends cost O(n) total and O(1) amortized each. The accounting method can charge extra tokens on cheap appends and spend them on the next copy. The potential method uses unused capacity as stored potential. LES-025 already introduces amortized complexity, and LES-026 covers dynamic arrays. Amortized O(1) is not a latency guarantee for the resize itself. A real service may still see a tail-latency spike on the copying append, which is why some systems grow incrementally or preallocate. This answer does not invent a measured pause time.',
    example: 'A request buffer that doubles when full can report constant amortized append cost and still need a note that one append copies the whole buffer.',
    interview: 'Separate the rare O(n) resize from the O(1) amortized append, and mention doubling as the reason the copies stay affordable.',
    code: {
      language: 'text',
      title: 'Doubling copy sizes',
      code: 'capacity 1,2,4,8,...,n\ncopy costs sum to less than 2n\nn appends => O(1) amortized',
      explanation: 'The sum is an analytical argument, not a benchmark.',
      expectedOutput: 'Amortized O(1) append, worst-case O(n) on resize.',
    },
  }),
  dsaQuestion({
    id: 'dsa-0019',
    slug: 'segment-tree-range-sum-and-point-update',
    title: 'Segment Tree Range Sum and Point Update',
    prompt: 'How does a segment tree answer a range-sum query and a point update in logarithmic time, and when is a prefix-sum array the better choice?',
    topic: 'Trees',
    subtopic: 'Segment trees',
    difficulty: 'advanced',
    questionType: 'algorithm',
    lessons: ['LES-031'],
    related: ['dsa-0015'],
    direct: 'A segment tree stores partial sums on ranges of the array. A query combines O(log n) stored segments that cover the requested interval. A point update walks from the leaf to the root and recomputes O(log n) nodes. A prefix-sum array answers static range sums in O(1) after O(n) preprocessing, but a point update then costs O(n) if every later prefix must be rebuilt.',
    simple: 'The tree keeps sums for halves, quarters, and so on. A range question adds a few of those pieces. Changing one value only repairs the pieces that contain it.',
    technical: 'Build is O(n). Query and point update are O(log n) in the usual recursive or iterative layout. The invariant is that each internal node stores the sum of its children, or another associative combine operation. Fenwick trees solve a similar prefix problem with a smaller constant and less direct range storage. LES-029 already covers prefix sums, and LES-031 covers heaps and tries; the segment tree is the update-friendly range structure added in the algorithm laboratory. The teaching tree is bounded in length. Lazy propagation is needed for range updates and is a separate extension. An incorrect combine that is not associative will make query results depend on the split.',
    example: 'A dashboard that both updates one counter and asks for a sum over a time window can use a segment tree instead of rebuilding every prefix after each write.',
    interview: 'State O(log n) query and update, the node-sum invariant, and the static prefix-sum alternative.',
    code: {
      language: 'text',
      title: 'Teaching range sum',
      code: 'values = [1,3,5,7]\nquery 1..2 = 8\nupdate index 1 to 10\nquery 1..2 = 15',
      explanation: 'These are exact sums on the teaching array.',
      expectedOutput: '8 before the update and 15 after it.',
    },
  }),
  dsaQuestion({
    id: 'dsa-0020',
    slug: 'bloom-filter-false-positives-not-false-negatives',
    title: 'Bloom Filter False Positives and Exact Sets',
    prompt: 'What guarantee does a Bloom filter give, which error can it make, and why must a system that needs exact membership keep a separate authoritative set?',
    topic: 'Probabilistic structures',
    subtopic: 'Bloom filters',
    difficulty: 'advanced',
    questionType: 'conceptual',
    lessons: ['LES-034'],
    related: ['dsa-0001'],
    direct: 'A Bloom filter can say that a key is definitely absent or possibly present. It can return a false positive when unrelated bits happen to be set. It does not return a false negative for a key that was inserted and never removed in the basic model. Exact membership still needs a hash table, tree, or other authoritative store.',
    simple: 'The filter is a cheap maybe. If it says no, the key is not there. If it says yes, the key might be there, so the system still has to check the real store when a mistake would be costly.',
    technical: 'Insertion sets several hash-derived bits. A query reports present only when every required bit is set. As the filter fills, the false-positive rate rises. Basic Bloom filters do not delete safely because clearing a bit may erase evidence for another key. Counting variants exist and cost more memory. LES-034 already mentions randomized structures. A Bloom filter is useful in front of a slower exact lookup, such as skipping a disk read for a definitely missing key. It is the wrong structure for a uniqueness constraint that cannot tolerate a false present answer. This answer does not invent a measured false-positive percentage for an unnamed filter size.',
    example: 'A storage engine can consult a Bloom filter before reading a disk block. A negative answer skips the read. A positive answer still performs the exact lookup.',
    interview: 'State no false negatives in the basic insert-only model, possible false positives, and the need for an exact store when membership must be certain.',
    code: {
      language: 'text',
      title: 'Membership answers',
      code: 'insert key A\nquery A => possibly present\nquery never-inserted B => absent or possibly present\nexact store decides the positive case',
      explanation: 'The sketch shows the guarantee, not a measured error rate.',
      expectedOutput: 'Absent is trustworthy. Present still needs an exact check when correctness requires it.',
    },
  }),
  dsaQuestion({
    id: 'dsa-0021',
    slug: 'np-completeness-verification-versus-solving',
    title: 'NP-Completeness, Verification, and Unsolved P versus NP',
    prompt: 'What is the difference between verifying a certificate and solving an NP-complete decision problem, and what must an engineer refuse to claim about P versus NP?',
    topic: 'Complexity theory',
    subtopic: 'NP-completeness',
    difficulty: 'advanced',
    questionType: 'conceptual',
    lessons: ['LES-019', 'LES-025'],
    related: ['dsa-0022'],
    direct: 'NP asks whether a yes answer has a certificate that can be checked in polynomial time. Solving asks an algorithm to find the answer without being given that certificate. NP-complete problems are in NP and NP-hard. P versus NP is unsolved, so an engineer must not claim that the classes are equal or unequal as a proven fact.',
    simple: 'Checking a proposed answer can be easy even when finding that answer is hard. Nobody has proved whether every quickly checkable decision problem can also be quickly solved.',
    technical: '3-SAT, clique, vertex cover, Hamiltonian cycle, and the decision form of traveling salesperson are classic NP-complete problems. A polynomial-time reduction from problem A to problem B shows that a fast solver for B would give a fast solver for A. The algorithm laboratory can verify a tiny 3-SAT assignment or a proposed vertex cover. That check is not a general solver. Practical slowness of one implementation is not a proof of NP-completeness. Approximation, special cases, and heuristics can still be useful, and a heuristic is not an exact algorithm. The halting problem is a separate undecidable problem and is not merely NP-complete.',
    example: 'A reviewer can check that a proposed set of vertices covers every edge. Finding a smallest such set is the harder search.',
    interview: 'Separate verification from solving, define NP-complete, and state that P versus NP remains unsolved.',
    code: {
      language: 'text',
      title: 'Certificate check',
      code: 'edges 0-1 and 1-2\nproposed cover {1}\nverify: both edges touch 1\nfinding a minimum cover is a different task',
      explanation: 'The check is polynomial for this tiny certificate.',
      expectedOutput: 'The proposed cover is valid. Validity of one certificate does not solve the optimization problem.',
    },
  }),
  dsaQuestion({
    id: 'dsa-0022',
    slug: 'redis-approximated-lru-versus-exact-lru-list',
    title: 'Approximated LRU Eviction versus an Exact LRU List',
    prompt: 'Staff-level: how does an exact LRU cache differ from the Redis eviction approach documented as approximated LRU, and why might a production cache accept that approximation?',
    topic: 'Production structures',
    subtopic: 'Cache eviction',
    difficulty: 'expert',
    questionType: 'comparison',
    lessons: ['LES-027', 'LES-031'],
    related: ['dsa-0002'],
    direct: 'An exact LRU cache keeps a precise recency order, often with a hash map and a doubly linked list, as in the existing LRU design question. Redis documentation says its LRU algorithm approximates least recently used keys by sampling a small number of keys and evicting those with the longest idle time, and that Redis 3.0 added a candidate pool. The documentation says true LRU costs more memory. The teaching model and the Redis product must not be treated as the same implementation.',
    simple: 'An exact list always knows the single least recently used key. The documented Redis approach samples keys and picks a good eviction candidate without storing a full recency list for every key.',
    technical: 'The existing question dsa-0002 covers exact O(1) LRU with a map and a doubly linked list. Redis documentation accessed on 2026-12-27 says eviction runs when cache size exceeds maxmemory, that allkeys-lru evicts least recently used keys, and that the Redis LRU algorithm uses approximation rather than an exact calculation. It also says the reason is memory cost, and that a sample size can be tuned with maxmemory-samples. LFU is documented separately with a Morris counter and decay. A staff answer should cite that documented approximation, keep hit-rate claims tied to measurement, and not invent a production miss ratio. The algorithm route links the Redis case and does not run Redis.',
    example: 'A cache that must stay inside a memory limit may prefer a sampled policy when an exact recency list would consume memory needed for the cached values themselves.',
    interview: 'Contrast the exact map-and-list LRU with the documented Redis sampled approximation, and refuse to invent a hit rate.',
    code: {
      language: 'text',
      title: 'Two eviction models',
      code: 'exact LRU: hash map + recency list\nRedis docs: sample keys, evict longest idle among the sample\nthis app does not run Redis',
      explanation: 'The comparison follows the cited Redis documentation and the existing exact LRU design.',
      expectedOutput: 'The models differ. Claims about Redis stay inside the documentation.',
    },
  }),
  dsaQuestion({
    id: 'dsa-0023',
    slug: 'btree-versus-hash-index-query-shapes',
    title: 'B-tree versus Hash Index Query Shapes',
    prompt: 'Staff-level: according to PostgreSQL documentation, which query shapes fit a default B-tree index and which fit a hash index, and why is that an algorithm choice rather than a slogan?',
    topic: 'Production structures',
    subtopic: 'Database indexes',
    difficulty: 'expert',
    questionType: 'comparison',
    lessons: ['LES-030', 'LES-027'],
    related: ['dsa-0022'],
    direct: 'PostgreSQL documentation says CREATE INDEX creates a B-tree by default, that B-trees handle equality and range comparisons on data that can be sorted, and that hash indexes store a 32-bit hash and handle only equality comparisons with the equal operator. The choice follows the query shape. This app does not run PostgreSQL, and a teaching B-tree is not the database engine.',
    simple: 'If the query asks for a range or an order, a B-tree can help. If the query only asks whether two values are equal, a hash index can be enough. The documentation, not a guessed benchmark, is the source for PostgreSQL.',
    technical: 'The PostgreSQL index-types page accessed on 2026-12-27 says the planner considers a B-tree for less-than, less-or-equal, equal, greater-or-equal, and greater-than comparisons, and that BETWEEN and IN can also use a B-tree. It says B-trees can return sorted order, which is not always faster than scan and sort. Hash indexes are documented as equality-only because they store a hash code. Bitmap scans are documented separately: multiple indexes can be combined, rows are then visited in physical order, and ORDER BY may need a separate sort. Step 46 already has a B+ tree laboratory. A staff answer should connect the documented query operators to the structure and avoid inventing planner costs.',
    example: 'A lookup by exact user id can use equality. A lookup for created_at between two timestamps needs an ordered structure such as a B-tree.',
    interview: 'Cite the documented B-tree and hash roles, separate range from equality, and label the teaching model as not PostgreSQL.',
    code: {
      language: 'sql',
      title: 'Documented index shapes',
      code: "CREATE INDEX ON events (created_at);\nCREATE INDEX ON events USING HASH (user_id);",
      explanation: 'The statements illustrate documented PostgreSQL index choices. This app does not execute them.',
      expectedOutput: 'The first statement uses the default B-tree. The second requests a hash index.',
    },
  }),
  dsaQuestion({
    id: 'dsa-0024',
    slug: 'randomized-quicksort-seed-and-expected-cost',
    title: 'Randomized Quicksort, Seeds, and Expected Cost',
    prompt: 'Why does randomized quicksort choose a random pivot, what does expected O(n log n) mean, and why should an educational simulator publish its seed?',
    topic: 'Randomized algorithms',
    subtopic: 'Randomized quicksort',
    difficulty: 'advanced',
    questionType: 'algorithm',
    lessons: ['LES-028', 'LES-034'],
    related: ['dsa-0018'],
    direct: 'A random pivot makes the quadratic worst case depend on unlucky random choices rather than on a fixed input order that always picks a bad deterministic pivot. The algorithm is still always correct if partitioning is correct. Expected O(n log n) averages over the random choices. A published seed makes a teaching run reproducible.',
    simple: 'Random pivots stop a sorted input from always creating the worst split. The array still ends sorted. The same seed should repeat the same pivot choices in the laboratory.',
    technical: 'Deterministic quicksort with a last-element pivot is quadratic on an already sorted array. Randomized quicksort selects a pivot uniformly from the current range, swaps it into the partition position, and recurses. Correctness follows from the partition invariant. Expected comparison count is O(n log n). A single run can still be slower. The algorithm is Las Vegas: the result is correct and the runtime is random. The teaching simulator uses a documented seed and does not claim a measured runtime. LES-028 covers sorting and LES-023 covers probability. A production shuffle that must be unpredictable needs a different random source than a reproducible lesson.',
    example: 'A classroom demo can replay seed 7 and show the same pivot sequence. A security-sensitive shuffle should not reuse that teaching seed as if it were a secret.',
    interview: 'Explain random pivots, expected cost, always-correct output, and why the seed is published in the lab.',
    code: {
      language: 'text',
      title: 'Seeded randomized sort',
      code: 'input 5,1,4,2,8,3\nseed 7\noutput must be 1,2,3,4,5,8\nrepeating seed 7 repeats the pivot sequence',
      explanation: 'The output order is required. The pivot sequence is reproducible for that seed.',
      expectedOutput: '1,2,3,4,5,8 with the same pivots when the seed is unchanged.',
    },
  }),
  dsaQuestion({
    id: 'dsa-0025',
    slug: 'asymptotic-class-versus-small-input-constants',
    title: 'Asymptotic Class versus Small-Input Constants',
    prompt: 'Why can an asymptotically slower algorithm outperform an asymptotically faster one on a small input, and what must a performance report refuse to invent?',
    topic: 'Performance',
    subtopic: 'Constants and measurement',
    difficulty: 'expert',
    questionType: 'performance_optimization',
    lessons: ['LES-025'],
    related: ['dsa-0018'],
    direct: 'Asymptotic classes describe growth as input size becomes large. On a small input, constants, allocation, cache locality, and simple loops can dominate. Insertion sort can do less work than merge sort on a tiny array even though its worst-case class is worse. A report must not invent millisecond measurements that were never taken.',
    simple: 'Big O ignores constants. A small job can finish sooner with a simple method. A real timing needs a real measurement, a named input, and a named machine.',
    technical: 'Worst-case insertion sort comparisons are n(n-1)/2. A merge-sort comparison model grows like n log n. Those formulas are analytical. They are not durations. Profiling, warmup, variance, and input distribution belong in a measured study. Cache misses and branch mispredicts can reverse a comparison predicted only from operation counts. LES-025 already teaches asymptotic notation. The performance laboratory on the algorithm route reports analytical counts and labels them as not measured runtimes. A staff answer should ask for the input size, the distribution, and whether any number was measured. Hybrid sorts such as TimSort use this small-input fact by switching methods, but a claim about a specific runtime library still needs that library documentation or a measurement.',
    example: 'A planner that sorts eight keys inside a request may reasonably use insertion sort. The same choice for millions of keys needs a different algorithm and a real measurement if latency matters.',
    interview: 'Explain constants and small n, separate formulas from measurements, and refuse invented timings.',
    code: {
      language: 'text',
      title: 'Analytical comparison counts',
      code: 'n = 8\ninsertion worst-case comparisons = 28\nmerge comparison model = ceil(8 * log2 8)\nthese are counts, not milliseconds',
      explanation: 'The numbers are formulas from the teaching model.',
      expectedOutput: 'Analytical counts only. No measured runtime is claimed.',
    },
  }),
  ...MATH_DSA_QUESTIONS,
  ...GAME_DSA_QUESTIONS,
  ...ROBOTICS_DSA_QUESTIONS,
];

function dsaQuestion(input: {
  id: string;
  slug: string;
  title: string;
  prompt: string;
  topic: string;
  subtopic: string;
  difficulty: QBankQuestion['difficulty'];
  questionType: QBankQuestion['questionType'];
  lessons: string[];
  related: string[];
  direct: string;
  simple: string;
  technical: string;
  example: string;
  interview: string;
  code?: { title: string; language: string; code: string; explanation: string; expectedOutput: string };
}): QBankQuestion {
  return {
    id: input.id,
    slug: input.slug,
    title: input.title,
    prompt: input.prompt,
    subject: 'dsa',
    topic: input.topic,
    subtopic: input.subtopic,
    difficulty: input.difficulty,
    questionType: input.questionType,
    language: input.code?.language,
    requiredKnowledge: ['Algorithm basics', 'Complexity vocabulary'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: input.direct,
      simpleExplanation: input.simple,
      technicalExplanation: input.technical,
      realWorldExample: input.example,
      ...(input.code
        ? {
            codeExample: {
              language: input.code.language,
              title: input.code.title,
              code: input.code.code,
              explanation: input.code.explanation,
              expectedOutput: input.code.expectedOutput,
            },
          }
        : {}),
      commonMistakes: [
        'Treating a teaching model or an asymptotic class as a measured production runtime.',
        'Skipping the precondition, such as sorted input, non-negative weights, or an exact membership check.',
      ],
      edgeCases: [
        'Empty input, duplicate keys, unreachable nodes, negative weights, or a different product version can change the correct answer.',
      ],
      interviewReadyAnswer: input.interview,
      followUps: [
        {
          question: 'Which assumption should the answer state first?',
          answer: 'Name the input constraint, the algorithm precondition, and whether any number was measured.',
        },
        {
          question: 'What should stay out of the answer?',
          answer: 'Do not invent benchmarks, claim that P versus NP is solved, or treat a simulator as PostgreSQL or Redis.',
        },
      ],
      relatedLessonIds: input.lessons,
      relatedQuestionIds: input.related,
      references: [],
    },
  };
}
