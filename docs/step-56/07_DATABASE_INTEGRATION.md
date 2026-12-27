# Step 56 Database Integration and Data Access Engineering

## Module

The data access module builds on Step 46. It covers connection management, connection pools, query execution, transactions, ORM architecture, query builders, raw SQL, repository layers, migrations, schema evolution, N+1 queries, lazy and eager loading, transaction boundaries, isolation levels, deadlocks, lock contention, connection failures, and read and write patterns.

An ORM helps mapping and can hide expensive queries. A query builder keeps SQL visible. Raw SQL fits complex reads and still needs parameters. A checked-out pool connection must return after the request. A remote call inside a long transaction holds locks too long.

The module discusses relational and document access patterns. Teaching examples use parameterized SQL. They do not open a production database.

## Laboratories

- Database connection pool simulator: a full pool with a full wait queue rejects the next checkout.
- ORM query execution explorer: an N+1 teaching load uses 4 queries for 3 orders. Eager loading uses 2.
- Transaction boundary workbench: a failed credit rolls back the debit.
- N+1 query problem simulator: 3 orders with lazy loading produce 4 teaching queries. Eager loading produces 2.
- Database migration planner: dropping the old shape before readers switch fails.

## Limits

The laboratories are in-memory teaching models. They do not connect to PostgreSQL, SQLite as a learner database server, MongoDB, or a pool library. The Step 46 database route remains the internals reference. SQL teaching on that route stays a labeled subset.
