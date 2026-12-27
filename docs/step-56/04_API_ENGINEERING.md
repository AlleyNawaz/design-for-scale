# Step 56 Backend API Engineering

## Module

The API engineering module covers REST architecture, resource modeling, HTTP methods, status codes, request and response design, headers, query parameters, pagination, filtering, sorting, API versioning, idempotency, error response contracts, rate limiting, API documentation, OpenAPI, GraphQL fundamentals, gRPC fundamentals, WebSocket APIs, Server-Sent Events, and API compatibility.

Protocol choice on the route:

- REST for public resource HTTP APIs
- GraphQL when clients need flexible field selection, with query cost limits
- gRPC for typed internal service calls
- WebSockets or Server-Sent Events when the server must push

GET is safe. PUT and DELETE are usually idempotent. POST create often returns 201. A retried write needs an idempotency key. Cursor pagination is stabler than offset pagination for a changing collection. Removing a field without a compatibility window is a breaking change.

LES-084, LES-085, and LES-086 remain the published API lessons. This module ties those contracts to handler design.

## Contract example

`POST /v1/payments` with an `Idempotency-Key` returns the original charge on retry. A missing key returns 400. An empty teaching rate-limit bucket returns 429.

## Laboratories

- REST API contract designer: a GET that claims 201 fails the teaching contract.
- API versioning simulator: a v1 client that still needs a removed field fails.
- Rate limiter workbench: an empty bucket rejects the request.
- Idempotency key simulator: a repeated key replays the first stored result.

## Limits

The laboratories do not host a public API, generate a live OpenAPI document from a running service, or open a WebSocket to an external server.
