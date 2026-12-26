# 11 OpenAPI Documentation

- Date: 2026-12-26

## Source of truth

`src/platform/routes.ts` lists every documented route. `src/platform/openapi.ts` builds the OpenAPI 3.0.3 document from that list. `GET /api/v1/openapi.json` serves the same document from the local API.

The specification describes the local API only. It does not claim a hosted production server.

## Coverage

The document includes authentication schemes, required scopes, path parameters, standard error responses, webhook event names, the at-least-once delivery note, and the process-local rate-limit note.

## Drift check

`src/domain/__tests__/developer-platform.test.ts` compares OpenAPI path keys with the documented route table. `npm run validate:platform` runs that contract test.

The OpenAPI file is generated in process. It is not a handwritten second catalog of imaginary endpoints.
