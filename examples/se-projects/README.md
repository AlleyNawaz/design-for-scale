# Professional Software Engineering Reference Projects (Step 06)

Six runnable, zero-dependency ESM reference implementations demonstrating OOP, SOLID, design patterns, Clean/Hexagonal Architecture, and Modular Monolith boundaries.

Run every test suite locally with Node.js (v20+):

```bash
node --test examples/se-projects/*/*.test.mjs
```

| Project | Key Concepts |
| --- | --- |
| `01-banking/` | Encapsulation, Value Objects (`Money`), invariants, immutable ledger, Result errors |
| `02-ecommerce/` | Layered domain/service/repository, DI, pricing Strategy, atomic stock reservation |
| `03-notifications/` | Strategy channels, Observer dispatch, retry/fallback handling, fake adapter tests |
| `04-library/` | Entity granularity (`Book` vs `BookCopy`), borrowing limits, FIFO reservations |
| `05-task-api-clean-hex/` | Clean/Hexagonal Architecture, pure core, primary/secondary ports, injectable clock |
| `06-modular-monolith/` | Bounded contexts (`billing`, `orders`, `inventory`), public facades, static boundary test |
