# Database Curriculum Architecture

Step 46 adds a dedicated lazy `database` route. It does not replace the published lesson catalog.

## Published foundation reused

- `CRS-13`: `LES-055` through `LES-058`
- `CRS-14`: `LES-059` through `LES-064`
- `CRS-15`: `LES-065` and `LES-066`
- Related distributed lessons: `LES-088`, `LES-089`, and `LES-090`
- Step 40 data platform for OLTP, OLAP, warehouses, and the labeled SQL evaluator
- Step 39 SRE and Step 34 practices for operations and delivery context

## Route structure

The route sections are Learn, SQL, Storage, Index, Plans, Transactions, Pool, Replication, Sharding, Diagnose, Paths, Interview, and Sources.

The Learn section presents:

- A four-step journey from request processing through operations
- Links to the published lessons listed above
- Seventeen course modules with objectives, prerequisites, a simple explanation, a technical explanation, a text diagram, an example, steps, mistakes, an exercise, and a reading note
- Seven schema design prompts

## Modules

1. Database fundamentals and architecture
2. Relational database engineering
3. SQL engineering and query design
4. Database storage internals
5. Indexing and query performance
6. Query planning and execution
7. Transactions and ACID
8. Isolation levels and MVCC
9. Connections and connection pooling
10. Replication and high availability
11. Sharding and distributed storage
12. Consistency and distributed database theory
13. NoSQL database engineering
14. Caching and database performance
15. OLTP, OLAP, and specialized storage
16. Database security and governance
17. Schema migrations and database operations

## What this architecture does not do

- It does not republish `LES-055` through `LES-066` as new canonical lessons.
- It does not claim that the course modules are a full textbook replacement for the published lessons.
- It does not execute PostgreSQL, MySQL, Redis, or a production database.
- Progress on this route stays in `dfs-database-engineering-v1` and is not merged into dashboard mastery.
