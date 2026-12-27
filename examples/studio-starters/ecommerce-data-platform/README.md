# E-commerce data platform starter

This folder is a starter scaffold for the Project Studio data-engineering project.

The web app does not run this code. Run it locally with Node.js 22 or newer.

```bash
node --test examples/studio-starters/ecommerce-data-platform/smoke.test.mjs
node --test examples/studio-starters/ecommerce-data-platform/acceptance.test.mjs
```

Smoke tests pass on the starter. Acceptance tests fail until you implement landing, validation, and idempotent publish.

This is an educational in-memory model. It does not run Kafka, Spark, Flink, Airflow, or a cloud warehouse.
