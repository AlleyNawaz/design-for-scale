# 09 Database Architecture Simulator

`simulateDatabase` is a teaching model for primary writes, replica reads, lag, indexes, connection limits, sharding, and isolation notes.

The Simulate Database panel exposes replica count and replication lag. Other model inputs use documented defaults unless a later form exposes them.

Read replicas increase read capacity. They do not increase write capacity.

Replica reads with lag are counted as potentially stale.

The lab does not run PostgreSQL or any real database.
