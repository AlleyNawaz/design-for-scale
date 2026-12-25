# 17. Application Projects Report

Six zero-dependency, unit-tested reference implementations live in `examples/se-projects/` and pass `node --test examples/se-projects/*/*.test.mjs` (**6 / 6 passing**):

1. `01-banking/`: `BankAccount`, immutable `Money`, overdraft limits, currency mismatch rollback ledger.
2. `02-ecommerce/`: `CheckoutService`, Strategy discount policies, DI repos, stock release on payment decline.
3. `03-notifications/`: `NotificationService`, Strategy channels, Observer events, retry handling.
4. `04-library/`: `LibrarySystem`, `BookCopy` granularity, active loan cap, FIFO reservation queue.
5. `05-task-api-clean-hex/`: Clean/Hexagonal pure domain core, use cases, primary HTTP adapter, secondary memory adapter.
6. `06-modular-monolith/`: `inventory`, `billing`, and `orders` communicating via facades + domain events with static boundary check.
