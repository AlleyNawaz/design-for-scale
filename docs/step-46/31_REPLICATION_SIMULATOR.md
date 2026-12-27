# Replication Simulator

The Replication section models one primary and two replicas.

Learners can write the primary, advance a tick, switch synchronous or asynchronous mode, read replica A, observe staleness, fail the primary, promote a replica, and reset.

Asynchronous lag in the UI is 2 ticks. Semi-synchronous mode exists on the engine and is not a separate UI button.

The simulator does not claim a real replication guarantee.
