import type { DeCaseStudy } from './types';

function sim(n: number, title: string, problem: string, architecture: string, tradeoffs: string, failureScenario: string, recovery: string): DeCaseStudy {
  return {
    id: `de-cs-${String(n).padStart(2, '0')}`,
    number: n,
    title: `${title} (Educational Simulation)`,
    sourceType: 'educational_simulation',
    problem, architecture, tradeoffs, failureScenario, recovery,
    sources: [{ title: 'Apache Iceberg Docs', url: 'https://iceberg.apache.org/docs/latest/' }],
  };
}

export const DE_CASE_STUDIES_20: DeCaseStudy[] = [
  {
    id: 'de-cs-01', number: 1, title: 'Lakehouse Open Table Format Evolution (Iceberg / Delta / Hudi)',
    sourceType: 'publicly_documented_architecture',
    problem: 'Raw object-store data lakes lacked ACID commits, schema safety, and concurrent writer isolation.',
    architecture: 'Transactional metadata logs wrapping Parquet/ORC object storage across Spark, Trino, Flink, and cloud warehouses.',
    tradeoffs: 'Open multi-engine interoperability requires scheduled compaction and metadata snapshot cleanup jobs.',
    failureScenario: 'Un-expired snapshots accumulate orphaned data files raising cloud object-storage spend.',
    recovery: 'Run audited expire-snapshots and orphan-file cleanup procedures outside active reader windows.',
    sources: [{ title: 'Apache Iceberg Spec', url: 'https://iceberg.apache.org/spec/' }, { title: 'Delta Lake Docs', url: 'https://docs.delta.io/' }],
  },
  {
    id: 'de-cs-02', number: 2, title: 'Spark Connect & Native VARIANT Semi-Structured Processing',
    sourceType: 'publicly_documented_architecture',
    problem: 'Tightly coupled JVM driver clients and brittle JSON parsing slowed modern lakehouse developer workflows.',
    architecture: 'Apache Spark 4.0 decouples remote clients via Spark Connect and unifies semi-structured JSON under native VARIANT types.',
    tradeoffs: 'Remote protocol isolation adds thin RPC serialization overhead while drastically simplifying upgrades and client footprint.',
    failureScenario: 'Unindexed wide nested payloads spike executor memory pressure during shuffle.',
    recovery: 'Promote hot query fields to typed columns and apply AQE shuffle tuning.',
    sources: [{ title: 'Apache Spark Documentation', url: 'https://spark.apache.org/docs/latest/' }],
  },
  sim(3, 'Large-Scale E-Commerce Analytics', 'Daily revenue drifts when retries duplicate order lines.', 'CDC -> Iceberg Bronze -> dedup Silver -> dbt Gold star mart.', 'Batch hourly saves compute vs streaming.', 'Duplicate append during retry.', 'Idempotent partition overwrite + unique PK gate.'),
  sim(4, 'Financial Transaction Analytics', 'Audit requires exact balance history matching ledger.', 'Double-entry WAL CDC + daily automated balance reconciliation.', 'Strict checks slow publish slightly.', 'Source/sink row count mismatch.', 'Halt Gold publish and replay missing LSN range.'),
  sim(5, 'Real-Time Fraud Detection Data', 'Need sub-second velocity features over card swipes.', 'Kafka -> Flink tumbling/session windows -> online KV store.', 'Stateful Flink ops complexity.', 'Late mobile event skews window.', 'Tune allowed lateness + side-output audit.'),
  sim(6, 'Customer Behavior Analytics', 'Clickstream spikes 10x during launches.', 'Edge collector -> Kafka -> compacted Parquet -> ClickHouse.', 'TTL downsampling trades raw retention cost.', 'Bot burst floods session window.', 'Rate limit + bot-filter Silver step.'),
  sim(7, 'Application Event Processing', 'Multiple services emit incompatible JSON.', 'Schema Registry (FULL_TRANSITIVE) + Avro topics.', 'Stricter CI friction.', 'Breaking field rename shipped.', 'Registry blocks PR before prod.'),
  sim(8, 'IoT Data Processing', 'Millions of sensors send out-of-order readings.', 'MQTT bridge -> Kafka -> event-time watermarked storage.', 'Delayed window emit vs completeness.', 'Offline gateway dumps 6h backlog.', 'Dedicated late-event merge job.'),
  sim(9, 'Geospatial Data Processing', 'Ride-hailing hotspots skew heavily in dense cities.', 'H3 hex bucketing + salted Spark joins.', 'Higher pre-aggregation complexity.', 'Single downtown cell stalls cluster.', 'AQE skew join + dynamic sub-bucket salt.'),
  sim(10, 'Large-Scale Log Analytics', 'Raw verbose logs cost 5x more than compute.', 'Structured JSON -> OTel drop filters -> tiered cold archival.', 'Dropped debug fields limit deep forensics.', 'Unbounded label spikes bill.', 'Enforce collector cardinality limits.'),
  sim(11, 'Data Warehouse Modernization', 'Legacy overnight OLTP batch overloads checkout DB.', 'Move reporting off primary via CDC into cloud warehouse.', 'Dual-run migration period cost.', 'Metric mismatch during cutover.', 'Parallel shadow compare for 2 weeks.'),
  sim(12, 'Legacy ETL Modernization', 'Fragile black-box scripts fail without lineage.', 'Replace with version-controlled SQL/dbt ELT + OpenLineage.', 'SQL warehouse scan cost tuning.', 'Silent null spike after rewrite.', 'Automated WAP row/null reconciliation.'),
  sim(13, 'CDC-Based Data Integration', 'Polling misses hard deletes across 50 tables.', 'Debezium logical replication slot -> Kafka -> Iceberg MERGE.', 'WAL retention risks primary disk.', 'Stalled connector retains 200 GB WAL.', 'Lag alerts + bounded slot config.'),
  sim(14, 'Streaming Analytics Freshness', 'Dashboards need 60-second lag instead of 24h.', 'Kafka -> Spark Structured Streaming micro-batches.', 'Extra checkpoint tuning.', 'Small-file explosion per 30s flush.', 'Async compaction job on target table.'),
  sim(15, 'Data Quality Silent Null Incident', 'Upstream renamed email_address to contact_email.', 'Contracts + Great Expectations/Soda gates.', 'Minor schema PR ceremony.', 'BI churn emails go out blank.', 'WAP blocks Gold promotion on null spike.'),
  sim(16, 'Schema Evolution Failure', 'Downstream BI crashed when int changed to string.', 'Expand-and-contract additive column evolution.', 'Temporary duplicate columns.', 'In-place rename breaks 12 dashboards.', 'Rollback view alias + OpenLineage check.'),
  sim(17, 'Pipeline Recovery After Outage', '12-hour source outage leaves missing partitions.', 'Airflow 3.0 asset backfill capped by max_active_runs.', 'Slower catchup protects live SLA.', 'Unthrottled backfill knocks out warehouse.', 'Wave throttling + idempotent overwrite.'),
  sim(18, 'Data Platform Cost Optimization', 'Monthly warehouse bill doubles with no user growth.', 'Parquet clustering + incremental dbt + auto-suspend.', 'Slight clustering maintenance spend.', 'Unpruned SELECT * dashboard loop.', 'Query cost caps + partition enforcement.'),
  sim(19, 'Multi-Region Data Architecture', 'EU PII cannot cross into US analytics cluster.', 'Regional Bronze/Silver lakes + anonymized global Gold.', 'Higher infra footprint.', 'Raw EU table accidentally synced globally.', 'Org-policy replication deny + audit.'),
  sim(20, 'ML Feature Pipeline Skew Fix', 'Offline AUC 0.94 drops to 0.71 in live serving.', 'Shared transform logic + point-in-time offline joins.', 'Engineering coordination overhead.', 'Online Python calc diverges from batch SQL.', 'Contract parity tests across both paths.'),
];
