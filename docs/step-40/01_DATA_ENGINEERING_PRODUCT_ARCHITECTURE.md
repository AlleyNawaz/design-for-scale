# 01 Data Engineering Product Architecture

Date: 2026-12-27

## Decision

Step 40 adds a lazy `data` route. It does not replace the Step 16 Data Eng tab, the Kafka lessons, the SQL lessons, Project Studio, the case library, the Architecture Workbench, or the Step 39 SRE operations area.

## Surfaces

- Route `data` loads `DataPlatformView`.
- Desktop navigation includes `Data`.
- Search includes `Data platform`.
- Curriculum Data Eng can open the data platform.
- Mobile navigation stays at seven slots. Learn is highlighted while `data` is open.
- Local learner progress uses `dfs-data-platform-v1`.
- Error-boundary reset also clears `dfs-data-platform-v1`.

## Reused systems

- Step 16 courses, labs, and `de-sim-engines.ts` SCD, join, and format helpers
- Canonical lessons `LES-122`, `LES-123`, Kafka lessons `LES-119` to `LES-121`, and SQL lessons
- Existing documented cases such as `ecs-kafka-partition-log`
- Project Studio progress and starter layout
- Step 39 SRE route for operations follow-up
- Existing design system controls

## Honest limits

- Simulations are deterministic educational models.
- The app does not run Kafka, Spark, Flink, Airflow, or a cloud warehouse.
- The browser SQL evaluator is a documented subset.
- There is still no hosted account sync.
