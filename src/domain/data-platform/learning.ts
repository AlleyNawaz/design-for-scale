export const DATA_JOURNEY = [
  'Source systems',
  'Data ingestion',
  'Processing',
  'Storage',
  'Transformation',
  'Serving',
  'Analytics',
] as const;

export const FUNDAMENTALS = [
  {
    title: 'What data engineering is',
    body: 'Data engineering builds the systems that move, store, clean, and serve data. Applications, dashboards, machine learning, and finance reports all depend on that work. A data engineer owns pipeline reliability, storage design, and the contracts between producers and consumers.',
  },
  {
    title: 'Data engineering, data science, and analytics engineering',
    body: 'A data scientist asks questions and builds models. An analytics engineer usually models trusted warehouse tables for analysis. A data engineer owns ingestion, storage, orchestration, quality gates, and the platform those other roles use. The roles overlap, but pipeline failure is still a data-engineering problem.',
  },
  {
    title: 'Structured, semi-structured, and unstructured data',
    body: 'Orders in a relational table are structured. JSON click events are semi-structured. Images and free-text tickets are unstructured. The storage and validation choices change with the shape of the data.',
  },
  {
    title: 'OLTP versus OLAP',
    body: 'OLTP systems such as checkout databases serve many small reads and writes. OLAP systems scan large histories to answer questions such as monthly revenue. A warehouse, lake, or lakehouse exists because the operational database is the wrong shape for those scans.',
  },
  {
    title: 'Warehouses, lakes, and lakehouses',
    body: 'A warehouse stores modeled tables for analysis. A lake keeps raw files in object storage and often applies schema on read. A lakehouse adds table metadata, snapshots, and transactions on top of lake files so analytical tables can change safely.',
  },
  {
    title: 'Distributed data processing',
    body: 'When one machine cannot finish the job, work is split across workers. The hard parts are partition balance, shuffles, retries, and correctness after failure. More workers do not create perfectly linear speedup.',
  },
  {
    title: 'Data lifecycle and platform architecture',
    body: 'Data is created in source systems, ingested, processed, stored, transformed, served, and finally used in analytics. A data platform is the set of contracts and systems that keep that journey reliable. Applications need fresh operational reads. Analytics needs modeled history. Machine learning needs labeled, reproducible features. Reports need numbers that still add up after a retry.',
  },
  {
    title: 'Data pipelines and ingestion trade-offs',
    body: 'A pipeline is a repeatable path from a source to a consumer. Batch jobs move a bounded set of records on a schedule. Micro-batches cut delay without running a fully continuous processor. Streaming keeps a durable log and accepts lag as a first-class signal. CDC copies committed database changes, including deletes. The right choice depends on freshness, volume, replay, and how much load the source can take.',
  },
  {
    title: 'Data formats and modeling',
    body: 'JSON is convenient for events and nested payloads. Parquet, ORC, and Avro are common analytical or interchange formats. Row formats help when a job reads a whole record. Columnar formats help when a query needs a few columns from many rows. Analytical models often denormalize into facts and dimensions so the common queries stay simple. Data contracts say which fields, types, and freshness a consumer can trust.',
  },
];

export const DELIVERY_LESSONS = [
  { title: 'At-most-once', body: 'The system may lose an event and will not redeliver it. Use this only when loss is acceptable.' },
  { title: 'At-least-once', body: 'The system retries until it believes the consumer succeeded. Duplicates are normal. Consumers must be idempotent.' },
  { title: 'Effectively-once', body: 'Duplicates may still arrive, but the sink applies each event id once. The result looks once-only inside that boundary.' },
  { title: 'Exactly-once', body: 'Exactly-once is a claim about a system boundary and a transaction, not a magic broker setting. A broker can still redeliver to a sink that writes twice.' },
];

export const DATA_PLATFORM_PATHS = [
  { level: 'Beginner', items: ['Fundamentals', 'SQL labs', 'Ingestion', 'Formats', 'Basic ETL'] },
  { level: 'Intermediate', items: ['Warehousing', 'Streaming', 'Kafka concepts', 'CDC', 'Orchestration', 'Data quality'] },
  { level: 'Advanced', items: ['Distributed processing', 'Spark concepts', 'Lakehouse', 'Lineage', 'Governance', 'Cost'] },
  { level: 'Expert', items: ['Platform architecture', 'Multi-region streaming trade-offs', 'Reliability', 'Cost optimization', 'Design interviews'] },
];

export const RELATED_LINKS = {
  lessons: ['LES-122', 'LES-123', 'LES-119', 'LES-120', 'LES-121', 'LES-055', 'LES-058'],
  cases: ['ecs-kafka-partition-log', 'ecs-postgres-standby', 'ecs-stripe-idempotency'],
  deLabs: ['de-lab-14', 'de-lab-16', 'de-lab-22', 'de-lab-24', 'de-lab-26', 'de-lab-27'],
};
