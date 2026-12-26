# 08. Distributed Transactions and Sagas

Mapped canonical lesson: `CRS-22` / `LES-094`.
- Covers 2PC blocking `IN_DOUBT` coordinator crashes, Saga orchestration vs choreography with idempotent reverse compensations, Transactional Outbox + CDC fixing dual writes, and payment idempotency.
- Explicitly notes Sagas do NOT provide automatic cross-service ACID isolation.
- Paired lab: `ds-2pc-saga`. Verified project: `examples/ds-projects/04-idempotent-payment-workflow.mjs`.
- Paired QBank: `ds-0004`, `ds-0009`.
