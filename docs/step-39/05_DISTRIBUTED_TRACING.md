# 05 Distributed Tracing

The teaching trace is:

Browser -> API Gateway -> Authentication and Orders -> Inventory -> Database

Learners can select a span and inspect:

- Service and operation
- Duration
- Exclusive time in the teaching model
- Parent
- Status

The explorer shows total latency, slowest span, error spans, and a critical path that follows the slowest child at each hop.

Scenario effects:

- Latency: inventory reservation becomes slow
- Database pool: database span errors
- Deploy: orders span errors
- Dependency: auth span errors

This is not a Jaeger or Tempo trace.
