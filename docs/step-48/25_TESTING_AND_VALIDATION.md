# Testing and Validation

Results from the local Step 48 run on 2026-12-27:

- `npm run validate:algorithmengineering`: 2 files, 12 tests, passed
- `npm run validate:qbank`: 346 items, 0 errors, 0 warnings, 25 `dsa` items
- `npm run validate:cases`: 5 tests, passed
- `npm run validate:studio`: 9 tests passed, 134 starter smoke tests passed, 0 failed
- `npm run validate:lessons`: 135/160, 0 errors, 46 warnings
- `npm run validate:assessment`: 0 errors
- `npm run validate:practices`: passed
- `npm run validate:collaboration`: passed
- `npm run validate:knowledge`: passed
- `npm run validate:platform`: passed
- `npm run validate:workbench`: 21/21
- `npm run validate:sreops`: 6/6
- `npm run validate:dataplatform`: 15/15
- `npm run validate:aiengineering`: 9/9
- `npm run validate:cloudnative`: 10/10
- `npm run validate:securityengineering`: 7/7
- `npm run validate:networking`: 14/14
- `npm run validate:operatingsystems`: 11/11
- `npm run validate:databaseengineering`: 13/13
- `npm run validate:languageengineering`: 10/10
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test:examples`: 252/252
- `npm test` alone: 87/87 files, 443/443 tests
- `npm run build`: passed. `index` 945.01 kB, gzip 264.02 kB. `algorithm-engineering-view` 104.02 kB, gzip 29.78 kB
- `npm run smoke:dist`: 148 assets, 0 errors

## Engine coverage

Algorithm tests cover sorting traces, search bounds, hash collisions, BST delete, AVL and red-black insertion, heap invariants, trie autocomplete, segment-tree updates, union-find, B-tree keys, knapsack and LCS reconstruction, Fibonacci memoization, BFS, DFS, Dijkstra refusal, Bellman-Ford, topological sort, Kruskal, Prim, path reconstruction, KMP, seeded randomization, snippet analysis, certificate checks, and analytical performance models.

## Journey coverage

Journeys open the route, label simulations, generate and play a sort, refuse Dijkstra on a negative edge, edit graph edges, search a BST, step KMP, step an LCS table, and reject a failing 3-SAT assignment.

## Failures during the run

The first lint after implementation failed on an unused catch binding and trie `this` aliases. Those were fixed. The first Studio validation failed because one published-count assertion still expected 116. That assertion was updated to 131. Later runs passed.

## Blocked checks

Live browser QA was not run. Remote GitHub Actions was not run. These results are local only.
