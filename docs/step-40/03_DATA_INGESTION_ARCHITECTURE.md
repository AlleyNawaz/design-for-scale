# 03 Data Ingestion Architecture

Date: 2026-12-27

## Lab

The Ingestion section is an educational simulator. Learners configure:

- Source: database, API, file, event, webhook, log, or CDC
- Frequency: daily batch, hourly batch, 5 minute micro-batch, or streaming
- Events per second
- Record bytes
- Ingest capacity
- Latency budget
- Failure rate and failure behavior: retry, drop, or dead letter

## Outputs

The simulator reports accepted rate, overflow, processing delay, latency-budget result, stored bytes per hour, and retry count. Results are labeled as educational simulations.

## Teaching notes

Batch and micro-batch trade freshness for simpler recovery. Streaming keeps delay low and needs lag monitoring. CDC is treated as a source type with a small extra delay in this model.

The lab does not connect to a real source system.
