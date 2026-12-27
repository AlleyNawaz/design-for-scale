# Step 57 Graph Theory

## Foundations

Module 7 builds on LES-022 and Step 48. It teaches graphs, vertices, edges, directed graphs, undirected graphs, weighted graphs, degree, paths, cycles, connected components, connectivity, trees, spanning trees, bipartite graphs, complete graphs, adjacency matrices, adjacency lists, Eulerian paths, Hamiltonian paths, planar graphs, and graph coloring.

Engineering connections include routing, social graphs, dependency graphs, distributed systems, and infrastructure architecture.

Step 48 remains the algorithm-trace route. This module keeps the mathematical definitions.

Verified examples:

- The undirected graph with edges `A-B`, `B-C`, and `C-A` has 2 components when node `D` is isolated.
- BFS from `A` on `A-B`, `B-C` visits `A -> B -> C`.
- A greedy coloring of a triangle succeeds and is labeled as a greedy coloring, not a chromatic-number proof.

Graphs are bounded to 8 nodes.

## Advanced graph and network mathematics

Module 8 teaches shortest-path properties, minimum spanning trees, flow networks, maximum flow, minimum cut, matching, network connectivity, centrality, traversal properties, strongly connected components, topological ordering, directed acyclic graphs, graph transformations, random graphs, and network resilience.

The maximum-flow laboratory uses one fixed teaching network: `S-A 3`, `S-B 2`, `A-B 1`, `A-T 2`, `B-T 3`. The computed max flow is 5, and the cut `{S}` has capacity 5. That laboratory is not a general max-flow solver.

A topological order exists if and only if the directed graph is acyclic. Dijkstra needs non-negative weights.

The module does not repeat the complete Step 48 algorithm traces.
