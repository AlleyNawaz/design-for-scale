# 03 Observability Engine

The observability engine is local TypeScript over a deterministic educational dataset.

It covers:

- Metrics exploration
- Log exploration
- Distributed trace exploration
- Dashboard snapshots
- Service health

Every surface labels the data as synthetic educational telemetry. The engine does not scrape hosts, open sockets, or talk to Prometheus, Grafana, Loki, Jaeger, or an OpenTelemetry Collector.

Datasets are rebuilt from the selected scenario. The same scenario produces the same samples.
