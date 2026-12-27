# 17 Data Platform Observability

Date: 2026-12-27

## Dashboard

The Observability section shows synthetic pipeline status, job minutes, throughput, consumer lag, freshness, failed records, quality score, storage, and educational cost units.

## Investigation

The broken pipeline is labeled as synthetic educational telemetry. Learners select evidence. The investigation completes only when lag, schema, and freshness are selected. CPU alone is not the root cause. The root cause is a consumer stall after a schema change.

## Step 39 link

The lab can open the existing SRE operations route. Step 40 does not add a second monitoring backend.
