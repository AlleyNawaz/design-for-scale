# Backend & API Engineering Reference Projects (Step 08)

Eight zero-dependency, security-hardened ESM reference services tested via `node --test examples/backend-projects/backend-projects.test.mjs`.

1. `01-rest-api.mjs`: Cursor pagination, validation, consistent problem+json errors.
2. `02-auth-service.mjs`: Salted `scrypt` password hashing, `timingSafeEqual`, refresh token rotation & reuse detection, RBAC.
3. `03-realtime-chat.mjs`: Authenticated room fan-out, sequence ordering, presence, reconnect replay.
4. `04-file-upload.mjs`: Extension + magic-byte validation, UUID key generation, HMAC signed download URLs.
5. `05-notifications.mjs`: Idempotent notification preferences, retries, delivery status tracking.
6. `06-api-gateway.mjs`: Path routing, rate-limit check, timeout guard, aggregated readiness health.
7. `07-url-shortener.mjs`: Base62 encoder, URL scheme allowlist (blocks `javascript:`), expiry, cache-aside hits.
8. `08-ecommerce-backend.mjs`: Auth-guarded inventory reserve, mock charge, refund & rollback workflow.
