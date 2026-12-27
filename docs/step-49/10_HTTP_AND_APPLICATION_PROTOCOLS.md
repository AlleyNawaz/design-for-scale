# HTTP and Application-Layer Protocols

## HTTP

The HTTP section keeps the Step 44 message builder for HTTP/1.1, HTTP/2, and HTTP/3. Step 49 adds a request inspector.

The inspector parses an HTTP/1.x request line and headers. It marks GET and HEAD as safe, notes idempotent methods, and explains keep-alive and conditional requests.

A malformed request line is rejected.

## Other protocols

The Learn modules cover WebSockets, Server-Sent Events, gRPC, and related application protocols at a comparison level. Published lessons `LES-072` and `LES-073` remain the canonical lesson records.

## Limits

The inspector does not send a request. It is not a full HTTP/2 or HTTP/3 stack. Step 37 API engineering was not duplicated.
