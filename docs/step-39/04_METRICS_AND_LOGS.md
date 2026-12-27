# 04 Metrics and Logs

## Metrics

The Metrics tab lets a learner choose service, metric, aggregation, and minute range.

Supported metrics:

- Request rate
- Error rate
- CPU
- Memory
- Database connections
- Queue depth
- p95 latency
- Cache hit ratio
- Disk
- Network throughput

Aggregations: average, max, p95 of the selected samples, and sum.

The UI explains that averaging per-interval percentiles is not a histogram quantile over raw events.

A simple bar chart shows the selected sample trend. It is a teaching chart, not a live monitor.

## Logs

The Logs tab supports search, severity, service, minute range, and trace ID.

Synthetic logs include request IDs and trace IDs. One record shows a redacted authorization header. No real secrets are stored.

Learners can follow a log record into the trace explorer.
