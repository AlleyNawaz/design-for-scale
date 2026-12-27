# 06 OpenTelemetry Architecture

The Learn tab explains the pipeline:

Application -> Instrumentation -> OpenTelemetry SDK -> Collector -> Backend -> Dashboard

It covers API versus SDK, receivers, processors, exporters, resource attributes, semantic conventions, context propagation, and sampling.

A commented teaching snippet shows starting a span, recording an exception, and ending the span.

The application does not install or run an OpenTelemetry Collector, Prometheus, Grafana, Loki, or Jaeger. The examples remain usable without external accounts.
