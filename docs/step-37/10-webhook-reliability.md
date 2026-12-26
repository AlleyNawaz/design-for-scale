# 10 Webhook Reliability

- Date: 2026-12-26

## Delivery model

The local API writes an outbox event, then attempts delivery in the same process. Delivery uses a 2 second timeout, up to 3 attempts, and backoff of 50 ms, 200 ms, then 800 ms in the default runtime.

A 2xx response marks the delivery `delivered`. After the final failure, the delivery becomes `dead_letter` and the endpoint is deactivated.

## Guarantees

- Delivery is at least once.
- Delivery is not exactly once.
- Duplicate deliveries reuse the same event ID.
- Consumers must treat event IDs as idempotency keys.
- Events can be lost if the process exits after the API write and before delivery. The current outbox is in memory.

## Inspection

`GET /api/v1/me/webhooks/{id}/deliveries` returns attempt counts, last status, and last error for the owner.

## What was not built

No distributed queue, no durable worker, and no production webhook host. Those need a live database and an approved deployment.
