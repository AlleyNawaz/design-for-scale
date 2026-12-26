# 01. Messaging and Event-Driven Programme Overview

Project: Design for Scale
Phase: Step 11 (Messaging Systems, Event-Driven Architecture, Apache Kafka and Asynchronous Processing)

## 1. Canonical Step 03 Course Completed (`ADR-021`)
- **`CRS-31` Message Queues, Event Streaming, Kafka and Event-Driven Design (`LES-119`, `LES-120`, `LES-121`)** added inside `src/data/lessons-v2/shards/messaging-kafka.ts`.
- Platform totals advance from **29 -> 30 / 39** completed approved courses and **116 -> 119 / 160** published 16-section lessons (**41** honestly `not_started`).

## 2. Verified Step 11 Deliverables
- **Pure simulation engine:** `src/domain/messaging-sim-engines.ts` + `5` deterministic unit tests.
- **6 new interactive labs:** `LAB_CATALOG` **26 -> 32** (together with reused `message-queue`, `ds-retry-delivery-log`, and `ds-2pc-saga`, covering all 16 requested simulations).
- **10 standalone tested projects:** `examples/messaging-projects/` (`test:examples`: **36 -> 46 / 46** passing).
- **QBank expansion:** `data-engineering.ts` **3 -> 11** (`77 -> 85` total validated 15-section answers, `0` errors).
- **Reference library:** `src/data/messaging/reference.ts` (`45` concepts, `18` hypothetical case studies, `45` glossary entries wired into `searchPlatform`).
