# 07 API Engineering

- Date: 2026-12-26

## Canonical lessons

API theory stays on:

- `LES-084` REST, OpenAPI, pagination, versioning
- `LES-085` protocols
- `LES-086` idempotency and rate limits

## Hub teaching

The `api` briefing covers methods, status codes, validation, response structure, pagination, filtering, sorting, error bodies, authentication, authorization, rate limits, versioning, idempotency, caching, timeouts, retries, documentation, and backward compatibility.

It tells learners not to return HTTP 200 with an error field, not to version an API just to add an optional field, and not to invent inconsistent response formats.

## Exercises and assessment

- `prc-ex-api-spec` reviews a draft OpenAPI excerpt and requires a written review comment.
- `prc-ex-api-design` orders resource naming, status codes, retry safety, pagination, and the OpenAPI note.
- Assessment `prc-as-api`

Studio project `stu-legacy-api-refactor` locks create, missing, and repeat-complete status codes. The web app does not host that API.
