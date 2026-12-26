# 13 API Explorer

- Date: 2026-12-26

## Behavior

The explorer lists implemented non-operator routes. A learner can select an endpoint, read its auth requirement and scopes, and inspect a simulated response.

Simulated output is labeled: `Simulated sandbox response. This is not a live API response.`

The explorer does not send write requests. It does not store production credentials. The separate Check local API button may call `GET /api/v1/health` and labels that result as a real local response.

## Why writes stay disabled

The current website has no hosted API. Automatic live writes would either fail or pretend to succeed. Sandbox examples keep the explorer useful without that claim.
