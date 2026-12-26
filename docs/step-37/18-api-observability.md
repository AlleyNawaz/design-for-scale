# 18 API Observability

- Date: 2026-12-26

## What is measured

The local process records:

- request count
- error count
- authentication failures
- rate-limit events
- webhook success and failure counts
- recent latency samples
- per-endpoint request counts

Every response includes `X-Request-Id`.

## Where it lives

Metrics stay in process memory. `GET /api/v1/operator/metrics` returns them to the local operator secret. There is no hosted metrics backend and no user analytics pipeline.

## What is not logged

Authorization headers, token secrets, webhook secrets, and request bodies are not written to an application log. The local server prints only startup status and, if needed, a one-time operator secret.
