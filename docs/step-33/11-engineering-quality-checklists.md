# 11 Engineering Quality Checklists

- Date: 2026-12-26

Each project has its own checklist. Shared themes include validation, error handling, tests, and honest limitations. Project-specific items differ:

- URL shortener: scheme allowlist, 404 versus 410, injected clock
- Task store: SQL CHECK, conditional update, owner filter
- Auth service: salt, no plaintext, reuse revocation
- Rate limiter: refill cap, key isolation, no wall-clock sleeps
- Job processor: lease owner, dead-letter, no payload execution
- Notification service: idempotency, opt-out, mock adapter
- Cache: recency, TTL, capacity
- Health monitor: live versus ready, threshold
- Gateway: hashed keys, registered routes only, circuit
- Replica set: leader writes, visible lag
- Ledger: integer units, zero-sum postings, synthetic money
