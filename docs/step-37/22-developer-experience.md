# 22 Developer Experience

- Date: 2026-12-26

## Local setup

```bash
npm run api
curl http://127.0.0.1:8787/api/v1/health
```

Optional environment variables are listed in `.env.example`. No real secrets are committed.

## Safe local credentials

Use `DFS_LOCAL_BOOTSTRAP_SECRET` only on a local machine. Bootstrap a test user, then call authenticated routes with the returned token. Do not put tokens in URLs.

## Webhook testing

Set `DFS_ALLOW_LOOPBACK_WEBHOOKS=1` and register `http://127.0.0.1:<port>/...`. Verify `X-DFS-Webhook-Signature` with the secret shown at registration.

## What local testing does not require

- A hosted database
- A GitHub OAuth app
- Production deployment
- Changes to learner browser progress
