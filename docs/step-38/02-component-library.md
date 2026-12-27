# 02 Component Library

The library lives in `src/domain/workbench/component-library.ts`.

Each entry has a description, responsibilities, use cases, performance notes, failure behavior, security notes, related lesson IDs, and a canvas kind.

The canvas still uses the original 12 node kinds so saved designs keep loading. Richer types such as DNS, WAF, authentication service, document database, event stream, and WebSocket gateway map onto those kinds.

Categories:

- Client and access
- Application
- Data
- Messaging
- Infrastructure

Components were added because they change how a request, failure, or security boundary behaves. The library is not a count exercise.

The Add node popover and the Simulate Library panel both read this catalog.
