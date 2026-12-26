# 17 SDK and Client Library Strategy

- Date: 2026-12-26
- Status: local unpublished TypeScript client

## Decision

An official published SDK is not justified yet. The API is local, unhosted, and still on its first contract.

## Local client

`src/platform/sdk.ts` provides `DesignForScaleClient` with:

- base URL and optional token
- timeout
- typed error mapping
- lesson list and detail helpers
- a pagination helper for published lessons

The client does not retry automatically. POST retries stay the caller's decision.

## Publishing

No package was published. No public release was created. The client stays inside this repository until the API is hosted and the contract is stable.
