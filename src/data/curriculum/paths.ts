import type { LabId, LearningPath } from './types';

export const LAB_CATALOG: Array<{
  id: LabId;
  title: string;
  domain: string;
  summary: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  lessonId?: string;
}> = [
  {
    id: 'networking',
    title: 'Request Lifecycle & TLS Lab',
    domain: 'Networking',
    summary: 'Step through DNS lookup, TCP 3-way handshake, TLS 1.3, and HTTP/3 QUIC with adjustable latency and packet loss.',
    difficulty: 'beginner',
    lessonId: 'life-of-a-web-request',
  },
  {
    id: 'load-balancing',
    title: 'Load Balancing Simulator',
    domain: 'Backend & Cloud',
    summary: 'Add or kill backend nodes, switch Round Robin / Least Connections / IP Hash, and fire traffic bursts.',
    difficulty: 'intermediate',
    lessonId: 'load-balancing-scaling',
  },
  {
    id: 'caching',
    title: 'Caching & Eviction Lab',
    domain: 'Caching',
    summary: 'Compare LRU vs LFU eviction policies, track hit rate live, and trigger a cache stampede scenario.',
    difficulty: 'intermediate',
    lessonId: 'caching-eviction-stampedes',
  },
  {
    id: 'btree-acid',
    title: 'B-Tree & ACID Isolation Lab',
    domain: 'Databases',
    summary: 'Trace balanced B-Tree lookup hops versus full table scans and simulate SQL isolation anomalies.',
    difficulty: 'intermediate',
    lessonId: 'btree-lsm-indexes',
  },
  {
    id: 'quorum-cap',
    title: 'Quorum & CAP Partition Lab',
    domain: 'Distributed Systems',
    summary: 'Tune N/W/R replicas, inject a network partition, and observe quorum intersection and CP vs AP behavior.',
    difficulty: 'advanced',
    lessonId: 'replication-quorums-cap',
  },
  {
    id: 'message-queue',
    title: 'Message Queue & Backpressure Lab',
    domain: 'Distributed Systems',
    summary: 'Publish events across topic partitions, pause consumers, observe lag growth, retries, and dead-letter routing.',
    difficulty: 'intermediate',
    lessonId: 'consensus-raft-split-brain',
  },
];

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'cs-foundations',
    title: 'Computer Science Foundations',
    summary: 'Start from zero: silicon latency, virtual memory, threads, estimation, and how the internet works.',
    audience: 'Beginners & career switchers',
    level: 'beginner',
    lessonIds: ['cpu-memory-storage', 'estimation-littles-law', 'processes-threads-virtual-memory', 'life-of-a-web-request'],
    labIds: ['networking'],
    plannedTopics: ['Discrete Math & Graph Theory', 'Compilers, ASTs & Garbage Collection'],
  },
  {
    id: 'backend-engineering',
    title: 'Backend Engineering',
    summary: 'Build reliable APIs, defend services against retries and bursts, and scale horizontally.',
    audience: 'Web & API developers',
    level: 'intermediate',
    lessonIds: ['life-of-a-web-request', 'api-idempotency-rate-limiting', 'load-balancing-scaling', 'caching-eviction-stampedes'],
    labIds: ['networking', 'load-balancing', 'caching'],
    plannedTopics: ['Structured Logging & OpenTelemetry', 'Message Queues & Outbox Pattern'],
  },
  {
    id: 'database-engineering',
    title: 'Database Engineering',
    summary: 'Go beneath ORM queries into B+Trees, LSM compaction, MVCC, WAL durability, and isolation levels.',
    audience: 'Backend & data engineers',
    level: 'intermediate',
    lessonIds: ['cpu-memory-storage', 'btree-lsm-indexes', 'acid-mvcc-isolation', 'replication-quorums-cap'],
    labIds: ['btree-acid', 'quorum-cap'],
    plannedTopics: ['Sharding & Distributed SQL', 'Filesystem Journaling & Direct I/O'],
  },
  {
    id: 'system-design-interviews',
    title: 'System Design Interview Prep',
    summary: 'Master capacity estimation, bottleneck analysis, caching, quorums, and structured trade-off narratives.',
    audience: 'Interview candidates (Mid → Staff)',
    level: 'intermediate',
    lessonIds: ['estimation-littles-law', 'load-balancing-scaling', 'caching-eviction-stampedes', 'replication-quorums-cap', 'writing-rfcs-and-adrs'],
    labIds: ['load-balancing', 'caching', 'quorum-cap'],
    plannedTopics: ['Timed HLD Mock Rubrics'],
  },
  {
    id: 'distributed-systems',
    title: 'Distributed Systems',
    summary: 'Replication lag, quorum math, CAP/PACELC, Raft leader election, split-brain, and fencing tokens.',
    audience: 'Senior backend & infra engineers',
    level: 'advanced',
    lessonIds: ['acid-mvcc-isolation', 'replication-quorums-cap', 'consensus-raft-split-brain'],
    labIds: ['quorum-cap', 'message-queue'],
    plannedTopics: ['CRDTs & Operational Transformation', 'Deterministic Simulation Testing'],
  },
  {
    id: 'ai-systems',
    title: 'AI Systems Engineering',
    summary: 'Understand GPU HBM limits, KV caching, continuous batching, quantization, and cost-aware routing.',
    audience: 'ML infra & platform engineers',
    level: 'advanced',
    lessonIds: ['cpu-memory-storage', 'load-balancing-scaling', 'serving-llms-kv-cache', 'writing-rfcs-and-adrs'],
    labIds: ['load-balancing'],
    plannedTopics: ['FlashAttention & Speculative Decoding', 'Agent Sandboxing & MCP Security'],
  },
  {
    id: 'software-architect',
    title: 'Senior Software Architect',
    summary: 'Connect capacity math, failure analysis, distributed safety, and clear RFC/ADR communication.',
    audience: 'Staff engineers & tech leads',
    level: 'advanced',
    lessonIds: ['estimation-littles-law', 'replication-quorums-cap', 'consensus-raft-split-brain', 'serving-llms-kv-cache', 'writing-rfcs-and-adrs'],
    labIds: ['quorum-cap', 'load-balancing'],
    plannedTopics: ['FinOps & Cloud Governance', 'Migration Planning & Compliance (SOC 2 / GDPR)'],
  },
];
