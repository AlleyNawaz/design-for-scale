import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const DSA_ADVANCED_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-030',
    domainId: 'DOM-05',
    courseId: 'CRS-07',
    moduleId: 'MOD-07-01',
    lessonType: 'algorithm',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-017', 'LES-028'],
    relatedLessonIds: ['LES-031', 'LES-060'],
    prevLessonId: 'LES-029',
    nextLessonId: 'LES-031',
    tags: ['binary-tree', 'bst', 'avl', 'red-black', 'rotations', 'traversal'],
    title: 'Binary Trees, BSTs, AVL Trees and Red-Black Trees',
    summary:
      'Traverse binary trees (preorder, inorder, postorder, level-order), enforce BST invariants, and see how AVL and Red-Black rotations stop skewed O(n) collapse.',
    outcomePreview:
      'You will validate BST invariants across subtrees accurately and compare AVL vs Red-Black balancing trade-offs.',
    whyItMatters:
      'An unbalanced BST fed sorted keys degenerates into a slow linked list (O(n) search!). Self-balancing trees guarantee O(log n) worst-case bounds inside C++ std::map, Java TreeMap, and the Linux scheduler.',
    learningObjectives: [
      'Trace preorder, inorder (sorted on BST), postorder, and level-order BFS traversals.',
      'Validate a BST properly using inherited (min, max) bounds instead of checking only immediate children.',
      'Compare AVL (strict height) against Red-Black (fewer write rotations) balancing trade-offs.',
    ],
    prerequisiteReview: [
      { concept: 'Recursion & Binary Search', recap: 'Balanced binary trees maintain height O(log n), mirroring binary search dynamically.', lessonId: 'LES-017' },
    ],
    coreExplanation: {
      intuition:
        'A BST works like a branching dictionary: every node puts smaller keys left and larger keys right. Rotations are local pointer twists that rebalance a lopsided branch back down to short height without breaking left-to-right sorted order.',
      definition:
        'A Binary Search Tree enforces left < node < right across ALL descendants (not just direct children). AVL trees keep |height(L) - height(R)| <= 1; Red-Black trees relax height to <= 2 * blackHeight for cheaper inserts/deletes.',
      keyTerms: [
        { term: 'Inorder Traversal', meaning: 'Left -> Node -> Right; visits BST keys in ascending sorted order.' },
        { term: 'Tree Rotation', meaning: 'O(1) pointer swap shrinking taller subtree height while preserving BST ordering.' },
        { term: 'AVL vs Red-Black', meaning: 'AVL reads slightly faster (tighter height); Red-Black rotates fewer times on writes.' },
      ],
      mechanics: [
        'Inserting 1, 2, 3, 4, 5 into an unbalanced BST creates a straight right chain of height 5 (O(n) lookups).',
        'AVL guarantees height <= 1.44 log2(n), ideal for read-heavy lookup tables.',
        'Red-Black guarantees height <= 2 log2(n) with at most 2 rotations per insert, ideal for general mutable maps.',
      ],
      internalSteps: [
        'Search/insert walks left if key < cur.val, else right.',
        'Self-balancing variants update balance factor / colors walking upward.',
        'Perform single (LL/RR) or double (LR/RL) rotation wherever imbalance violates invariant.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les030-cmp',
        kind: 'comparison',
        title: 'Balanced tree families compared',
        caption: 'Memory trees favor binary fanout; disk indexes favor huge B+Tree fanout.',
        explanation: 'All three guarantee O(log n) worst-case lookup and sorted range iteration.',
        table: {
          headers: ['Tree', 'Max Height Bound', 'Rebalance Cost', 'Typical Use'],
          rows: [
            ['Unbalanced BST', 'O(n) worst case!', 'None', 'Never in production'],
            ['AVL Tree', '~1.44 log2(n)', 'More rotations on writes', 'Read-heavy in-memory sets'],
            ['Red-Black Tree', '~2.0 log2(n)', 'Fewer rotations (<=2 insert)', 'Java TreeMap, Linux CFS'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why checking only node.left < node < node.right is WRONG',
        scenario: 'Tree has root 10, left child 5, and right child of 5 is 12.',
        steps: [
          'Locally at node 5: 12 > 5 looks valid!',
          'Globally under root 10: node 12 sits inside the LEFT subtree of 10, violating 12 < 10!',
          'Passing inherited bounds (min=-Inf, max=10) into root.left immediately rejects 12 because 12 >= max(10).',
        ],
        conclusion: 'BST validity is a global subtree invariant enforced by passing (min, max) bounds downward.',
      },
    ],
    codeExamples: [
      {
        title: 'Correct BST validator using inherited (min, max) bounds + inorder',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function isValidBST(node, min = -Infinity, max = Infinity) {
  if (!node) return true;
  if (node.val <= min || node.val >= max) return false;
  return isValidBST(node.left, min, node.val) && isValidBST(node.right, node.val, max);
}

const bad = { val: 10, left: { val: 5, right: { val: 12 } }, right: { val: 15 } };
const good = { val: 10, left: { val: 5, right: { val: 7 } }, right: { val: 15 } };
console.log('bad:', isValidBST(bad), '| good:', isValidBST(good));`,
        explanation: [
          'Going left narrows upper bound to node.val; going right raises lower bound to node.val.',
          'Strict <= / >= rejects duplicate keys when unique BST keys are required.',
        ],
        expectedOutput: `bad: false | good: true`,
        executionVerified: true,
        complexity: { time: 'O(N)', space: 'O(H height stack)' },
      },
    ],
    practicalApplication: {
      summary: 'Balanced trees power ordered collections, schedulers, and database engines.',
      realSystems: [
        { system: 'Linux Completely Fair Scheduler (CFS)', howUsed: 'Stores runnable tasks in a Red-Black tree keyed by virtual runtime for O(log n) next-task selection.' },
        { system: 'Java TreeMap / C++ std::map', howUsed: 'Provide sorted range queries and O(log n) worst-case guarantees via Red-Black trees.' },
      ],
    },
    tradeoffs: {
      benefits: ['Sorted order, range queries, and strict O(log n) worst-case bounds (unlike Hash Map collisions).'],
      costsAndLimits: ['Poor cache locality from pointer nodes; slower than B+Trees on SSD/RAM page layouts.'],
      whenToUse: ['Ordered in-memory maps, range lookups, predecessor/successor queries.'],
      whenNotToUse: ['Pure exact-key lookups (use Hash Map) or disk-backed storage (use B+Tree/LSM).'],
      alternatives: [
        { option: 'Red-Black Tree', strengths: 'Fast inserts, O(log n) worst', weaknesses: 'Slightly taller than AVL', bestFor: 'Standard library ordered maps' },
        { option: 'Hash Map', strengths: 'O(1) avg exact match', weaknesses: 'No sorting/range', bestFor: 'Caches & counters' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Validating BSTs by checking only immediate child values.',
        whyItHappens: 'Forgetting grand-children must also obey ancestor bounds.',
        howToAvoid: 'Always pass (min, max) bounds recursively or verify inorder output is strictly increasing.',
      },
      {
        mistake: 'Assuming BST height is always O(log n).',
        whyItHappens: 'Sorted insertion skews naive BSTs to O(n).',
        howToAvoid: 'Use balanced variants (AVL/Red-Black/B+Tree) in production.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which traversal prints keys of a valid Binary Search Tree in ascending sorted order?',
        options: ['Preorder', 'Inorder (Left, Node, Right)', 'Postorder', 'Level-order BFS'],
        correctIndex: 1,
        explanation: 'Visiting left subtree (smaller), then root, then right subtree (larger) yields sorted keys.',
      },
      {
        id: 'q2',
        question: 'Why do Java TreeMap and C++ std::map prefer Red-Black trees over AVL trees?',
        options: [
          'AVL trees cannot sort ints',
          'Red-Black relaxes height slightly to perform fewer rebalancing rotations on frequent inserts and deletes',
          'Red-Black uses zero pointers',
          'AVL trees are O(n)',
        ],
        correctIndex: 1,
        explanation: 'Red-Black balances lookup speed with cheaper worst-case structural updates.',
      },
    ],
    exercises: [
      {
        id: 'ex-les030-1',
        title: 'Trace BST deletion with two children',
        prompt: 'Explain the 3 cases when deleting a node from a BST (0, 1, or 2 children), focusing on replacing a 2-child node with its inorder successor.',
        requirements: ['State why inorder successor preserves BST invariant.'],
        hints: ['Inorder successor = leftmost node inside node.right.'],
        evaluationCriteria: ['Covers all 3 cases cleanly and accurately.'],
        solution: '0 children: unlink leaf.\n1 child: link parent directly to sole child.\n2 children: swap value with inorder successor (smallest node in right subtree, which has no left child) and delete that successor node using case 0 or 1.',
      },
    ],
    interviewConnection: {
      summary: 'Core tree coding interviews rely on bounds passing, traversals, and balanced-tree reasoning.',
      qbankSubjects: ['dsa', 'dbms-sql'],
      commonPrompts: ['Validate a BST.', 'Compare AVL vs Red-Black vs B+Tree.'],
      followUps: ['Why do databases use B+Trees instead of Red-Black trees? (high fanout minimizes disk page reads)'],
    },
    furtherLearning: [
      { title: 'Heaps, Priority Queues, Tries and Union-Find (Disjoint Sets)', reason: 'Explore specialized array-backed trees for Top-K, prefixes, and connectivity.', lessonId: 'LES-031' },
      { title: 'How B-Tree and B+Tree Indexes Reduce Disk Reads', reason: 'Extend tree fanout directly to database pages.', lessonId: 'LES-060' },
    ],
    references: [
      { title: 'Visualgo: BST & AVL Visualizer', url: 'https://visualgo.net/en/bst', kind: 'guide', note: 'Interactive step-through of insertions, deletions, and rotations.' },
      { title: 'CLRS: Red-Black Trees (Ch. 13)', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/', kind: 'book', note: 'Formal invariants and rotation proofs.' },
    ],
  },
  {
    id: 'LES-031',
    domainId: 'DOM-05',
    courseId: 'CRS-07',
    moduleId: 'MOD-07-01',
    lessonType: 'algorithm',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-030'],
    relatedLessonIds: ['LES-032', 'LES-124'],
    prevLessonId: 'LES-030',
    nextLessonId: 'LES-032',
    tags: ['heap', 'priority-queue', 'trie', 'union-find', 'dsu', 'top-k'],
    title: 'Heaps, Priority Queues, Tries and Union-Find (Disjoint Sets)',
    summary:
      'Store binary heaps inside flat cache-friendly arrays, serve prefix autocomplete using Tries, and track dynamic connectivity in near-O(1) with Union-Find path compression.',
    outcomePreview:
      'You will solve Top-K streaming queries with O(n log k) heaps and merge disjoint groups safely with Union-Find.',
    whyItMatters:
      'Heaps drive Dijkstra, job schedulers, and streaming Top-K metrics. Tries drive fast prefix routing/autocomplete. Union-Find detects graph cycles and connected clusters in nearly constant amortized time.',
    learningObjectives: [
      'Map parent/left/right heap indices cleanly inside a flat 0-indexed array.',
      'Explain why a Min-Heap of size K finds the Top-K largest elements in O(n log k) time.',
      'Apply path compression and union by rank inside Disjoint Set Union (Union-Find).',
    ],
    prerequisiteReview: [
      { concept: 'Binary Trees & Arrays', recap: 'Complete binary trees pack tightly into arrays with zero wasted pointer overhead.', lessonId: 'LES-030' },
    ],
    coreExplanation: {
      intuition:
        'A heap guarantees only one fast promise: the smallest (or largest) item always sits right at the top. A Trie spells words down shared prefix branches so "app", "apple", and "apply" reuse the same first three nodes.',
      definition:
        'A binary min-heap is a complete tree where parent <= children (parent=(i-1)>>1, left=2i+1, right=2i+2). A Trie indexes keys character by character. Union-Find tracks disjoint sets using parent pointers flattened via path compression.',
      keyTerms: [
        { term: 'Priority Queue', meaning: 'Abstract container always popping the highest-priority item (implemented via Heap).' },
        { term: 'Trie (Prefix Tree)', meaning: 'Lookup time O(L word length), independent of dictionary size N.' },
        { term: 'Path Compression', meaning: 'Flattens visited nodes straight to set root during find(), making future lookups ~O(1).' },
      ],
      mechanics: [
        'For Top-K LARGEST items, maintain a MIN-Heap of size K: whenever new x > heap.peek(), replace root and sift down!',
        'Trying to keep a Max-Heap of size N wastes O(n) memory and O(n log n) time.',
        'Union-Find with both path compression + union by rank runs in amortized O(alpha(n)), effectively constant for all practical input sizes.',
      ],
      internalSteps: [
        'Heap push: append at end, sift up while smaller than parent.',
        'Heap pop: save root, move last element to index 0, sift down swapping with smaller child.',
        'DSU find(x): if parent[x] !== x, parent[x] = find(parent[x]); return parent[x].',
      ],
    },
    diagrams: [
      {
        id: 'diag-les031-heap',
        kind: 'memory',
        title: 'Min-Heap packed into a flat array',
        caption: 'Index math replaces left/right child pointers completely.',
        explanation: 'Root 2 sits at [0]; children 5 and 4 sit at [1] and [2]; children of 5 sit at [3] and [4].',
        items: [
          { label: '[0] = 2', detail: 'root (min)', tone: 'ok' },
          { label: '[1] = 5', detail: 'left of 0', tone: 'accent' },
          { label: '[2] = 4', detail: 'right of 0', tone: 'accent' },
          { label: '[3]=9, [4]=7', detail: 'children of 1', tone: 'default' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Streaming Top-3 largest scores from 1,000,000 events',
        scenario: 'Only K=3 slots fit in fast summary memory.',
        steps: [
          'Maintain a min-heap of size 3 (smallest of the top 3 sits on top).',
          'Each incoming score compares against root: if smaller, discard in O(1); if larger, swap root and sift down in O(log 3).',
          'End result holds the exact Top-3 scores using O(3) RAM instead of sorting 1M numbers.',
        ],
        conclusion: 'Min-heap tracks Top-K largest (and Max-heap tracks Bottom-K smallest).',
      },
    ],
    codeExamples: [
      {
        title: 'Union-Find (DSU) with path compression + union by rank',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `class DSU {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
  }
  find(x) {
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);
    return this.parent[x];
  }
  union(a, b) {
    let ra = this.find(a), rb = this.find(b);
    if (ra === rb) return false; // already connected (cycle!)
    if (this.rank[ra] < this.rank[rb]) [ra, rb] = [rb, ra];
    this.parent[rb] = ra;
    if (this.rank[ra] === this.rank[rb]) this.rank[ra] += 1;
    return true;
  }
}

const dsu = new DSU(4);
console.log('union 0-1:', dsu.union(0, 1));
console.log('union 1-2:', dsu.union(1, 2));
console.log('union 0-2 (cycle?):', dsu.union(0, 2));
console.log('0 connected to 2:', dsu.find(0) === dsu.find(2));`,
        explanation: [
          'Returning false from union() detects cycles instantly when adding undirected edges.',
          'Path compression inside find() keeps trees nearly flat (depth 1 to 2).',
        ],
        expectedOutput: `union 0-1: true
union 1-2: true
union 0-2 (cycle?): false
0 connected to 2: true`,
        executionVerified: true,
        complexity: { time: 'O(alpha(n)) amortized ~ O(1)', space: 'O(n)' },
      },
    ],
    practicalApplication: {
      summary: 'These three structures power scheduling, routing, autocomplete, and clustering.',
      realSystems: [
        { system: 'URL / Router Matching & Autocomplete', howUsed: 'Radix tries (compressed tries) route HTTP paths and suggest prefixes in O(path length).' },
        { system: 'Job Schedulers & Dijkstra', howUsed: 'Min-heaps extract the soonest scheduled task or closest graph vertex efficiently.' },
      ],
    },
    tradeoffs: {
      benefits: ['Zero-pointer cache-friendly heaps; O(L) prefix search in tries; near-O(1) connectivity checks in DSU.'],
      costsAndLimits: ['Plain tries consume heavy RAM for sparse alphabets (use Radix/compressed tries).'],
      whenToUse: ['Priority scheduling, Top-K streams, prefix search, connected-component merging.'],
      whenNotToUse: ['Do not use a Heap for arbitrary middle lookups (O(n) scan) or sorted full traversal.'],
      alternatives: [
        { option: 'Min-Heap (Top-K)', strengths: 'O(n log k) time, O(k) RAM', weaknesses: 'Not sorted outside root', bestFor: 'Streaming Top-K' },
        { option: 'Trie / Radix Tree', strengths: 'Fast prefix lookup', weaknesses: 'Higher memory per node', bestFor: 'Autocomplete, IP/URL routing' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Using a Max-Heap of size K to track Top-K largest items.',
        whyItHappens: 'Mixing up "largest items" with "max-heap".',
        howToAvoid: 'Use a Min-Heap of size K so you can evict the weakest member of the Top-K group in O(log k).',
      },
      {
        mistake: 'Forgetting to return false on cycle inside Kruskal MST / Union-Find.',
        whyItHappens: 'Ignoring when find(a) === find(b).',
        howToAvoid: 'Always compare roots before linking.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'In a 0-indexed array heap, where are the left and right children of index i?',
        options: ['i+1 and i+2', '2i+1 and 2i+2', 'i/2 and i*2', 'i^2 and i^3'],
        correctIndex: 1,
        explanation: 'Standard 0-indexed binary heap math places children at 2i+1 and 2i+2 and parent at floor((i-1)/2).',
      },
      {
        id: 'q2',
        question: 'To keep only the 10 LARGEST numbers from a 10-million-item stream, which structure should you use?',
        options: ['Min-Heap of size 10', 'Max-Heap of size 10', 'Linked list of size 10M', 'Sort everything'],
        correctIndex: 0,
        explanation: 'A Min-Heap of size 10 exposes the smallest current top-10 candidate for instant O(1) comparison and O(log 10) eviction.',
      },
    ],
    exercises: [
      {
        id: 'ex-les031-1',
        title: 'Compare Heap vs Sort for Top-5 of 1M items',
        prompt: 'Compare time and extra memory for (a) full sorting vs (b) Min-Heap of size 5.',
        requirements: ['Provide exact complexity expressions and practical memory impact.'],
        hints: ['log2(1,000,000) ≈ 20; log2(5) ≈ 2.3.'],
        evaluationCriteria: ['Clear O(n log n) vs O(n log k) and O(k) memory win.'],
        solution: 'Full sort: ~20M comparisons + O(n) buffer/mutation. Min-heap (k=5): ~2.3M worst-case comparisons (often far fewer when incoming < root) + O(5) tiny memory.',
      },
    ],
    interviewConnection: {
      summary: 'High-yield trio tested in Top-K, autocomplete, Dijkstra, and connected-components prompts.',
      qbankSubjects: ['dsa', 'high-level-design'],
      commonPrompts: ['Find K largest elements in a stream.', 'Detect a cycle in an undirected graph with Union-Find.'],
      followUps: ['How do you reduce Trie memory overhead? (Radix / compressed edges)'],
    },
    furtherLearning: [
      { title: 'Graph Traversal (BFS, DFS), Topological Sort and Shortest Paths', reason: 'Combine queues, stacks, heaps, and DSU on real graphs.', lessonId: 'LES-032' },
      { title: 'Inverted Indexes, Tokenization, BM25 Ranking and Search Sharding', reason: 'Scale text search beyond single-node tries.', lessonId: 'LES-124' },
    ],
    references: [
      { title: 'Python Docs: heapq (Priority Queue)', url: 'https://docs.python.org/3/library/heapq.html', kind: 'doc', note: 'Reference array-backed min-heap API and notes.' },
      { title: 'Visualgo: Union-Find Disjoint Sets', url: 'https://visualgo.net/en/ufds', kind: 'guide', note: 'Interactive path compression and rank demo.' },
    ],
  },
  {
    id: 'LES-032',
    domainId: 'DOM-05',
    courseId: 'CRS-07',
    moduleId: 'MOD-07-02',
    lessonType: 'algorithm',
    difficulty: 'Intermediate',
    estimatedMinutes: 70,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-022', 'LES-031'],
    relatedLessonIds: ['LES-033'],
    prevLessonId: 'LES-031',
    nextLessonId: 'LES-033',
    tags: ['bfs', 'dfs', 'topological-sort', 'dijkstra', 'bellman-ford', 'mst'],
    title: 'Graph Traversal (BFS, DFS), Topological Sort and Shortest Paths',
    summary:
      'Choose BFS vs DFS accurately, sort DAG dependencies with Kahn topological sort, and pick Dijkstra vs Bellman-Ford cleanly based on edge weights.',
    outcomePreview:
      'You will detect cycles in prerequisite DAGs and explain exactly why negative edge weights break Dijkstra.',
    whyItMatters:
      'Package managers (npm, cargo), CI pipelines, map routing, and network protocols (OSPF) all execute these exact graph algorithms under the hood.',
    learningObjectives: [
      'Use BFS for unweighted shortest paths and DFS for cycle detection / backtracking.',
      'Implement Kahn topological sort to order a DAG and detect cycles.',
      'Explain why Dijkstra requires non-negative edge weights and when Bellman-Ford is necessary.',
    ],
    prerequisiteReview: [
      { concept: 'Graph Representation & Heaps', recap: 'Adjacency lists hold sparse graphs in O(V+E); Min-Heaps speed Dijkstra.', lessonId: 'LES-022' },
    ],
    coreExplanation: {
      intuition:
        'BFS spreads outward like ripples in a pond, hitting every node 1 step away before 2 steps away. DFS walks one hallway all the way to a dead end before turning back. Dijkstra is a weighted ripple that always expands the cheapest reached intersection first.',
      definition:
        'BFS/DFS visit all reachable nodes in O(V + E). Kahn topological sort repeatedly pops in-degree-0 nodes from a DAG. Dijkstra computes single-source shortest paths for non-negative weights in O((V + E) log V) using a min-heap.',
      keyTerms: [
        { term: 'In-Degree', meaning: 'Number of incoming dependency edges pointing into a node.' },
        { term: 'Edge Relaxation', meaning: 'Updating dist[v] = min(dist[v], dist[u] + w(u, v)) when a shorter path appears.' },
        { term: 'Negative Weight Cycle', meaning: 'Loop summing < 0 where shortest path drops toward -infinity (detected by Bellman-Ford).' },
      ],
      mechanics: [
        'Dijkstra locks a popped node as "final shortest distance" assuming future edges can only ADD >= 0 cost; a negative edge later breaks that guarantee!',
        'Kahn topological sort visits < V nodes if and only if a directed cycle exists.',
        'Kruskal MST sorts edges and uses DSU (`LES-031`) to connect all vertices at minimum total edge weight.',
      ],
      internalSteps: [
        'Kahn: compute in-degree for every vertex; push all in-degree 0 vertices to queue.',
        'Pop u, append to order, decrement in-degree of each neighbor v; if 0, push v.',
        'If order.length < V, report cycle!',
      ],
    },
    diagrams: [
      {
        id: 'diag-les032-choice',
        kind: 'comparison',
        title: 'Shortest-path & traversal selector',
        caption: 'Match edge weights and goal before writing code.',
        explanation: 'Using Dijkstra on negative weights or DFS for unweighted shortest paths produces silently wrong answers.',
        table: {
          headers: ['Goal / Graph', 'Algorithm', 'Time Complexity'],
          rows: [
            ['Unweighted shortest path', 'BFS (queue)', 'O(V + E)'],
            ['DAG dependency order + cycle check', 'Kahn Topological Sort', 'O(V + E)'],
            ['Weighted, weights >= 0', 'Dijkstra (min-heap)', 'O((V + E) log V)'],
            ['Weighted, negative edges allowed', 'Bellman-Ford', 'O(V * E)'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Counterexample breaking Dijkstra with a negative edge',
        scenario: 'Edges: S->A (weight 5), S->B (weight 2), B->A? No: S->A (2), S->B (5), B->A (-10).',
        steps: [
          'Dijkstra pops S(0), sees A(2) and B(5).',
          'Smallest unvisited is A(2), so Dijkstra finalizes dist[A] = 2 immediately!',
          'Later B(5) relaxes B->A(-10) = -5 < 2, which arrives AFTER A was locked finalized.',
        ],
        conclusion: 'Any negative edge violates Dijkstra greedy finality; switch to Bellman-Ford.',
      },
    ],
    codeExamples: [
      {
        title: 'Kahn topological sort detecting cycles cleanly',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function topoSort(nodes, edges) {
  const indeg = new Map(nodes.map((n) => [n, 0]));
  const adj = new Map(nodes.map((n) => [n, []]));
  for (const [u, v] of edges) {
    adj.get(u).push(v);
    indeg.set(v, indeg.get(v) + 1);
  }
  const q = nodes.filter((n) => indeg.get(n) === 0);
  const order = [];
  for (let head = 0; head < q.length; head++) {
    const u = q[head];
    order.push(u);
    for (const v of adj.get(u)) {
      indeg.set(v, indeg.get(v) - 1);
      if (indeg.get(v) === 0) q.push(v);
    }
  }
  return order.length === nodes.length ? { ok: true, order } : { ok: false, error: 'Cycle detected' };
}

console.log(topoSort(['A', 'B', 'C'], [['A', 'B'], ['B', 'C']]));
console.log(topoSort(['A', 'B'], [['A', 'B'], ['B', 'A']]));`,
        explanation: [
          'Uses a head index pointer instead of q.shift() so queue pops remain strictly O(1).',
          'Fails explicitly when a directed cycle prevents all nodes from reaching in-degree 0.',
        ],
        expectedOutput: `{ ok: true, order: [ 'A', 'B', 'C' ] }
{ ok: false, error: 'Cycle detected' }`,
        executionVerified: true,
        complexity: { time: 'O(V + E)', space: 'O(V + E)' },
      },
    ],
    practicalApplication: {
      summary: 'Graph algorithms sit inside compilers, build systems, cloud networking, and maps.',
      realSystems: [
        { system: 'OSPF Network Routing', howUsed: 'Routers compute shortest link-cost forwarding paths continuously using Dijkstra.' },
        { system: 'Design for Scale Curriculum Validator', howUsed: 'Runs Kahn topological sort on 76 course edges and 238 lesson edges to reject circular prerequisites.' },
      ],
    },
    tradeoffs: {
      benefits: ['Optimal exact ordering and shortest paths cleanly scoped to edge assumptions.'],
      costsAndLimits: ['Bellman-Ford O(V*E) slows on huge dense graphs; Floyd-Warshall O(V^3) fits only tiny all-pairs graphs.'],
      whenToUse: ['BFS (unweighted), Kahn (DAG ordering), Dijkstra (non-negative weights), Bellman-Ford (negative weights).'],
      whenNotToUse: ['Never use DFS expecting the first reached path to be shortest.'],
      alternatives: [
        { option: 'Dijkstra', strengths: 'Fast O((V+E) log V)', weaknesses: 'Fails with negative edges', bestFor: 'Maps, routing, latency costs' },
        { option: 'Bellman-Ford', strengths: 'Handles negative edges & detects cycles', weaknesses: 'Slower O(V*E)', bestFor: 'Arbitrage / negative-cost graphs' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Forgetting to skip stale duplicate heap entries in Dijkstra (`if (d > dist[u]) continue;`).',
        whyItHappens: 'Pushing improved distances without decrease-key leaves older worse entries in the heap.',
        howToAvoid: 'Check `if (d !== dist[u]) continue;` right after popping from the min-heap.',
      },
      {
        mistake: 'Using queue.shift() inside BFS/Kahn in JavaScript.',
        whyItHappens: 'Quietly turns O(V + E) into O(V^2 + E).',
        howToAvoid: 'Use a `head` cursor index or circular queue.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'In Kahn topological sort, how do you know the graph contains a directed cycle?',
        options: ['The queue starts full', 'Output order contains strictly fewer than V vertices', 'Edges are negative', 'In-degree exceeds 10'],
        correctIndex: 1,
        explanation: 'Nodes trapped inside or downstream of a cycle never reach in-degree 0 and are never appended.',
      },
      {
        id: 'q2',
        question: 'Which algorithm finds shortest paths in an UNWEIGHTED graph in O(V + E)?',
        options: ['DFS', 'BFS', 'Bellman-Ford', 'Kruskal MST'],
        correctIndex: 1,
        explanation: 'BFS explores strictly layer by layer (distance 0, 1, 2...), finding shortest hop count first.',
      },
    ],
    exercises: [
      {
        id: 'ex-les032-1',
        title: 'Choose the right graph algorithm for 3 scenarios',
        prompt: 'Select BFS, Kahn, Dijkstra, or Bellman-Ford for: (1) fewest-stop subway route, (2) npm install order with cycle detection, (3) fastest road route with positive travel times.',
        requirements: ['State algorithm and time complexity for each.'],
        hints: ['Unweighted hops vs DAG dependencies vs weighted >= 0.'],
        evaluationCriteria: ['Accurate selection and complexity for all 3.'],
        solution: '1) Fewest stops: BFS, O(V + E).\n2) npm install order: Kahn Topological Sort, O(V + E).\n3) Fastest road route: Dijkstra with min-heap, O((V + E) log V).',
      },
    ],
    interviewConnection: {
      summary: 'Course Schedule (Kahn), Network Delay (Dijkstra), and Word Ladder (BFS) anchor graph interviews.',
      qbankSubjects: ['dsa'],
      commonPrompts: ['Why does Dijkstra fail with negative weights?', 'Implement topological sort and detect cycles.'],
      followUps: ['How does A* speed up Dijkstra on road maps? (admissible heuristic toward goal)'],
    },
    furtherLearning: [
      { title: 'Backtracking, Greedy Algorithms and Dynamic Programming', reason: 'Solve optimization and overlapping subproblem challenges next.', lessonId: 'LES-033' },
      { title: 'String Algorithms, Pattern Matching and Randomized Structures', reason: 'Complete CRS-07 with KMP, rolling hash, and Bloom filters.', lessonId: 'LES-034' },
    ],
    references: [
      { title: 'Visualgo: SSSP (BFS, Dijkstra, Bellman-Ford)', url: 'https://visualgo.net/en/sssp', kind: 'guide', note: 'Visual step-by-step edge relaxation.' },
      { title: 'Wikipedia: Topological sorting (Kahn)', url: 'https://en.wikipedia.org/wiki/Topological_sorting', kind: 'guide', note: 'Formal proof and cycle detection properties.' },
    ],
  },
  {
    id: 'LES-033',
    domainId: 'DOM-05',
    courseId: 'CRS-07',
    moduleId: 'MOD-07-02',
    lessonType: 'algorithm',
    difficulty: 'Advanced',
    estimatedMinutes: 75,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-017', 'LES-025'],
    relatedLessonIds: ['LES-034'],
    prevLessonId: 'LES-032',
    nextLessonId: 'LES-034',
    tags: ['backtracking', 'greedy', 'dynamic-programming', 'memoization', 'tabulation'],
    title: 'Backtracking, Greedy Algorithms and Dynamic Programming',
    summary:
      'Learn when local greedy choices succeed vs fail, prune search spaces with backtracking, and convert exponential overlapping recursion into polynomial DP tables.',
    outcomePreview:
      'You will prove why greedy fails on arbitrary coin systems and formulate clean state + transition equations for DP.',
    whyItMatters:
      'Query optimizers, diff tools (git diff / edit distance), text wrapping, and cloud resource packing all rely on dynamic programming when greedy shortcuts return suboptimal answers.',
    learningObjectives: [
      'Disprove an invalid greedy heuristic quickly with a small counterexample.',
      'Identify the two hallmarks of DP: optimal substructure and overlapping subproblems.',
      'Convert top-down memoization into bottom-up tabulation with space compression.',
    ],
    prerequisiteReview: [
      { concept: 'Recursion & Complexity', recap: 'Exponential recursion trees collapse when duplicate states are cached.', lessonId: 'LES-017' },
    ],
    coreExplanation: {
      intuition:
        'Greedy grabs the biggest shiny piece right now hoping it turns out best overall. Backtracking tries every path carefully and steps back on dead ends. Dynamic Programming remembers the exact best answer to every smaller subproblem so it never solves the same subproblem twice.',
      definition:
        'Greedy commits to a locally optimal choice without revisiting it. Backtracking explores a decision tree with pruning. Dynamic Programming caches answers to overlapping subproblems (top-down memoization or bottom-up table filling).',
      keyTerms: [
        { term: 'Overlapping Subproblems', meaning: 'Same smaller subproblem (e.g., minCoins(3)) recomputed repeatedly across branches.' },
        { term: 'DP State', meaning: 'Minimal parameters uniquely determining the subproblem answer (e.g., dp[amount]).' },
        { term: 'Transition', meaning: 'Formula combining smaller already-solved states to solve the current state.' },
      ],
      mechanics: [
        'Counterexample killing greedy coin change: coins [1, 3, 4], target = 6. Greedy picks 4 + 1 + 1 (3 coins); optimal DP picks 3 + 3 (2 coins)!',
        'Top-down memoization is easy to write from recurrence; bottom-up tabulation eliminates recursion stack overhead and enables rolling 1D space compression.',
      ],
      internalSteps: [
        'Define exact meaning of dp[state] in one plain-English sentence.',
        'Write base case(s) (e.g., dp[0] = 0).',
        'Write recurrence transition across valid choices.',
        'Fill table in dependency order (smaller states before larger states).',
      ],
    },
    diagrams: [
      {
        id: 'diag-les033-cmp',
        kind: 'comparison',
        title: 'Greedy vs Backtracking vs Dynamic Programming',
        caption: 'Pick the simplest paradigm guaranteed correct for your exact constraints.',
        explanation: 'Use DP only when greedy fails AND subproblems overlap heavily.',
        table: {
          headers: ['Strategy', 'Revisits Choices?', 'Subproblem Reuse', 'Typical Complexity'],
          rows: [
            ['Greedy', 'No', 'None', 'O(n) or O(n log n)'],
            ['Backtracking', 'Yes (undo)', 'None (all valid combos)', 'Exponential (pruned)'],
            ['Dynamic Programming', 'Evaluates all', 'Caches every state', 'O(states * transitions)'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Coin change on [1, 3, 4] for target 6',
        scenario: 'Find minimum coins summing exactly to 6.',
        steps: [
          'Initialize dp = [0, Inf, Inf, Inf, Inf, Inf, Inf].',
          'dp[1]=1 (1), dp[2]=2 (1+1), dp[3]=1 (3), dp[4]=1 (4), dp[5]=2 (4+1).',
          'dp[6] = 1 + min(dp[5]=2, dp[3]=1, dp[2]=2) = 1 + 1 = 2 (using 3 + 3).',
        ],
        conclusion: 'Greedy yielded 3 coins (4+1+1); DP found true optimum 2 coins (3+3).',
      },
    ],
    codeExamples: [
      {
        title: 'Bottom-up Coin Change DP beating greedy heuristic',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function minCoinsDP(coins, target) {
  const dp = new Array(target + 1).fill(Infinity);
  dp[0] = 0;
  for (let amt = 1; amt <= target; amt++) {
    for (const c of coins) {
      if (amt - c >= 0) dp[amt] = Math.min(dp[amt], dp[amt - c] + 1);
    }
  }
  return dp[target] === Infinity ? -1 : dp[target];
}

console.log('coins [1,3,4] target 6 ->', minCoinsDP([1, 3, 4], 6));
console.log('coins [2] target 3 ->', minCoinsDP([2], 3));`,
        explanation: [
          'dp[amt] holds the fewest coins summing to amt.',
          'Returns -1 explicitly when target cannot be formed.',
        ],
        expectedOutput: `coins [1,3,4] target 6 -> 2
coins [2] target 3 -> -1`,
        executionVerified: true,
        complexity: { time: 'O(target * coins.length)', space: 'O(target)' },
      },
    ],
    practicalApplication: {
      summary: 'DP solves global optimization problems inside compilers, VCS, and databases.',
      realSystems: [
        { system: 'git diff & Spell Checkers', howUsed: 'Use Edit Distance / LCS dynamic programming to compute minimal diffs cleanly.' },
        { system: 'PostgreSQL / SQL Query Optimizers', howUsed: 'Dynamic programming searches join-ordering plans without re-evaluating shared sub-joins.' },
      ],
    },
    tradeoffs: {
      benefits: ['Turns impossible O(2^n) searches into exact polynomial solutions.'],
      costsAndLimits: ['Table RAM grows with state dimensions (knapsack pseudo-polynomial in capacity W!).'],
      whenToUse: ['Optimization/counting tasks with overlapping subproblems where greedy fails.'],
      whenNotToUse: ['When greedy exchange proof holds (interval scheduling, Huffman coding) or when you must print every valid permutation (backtracking).'],
      alternatives: [
        { option: 'Top-down memoization', strengths: 'Skips unreachable states', weaknesses: 'Call-stack depth overhead', bestFor: 'Sparse states / first draft' },
        { option: 'Bottom-up table', strengths: 'No stack limit, space-compressible', weaknesses: 'Fills every state', bestFor: 'Production / tight memory' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Assuming greedy works without testing a small counterexample.',
        whyItHappens: 'US coins [1, 5, 10, 25] happen to be canonical, misleading beginners on [1, 3, 4].',
        howToAvoid: 'Always try breaking greedy with a 3-item example before trusting it.',
      },
      {
        mistake: 'Writing DP code before defining what dp[i] represents.',
        whyItHappens: 'Guessing loop bounds blindly.',
        howToAvoid: 'Write the English definition of dp[state] first.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which two properties indicate Dynamic Programming applies?',
        options: [
          'Sorted arrays and hash collisions',
          'Optimal substructure and overlapping subproblems',
          'Two threads and a mutex',
          'Negative weights only',
        ],
        correctIndex: 1,
        explanation: 'DP reuses cached optimal answers to repeating subproblems.',
      },
      {
        id: 'q2',
        question: 'On coins [1, 3, 4] and target 6, what do greedy vs DP return?',
        options: ['Both return 2', 'Greedy returns 3 (4+1+1), DP returns 2 (3+3)', 'Greedy returns 2, DP returns 3', 'Both fail'],
        correctIndex: 1,
        explanation: 'Taking 4 first leaves 2, forcing two 1s (3 coins total), missing optimal 3+3 (2 coins).',
      },
    ],
    exercises: [
      {
        id: 'ex-les033-1',
        title: 'Compress Climbing Stairs DP to O(1) space',
        prompt: 'Given dp[i] = dp[i-1] + dp[i-2], rewrite the loop storing only two variables instead of an O(n) array.',
        requirements: ['Compute exact answer for n=5 (8 ways).', 'Use O(1) space.'],
        hints: ['Only the previous two values are ever read.'],
        evaluationCriteria: ['Accurate state rolling with O(1) space.'],
        solution: 'let a = 1, b = 1;\nfor (let i = 2; i <= n; i++) [a, b] = [b, a + b];\nreturn b; // For n=5 -> 8.',
      },
    ],
    interviewConnection: {
      summary: 'DP transitions and greedy disproofs appear across mid-to-senior algorithmic interviews.',
      qbankSubjects: ['dsa'],
      commonPrompts: ['Coin change minimum coins.', 'Edit distance / Longest Common Subsequence.', 'Explain memoization vs tabulation.'],
      followUps: ['How do you reduce 2D DP memory down to 1D?'],
    },
    furtherLearning: [
      { title: 'String Algorithms, Pattern Matching and Randomized Structures', reason: 'Finish CRS-07 with KMP, rolling hashes, and Bloom filters.', lessonId: 'LES-034' },
    ],
    references: [
      { title: 'CLRS: Dynamic Programming (Ch. 14)', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/', kind: 'book', note: 'Formal treatment of optimal substructure and memoization.' },
      { title: 'Visualgo: Recursion & DP', url: 'https://visualgo.net/en/recursion', kind: 'guide', note: 'Visualizes overlapping subproblem trees collapsing.' },
    ],
  },
  {
    id: 'LES-034',
    domainId: 'DOM-05',
    courseId: 'CRS-07',
    moduleId: 'MOD-07-02',
    lessonType: 'algorithm',
    difficulty: 'Advanced',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-027', 'LES-031'],
    relatedLessonIds: ['LES-061', 'LES-124'],
    prevLessonId: 'LES-033',
    nextLessonId: 'LES-035',
    tags: ['kmp', 'rolling-hash', 'bloom-filter', 'hyperloglog', 'probabilistic'],
    title: 'String Algorithms, Pattern Matching and Randomized Structures',
    summary:
      'Avoid O(n*m) backtracking in string matching with KMP/rolling hash intuition, and save gigabytes of RAM using Bloom filters and HyperLogLog probabilistic estimators.',
    outcomePreview:
      'You will explain exactly why Bloom filters can return false positives (never false negatives) and where LSM-trees use them to skip disk reads.',
    whyItMatters:
      'Exact sets for billions of URLs or unique visitors consume tens of gigabytes of RAM. Probabilistic structures shrink that footprint by 10x to 100x with tiny, mathematically bounded error rates.',
    learningObjectives: [
      'Explain how KMP prefix tables prevent rescanning text characters on mismatch.',
      'Explain Bloom filter guarantees (0% false negatives, tunable false positives, no standard delete).',
      'Identify when HyperLogLog beats HashSet for approximate distinct counts.',
    ],
    prerequisiteReview: [
      { concept: 'Hashing & Probability', recap: 'Hash collisions yield tunable false-positive bounds.', lessonId: 'LES-027' },
    ],
    coreExplanation: {
      intuition:
        'A Bloom filter is like a hotel guestbook of tiny yes/no checkboxes. When checking "has Alice visited?", if ANY of her 3 assigned checkboxes is still unchecked, she definitely NEVER visited. If all 3 are checked, she probably visited (maybe Bob and Eve checked those boxes by coincidence).',
      definition:
        'KMP preprocesses the pattern LPS array so text matching runs in strict O(n + m). A Bloom filter is a compact bit array + k hash functions supporting fast O(k) membership tests with zero false negatives and small false-positive rate. HyperLogLog estimates distinct cardinality in just ~12 KB.',
      keyTerms: [
        { term: 'LPS Array (KMP)', meaning: 'Longest proper prefix that is also a suffix, avoiding backward text pointer resets.' },
        { term: 'Bloom Filter', meaning: 'Bit array + k hashes: "No" is 100% certain; "Yes" means probably present.' },
        { term: 'HyperLogLog (HLL)', meaning: 'Estimates COUNT(DISTINCT x) with ~0.8% standard error using tiny fixed RAM (e.g., Redis PFCOUNT).' },
      ],
      mechanics: [
        'Plain Bloom filters cannot safely DELETE an item because flipping its bits to 0 breaks overlapping items sharing those bits (use Counting Bloom filters if deletion is needed).',
        'RocksDB / Cassandra put a Bloom filter in RAM beside every SSTable on disk: 99% of lookups for missing keys return "DEFINITELY NOT HERE" without touching SSD!',
        'Rabin-Karp hashes sliding windows incrementally to locate multi-pattern or plagiarism matches cleanly.',
      ],
      internalSteps: [
        'Bloom add(x): compute k independent hashes h1..hk(x) % bits; set all k bits to 1.',
        'Bloom mightContain(x): if ANY of those k bits is 0 -> return false (100% absent); else return true (maybe present).',
      ],
    },
    diagrams: [
      {
        id: 'diag-les034-bf',
        kind: 'memory',
        title: '8-bit Bloom filter check (k = 2 hash probes)',
        caption: '"apple" sets bits [1] and [5]. Query "grape" checks [1] and [3] -> sees 0 at [3] -> DEFINITELY ABSENT.',
        explanation: 'Zero false negatives occur because inserted keys permanently leave all k bits set to 1.',
        items: [
          { label: '[0]=0 [1]=1', detail: 'set by apple', tone: 'accent' },
          { label: '[2]=0 [3]=0', detail: 'grape hits 0 -> NO!', tone: 'ok' },
          { label: '[4]=0 [5]=1', detail: 'set by apple', tone: 'accent' },
          { label: '[6]=1 [7]=0', detail: 'set by pear', tone: 'warn' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'RAM savings: Bloom filter vs HashSet for 100M blocked URLs',
        scenario: 'Storing 100M URLs (avg 60 bytes each) directly in RAM.',
        steps: [
          'Exact HashSet: 100M * ~80+ bytes (strings + pointers/load factor) ≈ 8+ GB RAM.',
          'Bloom filter (~1% false positive rate needs ~9.6 bits/item): 100M * 9.6 / 8 ≈ 120 MB RAM!',
          'That is ~65x smaller RAM footprint! On "maybe yes", fall back to checking disk/DB.',
        ],
        conclusion: 'Pair a tiny Bloom filter pre-check in RAM with exact durable lookup on disk for the rare "maybe" hits.',
      },
    ],
    codeExamples: [
      {
        title: 'Minimal working Bloom filter with 3 salted hash probes',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `class BloomFilter {
  constructor(size = 64) {
    this.size = size;
    this.bits = new Uint8Array(size);
  }
  _hash(str, seed) {
    let h = seed;
    for (let i = 0; i < str.length; i++) h = (Math.imul(h, 31) + str.charCodeAt(i)) >>> 0;
    return h % this.size;
  }
  add(str) {
    for (const seed of [17, 53, 97]) this.bits[this._hash(str, seed)] = 1;
  }
  mightContain(str) {
    return [17, 53, 97].every((seed) => this.bits[this._hash(str, seed)] === 1);
  }
}

const bf = new BloomFilter(64);
bf.add('alpha');
bf.add('beta');
console.log('has alpha:', bf.mightContain('alpha'));
console.log('has gamma:', bf.mightContain('gamma'));`,
        explanation: [
          'Math.imul guarantees exact 32-bit integer multiply without float rounding.',
          'If mightContain returns false, gamma was 100% never added.',
        ],
        expectedOutput: `has alpha: true
has gamma: false`,
        executionVerified: true,
        complexity: { time: 'O(k) add & check', space: 'O(m bits)' },
      },
    ],
    practicalApplication: {
      summary: 'Probabilistic structures sit inside almost every high-throughput database and analytics engine.',
      realSystems: [
        { system: 'RocksDB / Cassandra / LevelDB', howUsed: 'Attach Bloom filters per SSTable to avoid wasted SSD reads for nonexistent keys.' },
        { system: 'Redis HyperLogLog (PFADD/PFCOUNT)', howUsed: 'Counts approximate unique daily active visitors in ~12 KB per key.' },
      ],
    },
    tradeoffs: {
      benefits: ['Massive 10x to 100x RAM reduction with predictable tiny error rates.'],
      costsAndLimits: ['Cannot list stored items; standard Bloom filters cannot delete; false positives still require a fallback check when exactness matters.'],
      whenToUse: ['Pre-filtering expensive disk/DB misses, approximate analytics, one-hit-wonder CDN caching.'],
      whenNotToUse: ['Never block a real bank payment or user signup based solely on a Bloom filter "maybe exists" without confirming exact DB!'],
      alternatives: [
        { option: 'Bloom Filter', strengths: 'Tiny RAM, 0% false negatives', weaknesses: 'No delete, small false positive', bestFor: 'Negative lookup cache' },
        { option: 'Exact HashSet', strengths: '100% exact, supports delete', weaknesses: 'Huge RAM at 100M keys', bestFor: 'Small-to-medium exact sets' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Clearing Bloom filter bits back to 0 to "delete" a key.',
        whyItHappens: 'Forgetting multiple keys share overlapping bit positions.',
        howToAvoid: 'Use a Counting Bloom Filter, Cuckoo Filter, or rebuild on compaction.',
      },
      {
        mistake: 'Claiming Bloom filters can return false negatives.',
        whyItHappens: 'Mixing up false positives vs false negatives.',
        howToAvoid: 'Inserted keys never clear bits, so "absent" is always 100% exact.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'If a standard Bloom filter says a key is NOT present, what do you know for certain?',
        options: ['It might still exist', 'It was definitely never inserted (0% false negatives)', 'The filter overflowed', 'It was deleted'],
        correctIndex: 1,
        explanation: 'At least one required bit is still 0, which is impossible if the key had ever been added.',
      },
      {
        id: 'q2',
        question: 'Why does a standard Bloom filter forbid normal deletion?',
        options: [
          'Bits cannot change from 1 to 0',
          'Clearing a bit to 0 could accidentally break membership checks for OTHER keys sharing that bit',
          'Hashes reverse automatically',
          'Disk slows down',
        ],
        correctIndex: 1,
        explanation: 'Bit positions overlap across unrelated keys, so clearing one creates forbidden false negatives.',
      },
    ],
    exercises: [
      {
        id: 'ex-les034-1',
        title: 'Decide if a Bloom filter fits 3 product features',
        prompt: 'Approve or reject a bare Bloom filter (no DB fallback) for: (1) confirming username uniqueness on signup, (2) skipping empty SSTable reads before checking disk, (3) showing "approx 1.2M unique views".',
        requirements: ['Justify false-positive safety for all 3.'],
        hints: ['Username check needs exact fallback; approx views fit HyperLogLog.'],
        evaluationCriteria: ['Rejects bare filter on signup, approves SSTable pre-check, recommends HLL for counts.'],
        solution: '1) Signup: Reject bare filter (false positive rejects valid unused username; must confirm against exact UNIQUE DB index).\n2) SSTable read skip: Approve (classic exact use case!).\n3) Unique views: Use HyperLogLog instead of Bloom filter (cardinality estimation).',
      },
    ],
    interviewConnection: {
      summary: 'Favorite bridge between DSA and distributed storage systems (LSM trees, CDN one-hit wonders, analytics).',
      qbankSubjects: ['dsa', 'distributed-systems', 'dbms-sql'],
      commonPrompts: ['How does a Bloom filter work and why no deletes?', 'How do you count 100M unique visitors in tiny RAM?'],
      followUps: ['How does a Counting Bloom Filter or Cuckoo Filter add deletion support?'],
    },
    furtherLearning: [
      { title: 'Kernel Space, User Space, System Calls, Processes and Threads', reason: 'Begin Operating Systems (`CRS-08`) now that all of DSA (`CRS-06` + `CRS-07`) is complete!', lessonId: 'LES-035' },
      { title: 'LSM Trees, SSTables, Memtables, Compaction and Write-Ahead Logging', reason: 'See Bloom filters speeding up real disk storage.', lessonId: 'LES-061' },
    ],
    references: [
      { title: 'Redis Docs: HyperLogLog & Bloom Filters', url: 'https://redis.io/docs/latest/develop/data-types/probabilistic/', kind: 'doc', note: 'Production API reference for probabilistic structures.' },
      { title: 'Wikipedia: Knuth-Morris-Pratt algorithm', url: 'https://en.wikipedia.org/wiki/Knuth%E2%80%93Morris%E2%80%93Pratt_algorithm', kind: 'guide', note: 'LPS prefix table derivation for O(n + m) matching.' },
    ],
  },
];
