import type {
  QBankDifficulty,
  QBankProvenance,
  QBankQuestionType,
  QBankSubject,
} from '@/domain/qbank-schema';

export interface SubjectMeta {
  id: QBankSubject;
  label: string;
  targetCount: number;
  description: string;
  coreTopics: string[];
}

export const QBANK_SUBJECTS: SubjectMeta[] = [
  {
    id: 'cs-architecture',
    label: 'Computer Science and Architecture',
    targetCount: 450,
    description: 'CPUs, registers, caches, RAM, storage, binary representation, interrupts, and memory models.',
    coreTopics: ['CPU Pipeline', 'Cache Hierarchy', 'Number Systems', 'Virtual Memory Hardware', 'DMA and Interrupts'],
  },
  {
    id: 'operating-systems',
    label: 'Operating Systems',
    targetCount: 650,
    description: 'Processes, threads, scheduling, synchronization, deadlocks, paging, file systems, and Linux isolation.',
    coreTopics: ['Processes and Threads', 'Scheduling', 'Locks and Deadlocks', 'Paging and TLB', 'File Systems', 'Namespaces and cgroups'],
  },
  {
    id: 'dsa',
    label: 'Data Structures and Algorithms',
    targetCount: 1500,
    description: 'Arrays, hash tables, trees, heaps, graphs, dynamic programming, sorting, searching, and complexity.',
    coreTopics: ['Arrays and Strings', 'Hash Tables', 'Trees and Tries', 'Graphs', 'Dynamic Programming', 'Complexity Analysis'],
  },
  {
    id: 'programming-languages',
    label: 'Programming Fundamentals and Languages',
    targetCount: 500,
    description: 'Typing, compilation, memory allocation, garbage collection, closures, async runtimes, and generics.',
    coreTopics: ['Type Systems', 'Memory and GC', 'Event Loops', 'Closures and Scope', 'Error Handling'],
  },
  {
    id: 'oop',
    label: 'Object-Oriented Programming',
    targetCount: 350,
    description: 'Encapsulation, abstraction, inheritance, polymorphism, composition, and SOLID design principles.',
    coreTopics: ['Four Pillars', 'Composition vs Inheritance', 'SOLID', 'Interfaces and Abstract Classes', 'Object Lifecycle'],
  },
  {
    id: 'software-design-patterns',
    label: 'Software Engineering and Design Patterns',
    targetCount: 350,
    description: 'Creational, structural, and behavioral patterns, clean architecture, refactoring, and testing.',
    coreTopics: ['Creational Patterns', 'Structural Patterns', 'Behavioral Patterns', 'Clean Architecture', 'Testing Strategy'],
  },
  {
    id: 'dbms-sql',
    label: 'DBMS and SQL',
    targetCount: 850,
    description: 'SQL queries, joins, window functions, normalization, B+Trees, LSM-Trees, WAL, MVCC, and isolation.',
    coreTopics: ['SQL and Window Functions', 'Normalization', 'Indexes', 'ACID and MVCC', 'Query Optimization', 'NoSQL'],
  },
  {
    id: 'computer-networking',
    label: 'Computer Networking',
    targetCount: 650,
    description: 'OSI/TCP-IP, IPv4/CIDR, DNS, TCP/UDP, TLS 1.3, HTTP/1.1 to HTTP/3, proxies, and CDNs.',
    coreTopics: ['DNS', 'TCP and UDP', 'TLS and PKI', 'HTTP Versions', 'Subnetting and Routing', 'CDNs and Proxies'],
  },
  {
    id: 'web-backend',
    label: 'Web and Backend Engineering',
    targetCount: 700,
    description: 'Browser request lifecycle, auth/sessions/JWT, caching, background jobs, queues, and scaling.',
    coreTopics: ['Browser Security', 'Auth and Sessions', 'Caching', 'Background Workers', 'Load Balancing'],
  },
  {
    id: 'api-design',
    label: 'API Design and Architecture',
    targetCount: 350,
    description: 'REST, GraphQL, gRPC, versioning, pagination, idempotency, rate limiting, and webhooks.',
    coreTopics: ['REST Contracts', 'Pagination', 'Idempotency', 'Rate Limiting', 'GraphQL vs gRPC'],
  },
  {
    id: 'distributed-systems',
    label: 'Distributed Systems',
    targetCount: 900,
    description: 'Replication, sharding, quorums, CAP/PACELC, consistent hashing, consensus, locks, and delivery.',
    coreTopics: ['Replication', 'Consistent Hashing', 'Quorums and CAP', 'Raft and Paxos', 'Distributed Transactions', 'Clocks'],
  },
  {
    id: 'high-level-design',
    label: 'High-Level System Design',
    targetCount: 800,
    description: 'Capacity estimation, multi-tier architecture, real-world case designs, bottlenecks, and trade-offs.',
    coreTopics: ['Capacity Math', 'Feeds and Messaging', 'Streaming and Storage', 'Search and Discovery', 'Payments and Booking'],
  },
  {
    id: 'low-level-design',
    label: 'Low-Level System Design',
    targetCount: 450,
    description: 'Class design, state machines, thread-safe data structures, parking lots, elevators, and schedulers.',
    coreTopics: ['Domain Modeling', 'State Machines', 'Thread-Safe Stores', 'Plugin Architectures', 'Extensible Interfaces'],
  },
  {
    id: 'cloud-devops',
    label: 'Cloud and DevOps',
    targetCount: 450,
    description: 'Containers, Docker, Kubernetes, CI/CD, IaC, cloud networking, autoscaling, and deployment safety.',
    coreTopics: ['Docker Internals', 'Kubernetes', 'CI/CD Strategies', 'VPC and Cloud Regions', 'Autoscaling'],
  },
  {
    id: 'security',
    label: 'Security',
    targetCount: 350,
    description: 'OWASP threats, SQL injection, XSS, CSRF, SSRF, password hashing, encryption, OAuth, and zero trust.',
    coreTopics: ['Injection and XSS', 'CSRF and CORS', 'OAuth 2.0 and OIDC', 'Hashing and Encryption', 'Secrets Management'],
  },
  {
    id: 'data-engineering',
    label: 'Data Engineering',
    targetCount: 250,
    description: 'ETL/ELT pipelines, batch vs streaming, partitioning, lakehouses, Parquet, and schema evolution.',
    coreTopics: ['Batch vs Streaming', 'Columnar Formats', 'Kafka Pipelines', 'OLTP vs OLAP', 'Data Quality'],
  },
  {
    id: 'ai-ml-systems',
    label: 'AI and Machine Learning Systems',
    targetCount: 250,
    description: 'LLM inference, KV caching, continuous batching, RAG retrieval, embeddings, evals, and GPU limits.',
    coreTopics: ['LLM Inference', 'KV Cache and PagedAttention', 'RAG Architecture', 'Vector Indexes', 'Safety and Evals'],
  },
  {
    id: 'sre',
    label: 'Site Reliability Engineering',
    targetCount: 200,
    description: 'SLIs/SLOs/error budgets, observability, alerting, incident response, chaos testing, and capacity.',
    coreTopics: ['SLIs and SLOs', 'Logs Metrics Traces', 'Incident Response', 'Retry and Backpressure', 'Blameless Postmortems'],
  },
  {
    id: 'behavioral-leadership',
    label: 'Behavioral and Engineering Leadership',
    targetCount: 200,
    description: 'Conflict resolution, ownership, technical judgment, mentoring, incident leadership, and RFC debates.',
    coreTopics: ['STAR Storytelling', 'Technical Conflict', 'Ownership and Impact', 'Outage Leadership', 'Prioritization'],
  },
];

export const QBANK_SUBJECT_MAP: Record<QBankSubject, SubjectMeta> = Object.fromEntries(
  QBANK_SUBJECTS.map((s) => [s.id, s]),
) as Record<QBankSubject, SubjectMeta>;

export const QBANK_DIFFICULTIES: Array<{
  id: QBankDifficulty;
  label: string;
  targetCount: number;
  minExplanationWords: number;
}> = [
  { id: 'beginner', label: 'Beginner', targetCount: 2500, minExplanationWords: 90 },
  { id: 'intermediate', label: 'Intermediate', targetCount: 3000, minExplanationWords: 120 },
  { id: 'advanced', label: 'Advanced', targetCount: 2500, minExplanationWords: 150 },
  { id: 'expert', label: 'Expert and Architect', targetCount: 2000, minExplanationWords: 180 },
];

export const QBANK_PROVENANCE_LABELS: Record<QBankProvenance, { label: string; note: string }> = {
  publicly_documented: {
    label: 'Publicly documented',
    note: 'Backed by a verifiable public source URL.',
  },
  candidate_reported: {
    label: 'Candidate-reported',
    note: 'Based on publicly shared candidate interview reports with citation.',
  },
  commonly_reported: {
    label: 'Commonly reported topic',
    note: 'Recurring core topic widely documented across engineering interview guides.',
  },
  original_practice: {
    label: 'Original practice question',
    note: 'Authored specifically for Design for Scale to teach this concept clearly.',
  },
  company_style_simulation: {
    label: 'Company-style simulation',
    note: 'Original scenario modeled on a company domain, not claimed as a leaked question.',
  },
};

export const QBANK_TYPE_LABELS: Record<QBankQuestionType, string> = {
  conceptual: 'Conceptual',
  definition: 'Definition',
  technical_explanation: 'Technical explanation',
  coding: 'Coding',
  algorithm: 'Algorithm',
  debugging: 'Debugging',
  sql: 'SQL',
  architecture: 'Architecture',
  system_design: 'System design',
  scenario_based: 'Scenario-based',
  comparison: 'Comparison',
  troubleshooting: 'Troubleshooting',
  behavioral: 'Behavioral',
  mathematical: 'Mathematical',
  performance_optimization: 'Performance optimization',
};

export const QBANK_TOTAL_TARGET = QBANK_SUBJECTS.reduce((sum, s) => sum + s.targetCount, 0);
