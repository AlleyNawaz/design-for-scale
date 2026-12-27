# Initial Repository Audit

Inspected on 2026-12-27 against the live working tree. Earlier step reports were used only as maps. Planned features were not assumed to exist.

## Product constraints

- Design for Scale is a local-first React, Vite, and TypeScript SPA.
- There is still no hosted learner API or account sync.
- Learner progress stays in browser localStorage.
- Anonymous public learning must remain available.
- Mobile navigation is limited to seven slots.
- Simulations must be labeled as educational.
- Learner code must not run on the host machine.
- Coding challenges already state that drafts are not executed.
- Live browser QA tooling was not available during this audit.

## What already exists

### Published DSA and math lessons

`CRS-04` publishes:

- `LES-019` propositional logic
- `LES-020` sets, relations, functions, and induction
- `LES-021` combinatorics, modular arithmetic, and recurrences
- `LES-022` graphs, trees, DAGs, and connectivity

`CRS-05` publishes:

- `LES-023` probability and Bayes
- `LES-024` percentiles and Little's law

`CRS-06` publishes:

- `LES-025` Big O, Omega, Theta, and amortized complexity
- `LES-026` dynamic arrays, linked lists, stacks, queues, and deques
- `LES-027` hash tables and collision handling
- `LES-028` binary search, sorting, and divide and conquer
- `LES-029` two pointers, sliding window, prefix sums, and bits

`CRS-07` publishes:

- `LES-030` binary trees, BSTs, AVL, and red-black trees
- `LES-031` heaps, tries, and union-find
- `LES-032` BFS, DFS, topological sort, and shortest paths
- `LES-033` backtracking, greedy algorithms, and dynamic programming
- `LES-034` string matching and randomized structures

`LES-017` already covers recursion and the call stack. These lessons are real. They explain the topics. They do not provide a step-through sorting visualizer, a graph algorithm workbench, a DP table stepper, or tested AVL, heap, trie, segment tree, and union-find engines on one route.

### Existing labs

- `dsa-hashing` shows a 7-bucket hash table with chaining or linear probing, plus a binary search trace on a fixed sorted array.
- `btree-acid` and the Step 46 database route already teach B+ tree index behavior for databases.
- `consistent-hashing`, `rate-limiter`, and caching labs already teach production structures at system-design level.
- There is no dedicated sorting stepper, DP table lab, or graph workbench.

### Question Bank, paths, cases, and Studio

- The `dsa` shard has 13 published questions, `dsa-0001` through `dsa-0013`.
- Topics include hash maps, LRU, Dijkstra, topological sort, memoization, edit distance, and coin change.
- `dsa-0012` and `dsa-0013` both discuss Kahn topological sort. That overlap should not be copied into new questions.
- `dsa-0013` lists related lesson `LES-053`, which is a software engineering lesson, not the DP lesson.
- Question Bank count after Step 47 is 334.
- Learning paths already include foundations paths. There is no dedicated algorithm-engineering path set.
- Published Studio count after Step 47 is 116.
- An LRU cache starter already exists. Step 48 should not republish the same LRU project under a new id.
- Case domains include Database engineering, Performance engineering, and Developer infrastructure.

### Platform integration after Step 47

- Dedicated routes exist for `sre`, `data`, `ai`, `cloud`, `security`, `network`, `os`, `database`, and `language`.
- Desktop navigation, search, Curriculum cards, and error-boundary reset follow that pattern.
- CI validators currently end at `validate:languageengineering`.
- Knowledge Workspace notes and bookmarks already exist.

## What is incomplete

- No step-through sorting laboratory that runs the actual comparison and swap sequence.
- No tested teaching engines for AVL insertion, heaps, tries, segment trees, and union-find on one route.
- No DP table visualizer with reconstruction.
- No graph workbench that refuses Dijkstra on negative weights.
- No KMP prefix-function explorer.
- No seeded randomized algorithm simulator.
- No documented complexity analyzer for a small code subset.
- No P versus NP teaching panel that refuses to claim the problem is solved.
- Interview coverage for AVL, union-find, KMP, NP-completeness, and amortized analysis is thin.

## Topics already covered and not to republish

- Do not rewrite `LES-025` through `LES-034` as new canonical lessons.
- Do not replace the existing hash lab or the Step 46 B+ tree lab.
- Do not add a second LRU Studio project that duplicates `lru-cache`.
- Do not execute learner solutions on the host.

## Superficial or missing advanced topics

Published lessons mention many advanced structures. The live product does not yet let a learner step through AVL rotations, segment-tree updates, KMP, or Kruskal on an editable graph. Complexity theory, reductions, and the halting problem are not a dedicated route module. Performance discussion in the product must stay analytical unless a measurement was actually taken.

## Technical limitations

- No verified sandbox.
- Visualization sizes must be bounded so a lab cannot freeze the page.
- Dijkstra must reject negative weights.
- Randomized labs must use a documented seed.

## Proposed architecture

- Add a lazy `algorithms` route.
- Reuse published lessons, existing hash, B+ tree, consistent hashing, and cache labs, Project Studio, cases, the Question Bank, and the Knowledge Workspace.
- Implement deterministic engines for sorting traces, searching, hash tables, BST and AVL trees, heaps, tries, segment trees, union-find, a small B-tree, DP tables, graph algorithms, KMP, seeded randomization, complexity snippets, and small decision-problem checks.
- Persist route evidence in `dfs-algorithm-engineering-v1`, outside dashboard mastery.
- Keep mobile navigation at seven slots.
- Label every laboratory as an educational model.

## Audit verdict

The repository already teaches DSA foundations in published lessons and a small hash lab. It does not yet provide a correctness-tested algorithm engineering workspace. Step 48 should add those laboratories and reuse the existing curriculum rather than invent a second DSA course or a host execution environment.
