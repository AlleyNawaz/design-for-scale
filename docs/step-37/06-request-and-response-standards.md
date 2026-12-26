# 06 Request and Response Standards

- Date: 2026-12-26

## Requests

- JSON bodies use `Content-Type: application/json`.
- Body size is limited to 32 KB.
- Unknown fields are ignored. Handlers read an allowlist of fields.
- Query strings carry pagination and filters.

## Success responses

Successful responses are JSON. Collection routes return `{ data, pagination }`. Item routes return `{ data }`.

## Error shape

```json
{
  "error": {
    "code": "insufficient_scope",
    "message": "This token does not include the notes:write scope.",
    "requestId": "req_...",
    "details": [{ "field": "title", "message": "title must be a string." }]
  }
}
```

`details` appears only for validation errors.

## Status mapping

| Situation | Status | Code |
| --- | --- | --- |
| Invalid JSON or fields | 400 | `invalid_json` or `validation_error` |
| Missing or bad token | 401 | `unauthenticated`, `invalid_token`, `token_expired`, `token_revoked` |
| Valid token, missing scope | 403 | `insufficient_scope` |
| Unknown public or private resource | 404 | `not_found` |
| Unsupported version | 404 | `unsupported_api_version` |
| Body too large | 413 | `payload_too_large` |
| Wrong content type | 415 | `unsupported_media_type` |
| Rate limited | 429 | `rate_limited` |
| Unexpected failure | 500 | `internal_error` |

Errors do not include stack traces, SQL, or secrets.

## Retry guidance

Clients may retry `429` and `5xx` GET requests after `Retry-After` when present. Clients should not automatically retry non-idempotent POST requests unless they use their own idempotency strategy. The local API does not currently accept an Idempotency-Key header.
