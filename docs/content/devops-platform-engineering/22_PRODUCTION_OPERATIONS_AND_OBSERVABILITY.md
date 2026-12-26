# 22. Production Operations and Observability

Project: Design for Scale
Phase: Step 13 (DevOps, Linux Systems Administration, CI/CD, Containers and Platform Engineering)

## Mapping to Canonical Curriculum & Assets
- **Lesson:** `CRS-28` `LES-110..113` (observability, SLIs, SLOs, postmortems, DR, chaos).
- **Interactive lab:** `supply-chain-dora` (DORA metrics panel).
- **Project:** `examples/devops-projects/13-release-dora-metrics.mjs`.
- **Reference glossary:** `OpenTelemetry` (`otel`), `DORA metrics` (`cfr`, `mttr`).
- **Simulation case:** `do-cs-18` (long MTTR from missing correlation IDs and deploy markers).

## Core Concepts Covered
- Unified telemetry with OpenTelemetry: structured logs, golden-signal metrics, distributed traces, and deploy annotations.
- Operational readiness reviews, runbooks, and blameless postmortems connected to concrete preventive actions.
- DORA delivery flow metrics (deploy frequency, median lead time, change failure rate, MTTR) used strictly for team system improvement, never for ranking individuals.
