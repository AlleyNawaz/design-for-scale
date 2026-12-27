# Graph Theory and Graph Algorithms

`LES-022` and `LES-032` already cover graph vocabulary, BFS, DFS, topological sort, and shortest paths.

## Engines

- Adjacency lists for directed and undirected graphs
- BFS and DFS from node 0
- Directed cycle detection
- Kahn topological sort, which fails on a cycle or an undirected graph
- Dijkstra, which refuses any negative edge weight
- Bellman-Ford, which accepts negative weights and reports a reachable negative cycle
- Path reconstruction from predecessors
- Kruskal and Prim on undirected graphs, which report a forest when the graph is disconnected

Graphs are limited to 10 nodes.

## Laboratory behavior

Lab E lets a learner set node count, mark the graph directed, edit edges as `from-to:weight`, select an algorithm, step the trace, inspect visited nodes, distances, and predecessors, reconstruct a path to a goal, load the negative-weight fixture, and reset.

Dijkstra is refused on the negative fixture. The laboratory does not silently run an invalid method.

## Course coverage beyond the workbench

Strongly connected components, Tarjan, Kosaraju, bridges, articulation points, Eulerian paths, Hamiltonian paths, network flow, matching, LCA, and heavy-light decomposition are explained in the graph module. They are not implemented as workbench algorithms.

## Limits

The workbench is an editable edge list, not a drag-and-drop graph canvas. Unreachable nodes stay unreachable.
