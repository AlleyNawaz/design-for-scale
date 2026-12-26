# 08 Rate Limiting and Abuse Protection

- Date: 2026-12-26
- Scope: process-local only

## Limits

Default limits per rolling minute:

| Class | Limit |
| --- | --- |
| Anonymous reads | 60 |
| Authenticated reads | 120 |
| Writes | 30 |
| Token creation | 10 |
| Webhook management | 20 |
| Search with `q` | 20 |
| GitHub metadata lookup | 20 |

These limits apply inside one Node process. Restarting the process clears counters. This is not distributed rate limiting.

## Response behavior

Every successful response includes:

- `X-RateLimit-Limit`
- `X-RateLimit-Remaining`
- `X-RateLimit-Reset`

A blocked request returns HTTP 429, the same headers, and `Retry-After` in seconds.

## Educational use

Anonymous catalog reads stay high enough for local documentation and examples. Tighter limits apply to writes, token creation, search, webhook changes, and upstream GitHub lookups.
