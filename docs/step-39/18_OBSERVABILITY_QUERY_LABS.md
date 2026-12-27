# 18 Observability Query Labs

The Queries tab includes a query editor and six documented exercises:

- `rate(http_requests_total[5m])`
- Error ratio from 5xx and total rates
- Histogram quantile teaching estimate
- Log service selector
- Worker log filter for poison jobs
- Trace ID lookup

Each exercise explains the query and a common mistake.

The evaluator accepts only this labeled subset. It is not Prometheus, Loki, Tempo, or Jaeger. Unsupported queries are rejected.
