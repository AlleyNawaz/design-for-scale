# 23 End-to-End Testing

- Date: 2026-12-26

## Journey A: Public API

Implemented and tested. Curriculum, published lesson detail, pagination, schema shape, and private-data exclusion passed in unit tests and live local HTTP checks. Unpublished `LES-133` returned 404.

## Journey B: Authenticated API

Implemented and tested against the local platform store. A scoped token could read notes, a write outside scope returned 403, revocation caused later requests to fail.

## Journey C: Webhooks

Implemented and tested locally. A registered loopback webhook received a signed event, a temporary 500 triggered a retry, and the repeated delivery kept the same event ID. Signature verification succeeded. This is not a hosted webhook service.

## Journey D: API documentation

Implemented and tested in the portal component. The reference lists `/api/v1/lessons/{id}`, authentication requirements are visible, and sandbox responses are labeled simulated.

## Journey E: GitHub integration

Blocked for account connection. The portal shows GitHub as not connected because OAuth is not configured. Public metadata lookup exists, but no approved OAuth test environment was available.

## Journey F: Security

Implemented and tested. Invalid tokens, insufficient scopes, cross-user access, invalid input, and rate limits failed safely in automated tests. Live HTTP returned 401 for an invalid token without leaking the presented secret.
