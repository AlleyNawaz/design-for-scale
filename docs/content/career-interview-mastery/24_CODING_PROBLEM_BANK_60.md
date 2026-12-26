# 24 Coding Problem Bank (60 Distinct Problems)

**Honesty Note (`ADR-004`):** The Step 23 prompt requested `>= 1,500` coding problems. This release ships **60 genuinely distinct coding problems** with structured constraints, examples, hints, brute-force and optimized approaches, complexities, edge cases, and follow-ups (**1,440 backlog** honestly tracked as `partially_implemented`).

Practice runs in **Non-Execution Mode** inside the browser. **12 solutions** have verified runnable Node.js implementations and assertions in `examples/coding-interview/`.

| ID | # | Title | Difficulty | Topic | Pattern | Time | Space |
| --- | ---: | --- | --- | --- | --- | --- | --- |
| `cp-001` | 1 | Two Sum | Easy | Arrays | Hash Map | `O(N)` | `O(N)` |
| `cp-002` | 2 | Valid Parentheses | Easy | Stacks | Stack | `O(N)` | `O(N)` |
| `cp-003` | 3 | Best Time to Buy and Sell Stock | Easy | Arrays | Greedy | `O(N)` | `O(1)` |
| `cp-004` | 4 | Contains Duplicate | Beginner | Arrays | Hash Set | `O(N)` | `O(N)` |
| `cp-005` | 5 | Valid Anagram | Beginner | Strings | Hash Map | `O(N)` | `O(K)` |
| `cp-006` | 6 | Binary Search Classic | Beginner | Binary Search | Binary Search | `O(log N)` | `O(1)` |
| `cp-007` | 7 | Search in Rotated Sorted Array | Medium | Binary Search | Binary Search | `O(log N)` | `O(1)` |
| `cp-008` | 8 | Merge Intervals | Medium | Intervals | Intervals | `O(N log N)` | `O(N)` |
| `cp-009` | 9 | Longest Substring Without Repeating Chars | Medium | Strings | Sliding Window | `O(N)` | `O(min(N,K))` |
| `cp-010` | 10 | LRU Cache | Medium | Design | Hash Map + DLL | `O(1)` | `O(cap)` |
| `cp-011` | 11 | Course Schedule (Topological Sort) | Medium | Graphs | Topological Sort | `O(V + E)` | `O(V + E)` |
| `cp-012` | 12 | Dijkstra Shortest Path | Medium | Graphs | Heap / Graph | `O((V+E) log V)` | `O(V + E)` |
| `cp-013` | 13 | Coin Change (Min Coins) | Medium | Dynamic Programming | DP | `O(A * C)` | `O(A)` |
| `cp-014` | 14 | Connected Components (Union-Find) | Medium | Graphs | Union-Find | `O(E * alpha(N))` | `O(N)` |
| `cp-015` | 15 | Lowest Common Ancestor (Binary Tree) | Medium | Trees | Tree DFS | `O(N)` | `O(H)` |
| `cp-016` | 16 | Trapping Rain Water | Hard | Arrays | Two Pointers | `O(N)` | `O(1)` |
| `cp-017` | 17 | Reverse Linked List | Easy | Linked Lists | Pointers | `O(N)` | `O(1)` |
| `cp-018` | 18 | Linked List Cycle Detection | Easy | Linked Lists | Fast & Slow | `O(N)` | `O(1)` |
| `cp-019` | 19 | Merge Two Sorted Lists | Easy | Linked Lists | Pointers | `O(N+M)` | `O(1)` |
| `cp-020` | 20 | Maximum Subarray (Kadane) | Medium | Arrays | DP / Greedy | `O(N)` | `O(1)` |
| `cp-021` | 21 | Product of Array Except Self | Medium | Arrays | Prefix Sum | `O(N)` | `O(1) extra` |
| `cp-022` | 22 | Subarray Sum Equals K | Medium | Arrays | Prefix Sum | `O(N)` | `O(N)` |
| `cp-023` | 23 | Group Anagrams | Medium | Strings | Hash Map | `O(N * K)` | `O(N * K)` |
| `cp-024` | 24 | Container With Most Water | Medium | Arrays | Two Pointers | `O(N)` | `O(1)` |
| `cp-025` | 25 | 3Sum Unique Triplets | Medium | Arrays | Two Pointers | `O(N^2)` | `O(1) extra` |
| `cp-026` | 26 | Daily Temperatures | Medium | Stacks | Monotonic Stack | `O(N)` | `O(N)` |
| `cp-027` | 27 | Min Stack | Medium | Stacks | Stack | `O(1)` | `O(N)` |
| `cp-028` | 28 | Sliding Window Maximum | Hard | Queues | Monotonic Deque | `O(N)` | `O(K)` |
| `cp-029` | 29 | Binary Tree Level Order | Medium | Trees | BFS | `O(N)` | `O(N)` |
| `cp-030` | 30 | Validate Binary Search Tree | Medium | Trees | Tree DFS | `O(N)` | `O(H)` |
| `cp-031` | 31 | Diameter of Binary Tree | Easy | Trees | Tree DFS | `O(N)` | `O(H)` |
| `cp-032` | 32 | Kth Largest Element | Medium | Heaps | Heap / Quickselect | `O(N log K)` | `O(K)` |
| `cp-033` | 33 | Top K Frequent Elements | Medium | Heaps | Heap / Bucket | `O(N)` | `O(N)` |
| `cp-034` | 34 | Find Median from Data Stream | Hard | Heaps | Two Heaps | `O(log N) add` | `O(N)` |
| `cp-035` | 35 | Number of Islands | Medium | Graphs | Matrix BFS/DFS | `O(R*C)` | `O(R*C)` |
| `cp-036` | 36 | Rotting Oranges | Medium | Graphs | Multi-Source BFS | `O(R*C)` | `O(R*C)` |
| `cp-037` | 37 | Clone Graph | Medium | Graphs | Graph DFS | `O(V+E)` | `O(V)` |
| `cp-038` | 38 | Bellman-Ford Negative Cycle Check | Hard | Graphs | Graph DP | `O(VE)` | `O(V)` |
| `cp-039` | 39 | Kruskal Minimum Spanning Tree | Hard | Graphs | Union-Find | `O(E log E)` | `O(V)` |
| `cp-040` | 40 | Koko Eating Bananas | Medium | Binary Search | Search on Answer | `O(N log M)` | `O(1)` |
| `cp-041` | 41 | Find Minimum in Rotated Sorted Array | Medium | Binary Search | Binary Search | `O(log N)` | `O(1)` |
| `cp-042` | 42 | Subsets Generation | Medium | Backtracking | Backtracking | `O(N * 2^N)` | `O(N)` |
| `cp-043` | 43 | Permutations | Medium | Backtracking | Backtracking | `O(N * N!)` | `O(N)` |
| `cp-044` | 44 | Combination Sum | Medium | Backtracking | Backtracking | `Exponential` | `O(target)` |
| `cp-045` | 45 | N-Queens | Hard | Backtracking | Backtracking | `O(N!)` | `O(N)` |
| `cp-046` | 46 | House Robber | Medium | Dynamic Programming | 1D DP | `O(N)` | `O(1)` |
| `cp-047` | 47 | Longest Increasing Subsequence | Medium | Dynamic Programming | DP / Binary Search | `O(N log N)` | `O(N)` |
| `cp-048` | 48 | 0/1 Knapsack | Medium | Dynamic Programming | 2D -> 1D DP | `O(N * W)` | `O(W)` |
| `cp-049` | 49 | Edit Distance (Levenshtein) | Hard | Dynamic Programming | 2D DP | `O(M*N)` | `O(min(M,N))` |
| `cp-050` | 50 | Unique Paths on Grid | Medium | Dynamic Programming | Grid DP | `O(M*N)` | `O(N)` |
| `cp-051` | 51 | Non-overlapping Intervals | Medium | Greedy | Greedy | `O(N log N)` | `O(1)` |
| `cp-052` | 52 | Jump Game | Medium | Greedy | Greedy | `O(N)` | `O(1)` |
| `cp-053` | 53 | Meeting Rooms II | Medium | Intervals | Sweep / Heap | `O(N log N)` | `O(N)` |
| `cp-054` | 54 | Single Number (XOR) | Easy | Bit Manipulation | Bitwise | `O(N)` | `O(1)` |
| `cp-055` | 55 | Counting Bits (0..n) | Easy | Bit Manipulation | Bit DP | `O(N)` | `O(N)` |
| `cp-056` | 56 | Implement Trie (Prefix Tree) | Medium | Advanced | Trie | `O(L)` | `O(Total chars)` |
| `cp-057` | 57 | Fenwick Tree Range Sum | Hard | Advanced | BIT | `O(log N)` | `O(N)` |
| `cp-058` | 58 | KMP Substring Search | Hard | Advanced | String Match | `O(N + M)` | `O(M)` |
| `cp-059` | 59 | Task Scheduler Cooldown | Medium | Heaps | Greedy / Math | `O(N)` | `O(1)` |
| `cp-060` | 60 | Serialize & Deserialize Binary Tree | Expert | Trees | Tree DFS | `O(N)` | `O(N)` |
