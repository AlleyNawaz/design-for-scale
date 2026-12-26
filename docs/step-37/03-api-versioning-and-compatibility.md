# 03 API Versioning and Compatibility

- Date: 2026-12-26
- Chosen approach: URL versioning

## Decision

The local API uses `/api/v1`. Header versioning was rejected because the current clients are curl, scripts, and the developer portal. A path prefix is visible, easy to document, and easy to reject.

Only one version exists. Requests to `/api/v2/...` return `404` with code `unsupported_api_version`.

## Compatibility rules

| Change | Compatibility |
| --- | --- |
| Add an optional response field | Compatible |
| Add a new endpoint | Compatible |
| Add a new optional query parameter | Compatible |
| Remove or rename a field | Breaking |
| Change a field type | Breaking |
| Change authentication requirements | Breaking |
| Narrow a previously public resource | Breaking |

## Deprecation

A future breaking change needs a new path version, a deprecation note in the portal, and tests that still cover the old version until removal. No endpoint is deprecated today.

## Tests

`src/domain/__tests__/developer-platform.test.ts` checks that OpenAPI paths match `DOCUMENTED_ROUTES` and that `/api/v2/lessons` is rejected.
