# Deadlock and Synchronization

## Coverage

The deadlock module covers mutual exclusion, hold and wait, no preemption, circular wait, prevention, avoidance, detection, recovery, wait-for graphs, Banker's algorithm, lock ordering, and timeouts. It distinguishes single-machine deadlocks from distributed coordination problems.

## Engines

- `detectWaitCycle` finds a cycle in a single-instance wait-for graph.
- `bankersSafe` runs the classic teaching matrices. The verified safe sequence starts with `P1`.
- Dining philosophers show deadlock without ordering and progress with lock ordering.

The laboratory lets the learner switch lock ordering and observe whether the wait-for graph still contains a cycle.

Banker's algorithm is labeled as an avoidance model. Ordinary application mutexes do not run it.
