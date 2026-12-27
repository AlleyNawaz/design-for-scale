# 13 Model Serving and Inference

Date: 2026-12-27

The Serving lab configures request rate, token counts, batch size, workers, capacity, and cold start. It reports accepted rate, queue depth, latency, utilization, and failures.

Assumptions are explicit: service time grows with tokens, batching reduces per-request time up to 8, and no GPU was measured.

Teaching notes cover sync and async inference, online and batch serving, warm and cold starts, dynamic and continuous batching, streaming, concurrency, backpressure, autoscaling, and routing.
