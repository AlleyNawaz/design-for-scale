# 24 Known Limitations

- Date: 2026-12-26

1. There is no hosted production API. Vercel still serves a static SPA.
2. Live accounts, sessions, and a shared database remain unwired.
3. Authenticated API records live in the local API process. They are not the learner's browser progress or notes.
4. Rate limiting is process-local.
5. Webhook delivery uses an in-memory outbox. A process crash can lose undelivered events.
6. Delivery is at least once, not exactly once.
7. Webhook signing secrets are kept in process memory for HMAC delivery.
8. SSRF protection checks URL literals. It does not resolve DNS and re-check the resulting address.
9. GitHub account linking is unavailable.
10. The local SDK is unpublished.
11. OpenAPI describes the local contract, not a production deployment.
12. Live browser QA was not run in this session.
13. `0004_developer_platform.sql` is unapplied.
14. Progress writes currently reuse the `progress:read` scope because a separate write scope was not introduced.
15. Team invitation and review webhooks are absent because those live features do not exist.
