# 13 Difficulty Progression

- Date: 2026-12-26

| Difficulty | Projects | Focus |
| --- | --- | --- |
| Beginner | URL shortener, task store | Validation, lookup, constraints, tests |
| Intermediate | Auth, rate limiter, jobs, notifications, LRU cache, health monitor | Hashing, leases, idempotency, eviction, health signals |
| Advanced | API gateway, replicated key-value set | Pipeline stages, circuit, replication lag |
| Expert | Payment ledger | Balanced postings, integer money, idempotent transfer |

No simple CRUD list is labeled Advanced or Expert. `difficultyFitsComplexity()` rejects a Beginner project over 24 hours and an Expert project under 28 hours.
