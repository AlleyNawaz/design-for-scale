# Step 11 Messaging, Kafka & Event-Driven Projects

All 10 projects are self-contained, local, deterministic teaching implementations tested via `node --test` inside `npm run test:examples`. No live Kafka/RabbitMQ cluster or real email/payment credentials are required.

- `01-background-job-system.mjs`: retries, dedupe, DLQ quarantine.
- `02-notification-platform.mjs`: simulated notification dispatch with bounded retries and DLQ.
- `03-kafka-order-pipeline.mjs`: key-hashed partitioning and independent consumer group offsets.
- `04-distributed-event-pipeline.mjs`: stateless filter/map/aggregate stream transform.
- `05-event-sourced-ledger.mjs`: simulated banking events, balance replay, snapshots.
- `06-cqrs-app.mjs`: write log separated from rebuildable read model projection.
- `07-transactional-outbox.mjs`: atomic local write + outbox relay crash replay with idempotent consumer.
- `08-realtime-analytics-pipeline.mjs`: tumbling windows + event-time watermark lateness handling.
- `09-distributed-scheduler.mjs`: lease-based job claiming and worker ownership checks.
- `10-messaging-monitor.mjs`: live computed metrics from real processed events (no fake constants).
