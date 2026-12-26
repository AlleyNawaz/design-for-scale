# 04 API Authentication

- Date: 2026-12-26
- Chosen mechanism: personal access tokens for the local API
- Not introduced: OAuth login, cookie sessions, or a second SPA auth system

## Why this design

The SPA has no live accounts. Session authentication cannot be reused. OAuth 2.0 is appropriate later for GitHub and hosted accounts, but no OAuth app is configured and none was created.

Local personal access tokens let tests and local clients call authenticated routes without inventing a production login.

## Token lifecycle

1. An operator secret creates the first local user and token through `POST /api/v1/local/bootstrap`.
2. That token can create additional named tokens with a subset of its scopes.
3. The secret is returned once.
4. The store keeps a SHA-256 hash, prefix, name, scopes, expiry, revocation, and last-used time.
5. Revocation is immediate.

Token format: `dfs_pat_` plus a random secret.

## Storage and leakage rules

- Plaintext tokens are not stored in the token map.
- Responses that list tokens omit the secret.
- Error messages do not echo the presented token.
- The local process does not write tokens to browser storage.
- Request logs are not implemented as a body dump. Metrics do not store Authorization headers.

## Local bootstrap

`DFS_LOCAL_BOOTSTRAP_SECRET` authenticates operator bootstrap. If it is unset, `npm run api` generates a one-time secret for that process. This is not a public credential and is not a production login.

## What is still blocked

Hosted account login, refresh tokens, and GitHub OAuth remain unavailable.
