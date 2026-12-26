# 14 Integration Management

- Date: 2026-12-26

## Current state

The portal shows one real integration card: GitHub. Its status is `Not connected`. The Connect GitHub button is disabled.

`GET /api/v1/integrations` returns the same disconnected state.

No fake connected accounts, fake repositories, or placeholder provider cards were added.

## Secrets

The frontend does not receive GitHub client secrets. None are configured.
