# 27. Implementation Report

- **New shard (`CRS-31`):** `src/data/lessons-v2/shards/messaging-kafka.ts` (`LES-119..121`, registered in `src/data/lessons-v2/index.ts`).
- **Simulation engine & tests:** `src/domain/messaging-sim-engines.ts`, `messaging-sim-engines.test.ts`.
- **Interactive labs:** `mq-pubsub-dlq-lab.tsx`, `kafka-partitions-groups-lab.tsx`, `kafka-producer-replication-lab.tsx`, `eda-ecommerce-flow-lab.tsx`, `event-sourcing-cqrs-lab.tsx`, `stream-windows-outbox-lab.tsx` + `messaging-labs.test.tsx`.
- **Reference & search:** `src/data/messaging/reference.ts`, `src/domain/search.ts`, `messaging-reference-search.test.ts`.
- **QBank & tests:** `src/data/qbank/shards/data-engineering.ts` (`3 -> 11`), `lessons-v2.test.tsx`, `app.test.tsx`.
- **Standalone projects:** `examples/messaging-projects/` (`10` modules, `README.md`, `messaging-projects.test.mjs`) + `package.json` `test:examples`.
