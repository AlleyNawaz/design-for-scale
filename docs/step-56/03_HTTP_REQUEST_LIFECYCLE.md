# Step 56 HTTP Request Lifecycle and Server Internals

## Module

The HTTP lifecycle module covers TCP and TLS connection handling, HTTP request parsing, routing, middleware, authentication, authorization, input validation, business logic, database interaction, response serialization, error handling, connection reuse, request cancellation, timeouts, streaming, and graceful shutdown.

The teaching order is:

TCP -> TLS -> Parse -> Route -> Middleware -> Handler -> Serialize -> Write

A miss after routing is 404. A method mismatch is 405. Oversized headers and bodies are rejected. Error handling maps failures to a stable contract such as RFC 9457 problem details, without returning a stack trace.

Keep-alive reuses a connection. Idle timeouts stop unused sockets from occupying the process. Graceful shutdown stops new accepts, finishes in-flight work within a bound, and then exits.

LES-079 already covers middleware, errors, and shutdown. This module expands the internal order. The graceful shutdown sketch on the route is:

```
async function shutdown(server: { close: () => Promise<void> }, inflight: Promise<unknown>[]) {
  await server.close();
  await Promise.allSettled(inflight);
}
```

## Laboratories

- HTTP request lifecycle simulator: steps `tcp-connect`, `tls-handshake`, `parse-request`, `route`, `middleware`, `handler`, `serialize`, and `write-response`. After the write, keep-alive reuse or close is explained.
- Backend middleware pipeline explorer: rejects an oversized body with 413, a missing authentication with 401, and a viewer write with 403. A valid request reaches the handler.
- Request timeout simulator: treats elapsed time beyond the bound as a failed wait.

Reset returns each laboratory to its starting state.

## Limits

The lifecycle laboratory does not open a host socket, negotiate real TLS, or parse a live HTTP request. It is an educational stage model.
