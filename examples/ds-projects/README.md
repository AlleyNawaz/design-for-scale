# Step 10 Distributed Systems Engineering Projects

All 8 projects are self-contained, local, deterministic teaching implementations tested via `node --test` inside `npm run test:examples`. No real cloud services, external network calls, or real payment credentials are used.

| Project | Focus | Explicit Production Omissions |
| --- | --- | --- |
| `01-replicated-kv-store.mjs` | Sync vs async replication, lag flush, reads | No WAL disk persistence, no TLS |
| `02-simplified-raft-cluster.mjs` | Roles, terms, election safety, commit index, recovery | No disk fsync, snapshots, dynamic membership, or Byzantine faults |
| `03-distributed-job-queue.mjs` | Claiming, retries, dedupe, DLQ | In-memory only; no visibility timeouts |
| `04-idempotent-payment-workflow.mjs` | Idempotency replay, 409 mismatch, reconciliation | Local ledger simulation only |
| `05-distributed-lock-service.mjs` | Lease expiration + monotonic fencing tokens | Single-process authority model |
| `06-fault-injection-harness.mjs` | Seeded PRNG drops/dupes with trace IDs | No real socket interception |
| `07-multi-region-data-simulator.mjs` | Failover RPO/RTO delta calculation | Models lag/version delta abstractly |
| `08-distributed-notification-platform.mjs` | Dedupe, bounded retries, DLQ | Stub transport callback |
