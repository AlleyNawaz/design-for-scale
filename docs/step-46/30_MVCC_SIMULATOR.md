# MVCC Simulator

The Transactions section uses `dfs-mvcc-v1`.

Learners can:

- Choose reader isolation
- Start a writer that sets balance 40 and stays open
- Start a reader and observe the visible value
- Commit or roll back the writer
- Reset

The model documents dirty reads, committed snapshots, repeatable-read snapshots, write conflicts, and serializable write-skew abort. Engine tests cover those transitions. The UI is a guided two-transaction laboratory, not a general SQL session manager.

The existing `sql-mvcc-lab` xmin/xmax visualizer remains linked.
