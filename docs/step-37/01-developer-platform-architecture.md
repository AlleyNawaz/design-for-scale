# 01 Developer Platform Architecture

- Date: 2026-12-26
- Status: local foundation. Production HTTP hosting remains blocked.

## Purpose

Design for Scale needs a stable boundary between the learning SPA and any future external client. The current product has no live backend. The architecture therefore separates what can run locally today from what still requires accounts, a database, and an approved host.

## Interface boundaries

| Boundary | Audience | Current implementation | Public |
| --- | --- | --- | --- |
| Internal frontend | Browser SPA | React views, local stores, command search | Yes, as the website |
| Internal backend services | None live | Repository contracts and unapplied SQL only | No |
| Public developer API | Anonymous clients | Local `/api/v1` catalog routes | Local only |
| Authenticated user API | Token holders | Local platform store, not the SPA `localStorage` | Local only |
| Administrative API | Operators | Local operator metrics with bootstrap secret | No |
| Webhook delivery | Registered endpoints | Local HMAC delivery from the platform store | Local only |
| Third-party integrations | Future OAuth clients | GitHub account linking unavailable. Public repo metadata lookup only | Partial |
| Internal event processing | Local API process | In-memory outbox and retries | No |

## Request path

```
Client
  -> local Node HTTP process (`npm run api`)
  -> request ID, content-type, body size, rate limit
  -> public catalog handler or bearer token auth
  -> scope and owner checks
  -> JSON response or standard error
```

The SPA developer portal documents this local API. It does not proxy production traffic, because no production API host is configured.

## Authentication and authorization

- Public catalog routes require no token.
- Authenticated routes require `Authorization: Bearer dfs_pat_...`.
- Tokens are hashed with SHA-256 before storage.
- Scopes limit actions. Ownership checks still bind every private record to the token user.
- The local bootstrap secret can mint the first test token. It is not a public credential.
- Administrative metrics require the operator bootstrap secret. Personal access tokens cannot call operator routes.

## Data exposure rules

- Public responses use catalog DTOs. They do not return database rows or internal module objects.
- Lesson quiz answer keys and exercise solutions stay off the public API.
- Case assessment answer keys stay off the public API.
- Private SPA stores are never read by the API.
- Authenticated local records belong only to the token owner.

## Hosting honesty

`vercel.json` currently serves a static SPA. Until an approved API host exists, clients must run `npm run api` locally. The developer portal probes `http://127.0.0.1:8787` and reports when that process is not running.

## Future live backend

When accounts and Postgres are wired:

1. Apply `0004_developer_platform.sql` after the earlier unapplied migrations.
2. Replace the in-memory platform store with the database.
3. Keep the same `/api/v1` contracts, error shape, and scopes.
4. Move webhook delivery to a durable outbox.
5. Keep administrative routes off the public token surface.

Until that wiring exists, do not claim cross-device tokens, live GitHub connections, or a hosted public API.
