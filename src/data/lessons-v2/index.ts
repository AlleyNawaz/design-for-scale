import type { LessonV2, LessonV2Meta } from '@/domain/lesson-v2-schema';

export interface StructuredCourseSummary {
  courseId: string;
  domainId: string;
  title: string;
  summary: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  lessonIds: string[];
  shardKey: string;
}

export const STRUCTURED_COURSES: StructuredCourseSummary[] = [
  {
    courseId: 'CRS-01',
    domainId: 'DOM-01',
    title: 'Computing Fundamentals, Data Representation and Command Line',
    summary: 'Complete course covering hardware, binary/hex, UTF-8, compilers/VMs, POSIX pipes, and environment/process basics.',
    difficulty: 'Beginner',
    lessonIds: ['LES-001', 'LES-002', 'LES-003', 'LES-004', 'LES-005', 'LES-006'],
    shardKey: 'foundations',
  },
  {
    courseId: 'CRS-02',
    domainId: 'DOM-02',
    title: 'CPU Architecture, Memory Hierarchy and Parallel Hardware',
    summary: 'Complete course covering instruction cycles, stack frames, pipelining, L1-L3 cache lines, false sharing, DMA/NVMe, and GPUs.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-007', 'LES-008', 'LES-009', 'LES-010', 'LES-011', 'LES-012'],
    shardKey: 'architecture',
  },
  {
    courseId: 'CRS-03',
    domainId: 'DOM-03',
    title: 'Core Programming Concepts and Problem Solving',
    summary: 'Complete language-independent course covering types, closures, immutability, stack/heap references, recursion, errors, and tests.',
    difficulty: 'Beginner',
    lessonIds: ['LES-013', 'LES-014', 'LES-015', 'LES-016', 'LES-017', 'LES-018'],
    shardKey: 'programming',
  },
  {
    courseId: 'CRS-04',
    domainId: 'DOM-04',
    title: 'Discrete Mathematics, Logic and Graph Theory',
    summary: 'Complete course linking boolean logic, sets/relations, induction, combinatorics, recurrences, and graphs straight to real software.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-019', 'LES-020', 'LES-021', 'LES-022'],
    shardKey: 'cs-math',
  },
  {
    courseId: 'CRS-05',
    domainId: 'DOM-04',
    title: 'Probability, Statistics and Performance Mathematics',
    summary: 'Complete course covering Bayes rule, birthday-bound ID collisions, p95/p99 tail latency, fan-out math, and Little Law.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-023', 'LES-024'],
    shardKey: 'probability-math',
  },
  {
    courseId: 'CRS-06',
    domainId: 'DOM-05',
    title: 'Complexity Analysis, Linear Structures and Hash Tables',
    summary: 'Complete course covering Big O/Omega/Theta, arrays/lists/queues, hash tables, sorting, binary search, sliding window, and bitmasks.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-025', 'LES-026', 'LES-027', 'LES-028', 'LES-029'],
    shardKey: 'dsa-core',
  },
  {
    courseId: 'CRS-07',
    domainId: 'DOM-05',
    title: 'Trees, Heaps, Graphs, Dynamic Programming and Strings',
    summary: 'Complete course covering BST/AVL/Red-Black trees, heaps, tries, Union-Find, BFS/DFS/Kahn/Dijkstra, greedy/DP, KMP, and Bloom filters.',
    difficulty: 'Advanced',
    lessonIds: ['LES-030', 'LES-031', 'LES-032', 'LES-033', 'LES-034'],
    shardKey: 'dsa-advanced',
  },
  {
    courseId: 'CRS-08',
    domainId: 'DOM-06',
    title: 'Processes, Threads, Scheduling and Concurrency',
    summary: 'Complete course covering kernel/user space, syscalls, schedulers, races, mutexes/semaphores/CAS, deadlocks, signals, and IPC.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-035', 'LES-036', 'LES-037', 'LES-038', 'LES-039'],
    shardKey: 'os-concurrency',
  },
  {
    courseId: 'CRS-09',
    domainId: 'DOM-06',
    title: 'Virtual Memory, File Systems, Linux Internals and Containers',
    summary: 'Complete course covering page tables/TLB, COW, inodes/FDs/fsync, Linux triage tools, namespaces, cgroups, and OverlayFS.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-040', 'LES-041', 'LES-042', 'LES-043'],
    shardKey: 'os-linux',
  },
  {
    courseId: 'CRS-10',
    domainId: 'DOM-07',
    title: 'Programming Paradigms, OOP, SOLID and Clean Code',
    summary: 'Complete course covering language runtimes, OOP/FP paradigms, invariants, SOLID/DI, design principles, code smells, and refactoring.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-044', 'LES-045', 'LES-046', 'LES-047'],
    shardKey: 'paradigms-oop',
  },
  {
    courseId: 'CRS-11',
    domainId: 'DOM-07',
    title: 'Software Design Patterns and Anti-Patterns',
    summary: 'Complete course covering all GoF Creational, Structural, and Behavioral patterns, modern app patterns, FSMs, and anti-patterns.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-048', 'LES-049', 'LES-050'],
    shardKey: 'design-patterns',
  },
  {
    courseId: 'CRS-12',
    domainId: 'DOM-08',
    title: 'Software Engineering, Git, Testing and Delivery Practices',
    summary: 'Complete course covering FR/NFR specs, Scrum/Kanban, Git DAG workflows, testing pyramid, CI/CD gates, SemVer, and tech debt.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-051', 'LES-052', 'LES-053', 'LES-054'],
    shardKey: 'software-eng',
  },
  {
    courseId: 'CRS-13',
    domainId: 'DOM-09',
    title: 'Relational Modeling and SQL Mastery',
    summary: 'Complete course covering relational constraints, 1NF-BCNF normalization, JOIN/NULL traps, CTEs, and window functions verified on SQLite.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-055', 'LES-056', 'LES-057', 'LES-058'],
    shardKey: 'sql-foundations',
  },
  {
    courseId: 'CRS-14',
    domainId: 'DOM-09',
    title: 'Database Internals, Indexing, Transactions and Scaling',
    summary: 'Complete course covering PostgreSQL/MySQL internals, buffer pools, B+Trees, LSM/WAL, MVCC/ACID/recovery, pooling, sharding, PITR, and security.',
    difficulty: 'Advanced',
    lessonIds: ['LES-059', 'LES-060', 'LES-061', 'LES-062', 'LES-063', 'LES-064'],
    shardKey: 'db-internals',
  },
  {
    courseId: 'CRS-15',
    domainId: 'DOM-09',
    title: 'Non-Relational, Specialized and Modern Storage Systems',
    summary: 'Complete course covering Redis, MongoDB, Cassandra, DynamoDB, Neo4j, ClickHouse, OpenSearch/ES, Vector DBs (HNSW/pgvector), and NewSQL.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-065', 'LES-066'],
    shardKey: 'nosql-storage',
  },
  {
    courseId: 'CRS-16',
    domainId: 'DOM-10',
    title: 'Network Protocols, Addressing and Transport Internals',
    summary: 'Complete course covering OSI/TCP-IP, ARP/MTU, CIDR/NAT, DNS resolution, TCP reliability/BDP, UDP, QUIC, and epoll sockets.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-067', 'LES-068', 'LES-069', 'LES-070', 'LES-071'],
    shardKey: 'networking-core',
  },
  {
    courseId: 'CRS-17',
    domainId: 'DOM-10',
    title: 'Application Protocols, Load Balancing, CDNs and Troubleshooting',
    summary: 'Complete course covering TLS 1.3, HTTP/1.1-3, SSE/WebSockets, L4/L7 load balancing, health probes, CDN caching, and mtr debugging.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-072', 'LES-073', 'LES-074', 'LES-075'],
    shardKey: 'networking-app',
  },
  {
    courseId: 'CRS-18',
    domainId: 'DOM-11',
    title: 'Browser Architecture, HTTP Lifecycle and Web Security',
    summary: 'Complete course covering URL-to-pixels rendering pipeline, JS event loop, cookies/storage/CORS, CSR/SSR/SSG/ISR, Core Web Vitals, and CSP.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-076', 'LES-077', 'LES-078'],
    shardKey: 'web-browser',
  },
  {
    courseId: 'CRS-19',
    domainId: 'DOM-12',
    title: 'Backend Services, Authentication and Reliable Request Handling',
    summary: 'Complete course covering middleware/frameworks, caching/stampedes, presigned uploads, sessions/JWT rotation, OAuth 2.0+PKCE, and OIDC.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-079', 'LES-080', 'LES-081', 'LES-082', 'LES-083'],
    shardKey: 'backend-services',
  },
  {
    courseId: 'CRS-20',
    domainId: 'DOM-12',
    title: 'API Engineering: REST, GraphQL, gRPC, Rate Limiting and Webhooks',
    summary: 'Complete course covering REST/cursor pagination/OpenAPI, GraphQL DataLoader, gRPC/Protobuf compatibility, and HMAC signed webhooks.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-084', 'LES-085', 'LES-086'],
    shardKey: 'api-engineering',
  },
  {
    courseId: 'CRS-21',
    domainId: 'DOM-13',
    title: 'Distributed Systems Fundamentals, Replication and Consistency',
    summary: 'Complete course covering partial failures, retries/jitter, leader-follower/multi-leader/leaderless quorums, CAP/PACELC, and consistent hashing.',
    difficulty: 'Advanced',
    lessonIds: ['LES-087', 'LES-088', 'LES-089', 'LES-090'],
    shardKey: 'distributed-core',
  },
  {
    courseId: 'CRS-22',
    domainId: 'DOM-13',
    title: 'Consensus, Distributed Transactions, Clocks and Fault Tolerance',
    summary: 'Complete course covering Lamport/Vector/HLC clocks, Raft consensus, fencing tokens, 2PC/Sagas/Outbox/CDC, and circuit breakers/bulkheads.',
    difficulty: 'Expert',
    lessonIds: ['LES-091', 'LES-092', 'LES-093', 'LES-094', 'LES-095'],
    shardKey: 'distributed-consensus',
  },
  {
    courseId: 'CRS-23',
    domainId: 'DOM-14',
    title: 'High-Level System Design Methodology',
    summary: 'Complete course covering scalability scoping, Little/Amdahl/tail-latency estimation, Redis, L4/L7 P2C LB, CDN shields, and cache stampedes.',
    difficulty: 'Advanced',
    lessonIds: ['LES-096', 'LES-097', 'LES-098'],
    shardKey: 'hld-scalability',
  },
  {
    courseId: 'CRS-24',
    domainId: 'DOM-14',
    title: 'Low-Level Object and Component Design (LLD)',
    summary: 'Complete course covering UML class/sequence diagrams, Library, Parking Lot, Elevator, LRU+TTL Cache, Token Bucket, Splitwise, and Booking.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-099', 'LES-100', 'LES-101'],
    shardKey: 'lld-design',
  },
  {
    courseId: 'CRS-25',
    domainId: 'DOM-15',
    title: 'Cloud Architecture Fundamentals (AWS, Azure and GCP)',
    summary: 'Complete course covering IaaS/PaaS/SaaS, multi-AZ resilience, VPC/IAM networking, auto scaling, FinOps, and multi-region DR strategies.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-102', 'LES-103', 'LES-104'],
    shardKey: 'cloud-multiregion',
  },
  {
    courseId: 'CRS-26',
    domainId: 'DOM-16',
    title: 'Containers, Docker and Kubernetes Orchestration',
    summary: 'Complete course covering multi-stage non-root Docker images, K8s control plane/scheduling/limits, Services/Ingress, probes, Secrets, and Helm.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-105', 'LES-106', 'LES-107'],
    shardKey: 'containers-k8s',
  },
  {
    courseId: 'CRS-27',
    domainId: 'DOM-16',
    title: 'Infrastructure as Code, GitOps, Deployments and Platform Engineering',
    summary: 'Complete course covering Terraform remote state locking, drift detection, GitOps, rolling/blue-green/canary rollouts, expand-contract DB migrations, and IDPs.',
    difficulty: 'Advanced',
    lessonIds: ['LES-108', 'LES-109'],
    shardKey: 'iac-deployments',
  },
  {
    courseId: 'CRS-28',
    domainId: 'DOM-17',
    title: 'Observability, SLOs, Incidents and Resilience Engineering',
    summary: 'Complete course covering SLIs/SLOs/SLAs, error budgets, RED/USE, flame graphs, load testing, blameless postmortems, DR drills, and chaos.',
    difficulty: 'Advanced',
    lessonIds: ['LES-110', 'LES-111', 'LES-112', 'LES-113'],
    shardKey: 'sre-performance',
  },
  {
    courseId: 'CRS-29',
    domainId: 'DOM-18',
    title: 'Cryptography, Auth Security and OWASP Application Defense',
    summary: 'Complete course covering CIA/STRIDE threat modeling, hashing/AEAD/PKI, and structural defenses against SQLi, XSS, CSRF, SSRF, and cmd injection.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-114', 'LES-115', 'LES-116'],
    shardKey: 'app-security',
  },
  {
    courseId: 'CRS-30',
    domainId: 'DOM-18',
    title: 'Infrastructure, Container, Cloud and Supply Chain Security',
    summary: 'Complete course covering secrets managers, rotation, zero-trust mTLS, NetworkPolicies, container hardening, SBOMs, SAST/DAST/SCA, and CVE triage.',
    difficulty: 'Advanced',
    lessonIds: ['LES-117', 'LES-118'],
    shardKey: 'infra-security',
  },
  {
    courseId: 'CRS-31',
    domainId: 'DOM-19',
    title: 'Message Queues, Event Streaming, Kafka and Event-Driven Design',
    summary: 'Complete course covering RabbitMQ vs Kafka/KRaft, partitions, offsets, ISR, delivery semantics, DLQs, schema evolution, compaction, and stream windows.',
    difficulty: 'Advanced',
    lessonIds: ['LES-119', 'LES-120', 'LES-121'],
    shardKey: 'messaging-kafka',
  },
  {
    courseId: 'CRS-32',
    domainId: 'DOM-20',
    title: 'Data Engineering Pipelines, Warehouses and Lakehouses',
    summary: 'Complete course covering OLTP vs OLAP, columnar Parquet storage, star schemas, ETL vs ELT, Iceberg/Delta/Hudi lakehouses, idempotent backfills, and quality checks.',
    difficulty: 'Advanced',
    lessonIds: ['LES-122', 'LES-123'],
    shardKey: 'data-engineering',
  },
  {
    courseId: 'CRS-33',
    domainId: 'DOM-20',
    title: 'Search Engines, Inverted Indexes and Geospatial Systems',
    summary: 'Complete course covering tokenization, inverted indexes, TF-IDF/BM25 ranking, immutable Lucene segments, scatter-gather sharding, Geohash, Quadtrees, R-Trees, and H3 grids.',
    difficulty: 'Advanced',
    lessonIds: ['LES-124', 'LES-125'],
    shardKey: 'search-geo',
  },
  {
    courseId: 'CRS-34',
    domainId: 'DOM-21',
    title: 'AI, Machine Learning and LLM Foundations for Engineers',
    summary: 'Complete course covering supervised/unsupervised ML, overfitting, leakage, precision/recall/F1, neural networks, BPE tokenization, embeddings, self-attention, and context windows.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-126', 'LES-127'],
    shardKey: 'ai-ml-foundations',
  },
  {
    courseId: 'CRS-35',
    domainId: 'DOM-21',
    title: 'GPU Infrastructure, Inference Serving, RAG, Agents and AI Security',
    summary: 'Complete course covering VRAM sizing, KV cache, continuous batching, quantization, hybrid RRF RAG, bounded tool-calling agents, evals, and OWASP LLM Top 10:2026 security.',
    difficulty: 'Advanced',
    lessonIds: ['LES-128', 'LES-129', 'LES-130'],
    shardKey: 'ai-production',
  },
  {
    courseId: 'CRS-36',
    domainId: 'DOM-22',
    title: 'Architectural Styles, DDD and Enterprise System Evolution',
    summary: 'Complete course covering Clean/Hexagonal/Onion/Vertical Slice, Modular Monoliths, Microservices, Strategic/Tactical DDD, and Strangler Fig.',
    difficulty: 'Expert',
    lessonIds: ['LES-131', 'LES-132'],
    shardKey: 'architecture-ddd',
  },
  {
    courseId: 'CRS-39',
    domainId: 'DOM-24',
    title: 'Technical Communication, Design Docs and Staff/Principal Leadership',
    summary: 'Complete course covering RFCs, ADRs, postmortems, code review leadership, tech debt hotspots, build-vs-buy TCO, and STAR storytelling.',
    difficulty: 'Advanced',
    lessonIds: ['LES-158', 'LES-159', 'LES-160'],
    shardKey: 'eng-leadership',
  },
];

const SHARD_LOADERS: Record<string, () => Promise<LessonV2[]>> = {
  foundations: () => import('./shards/foundations').then((m) => m.FOUNDATIONS_V2_LESSONS),
  architecture: () => import('./shards/architecture').then((m) => m.ARCHITECTURE_V2_LESSONS),
  programming: () => import('./shards/programming').then((m) => m.PROGRAMMING_V2_LESSONS),
  'cs-math': () => import('./shards/cs-math').then((m) => m.CS_MATH_V2_LESSONS),
  'probability-math': () => import('./shards/probability-math').then((m) => m.PROBABILITY_MATH_V2_LESSONS),
  'dsa-core': () => import('./shards/dsa-core').then((m) => m.DSA_CORE_V2_LESSONS),
  'dsa-advanced': () => import('./shards/dsa-advanced').then((m) => m.DSA_ADVANCED_V2_LESSONS),
  'os-concurrency': () => import('./shards/os-concurrency').then((m) => m.OS_CONCURRENCY_V2_LESSONS),
  'os-linux': () => import('./shards/os-linux').then((m) => m.OS_LINUX_V2_LESSONS),
  'paradigms-oop': () => import('./shards/paradigms-oop').then((m) => m.PARADIGMS_OOP_V2_LESSONS),
  'design-patterns': () => import('./shards/design-patterns').then((m) => m.DESIGN_PATTERNS_V2_LESSONS),
  'software-eng': () => import('./shards/software-eng').then((m) => m.SOFTWARE_ENG_V2_LESSONS),
  'sql-foundations': () => import('./shards/sql-foundations').then((m) => m.SQL_FOUNDATIONS_V2_LESSONS),
  'db-internals': () => import('./shards/db-internals').then((m) => m.DB_INTERNALS_V2_LESSONS),
  'nosql-storage': () => import('./shards/nosql-storage').then((m) => m.NOSQL_STORAGE_V2_LESSONS),
  'networking-core': () => import('./shards/networking-core').then((m) => m.NETWORKING_CORE_V2_LESSONS),
  'networking-app': () => import('./shards/networking-app').then((m) => m.NETWORKING_APP_V2_LESSONS),
  'web-browser': () => import('./shards/web-browser').then((m) => m.WEB_BROWSER_V2_LESSONS),
  'backend-services': () => import('./shards/backend-services').then((m) => m.BACKEND_SERVICES_V2_LESSONS),
  'api-engineering': () => import('./shards/api-engineering').then((m) => m.API_ENGINEERING_V2_LESSONS),
  'distributed-core': () => import('./shards/distributed-core').then((m) => m.DISTRIBUTED_CORE_V2_LESSONS),
  'distributed-consensus': () => import('./shards/distributed-consensus').then((m) => m.DISTRIBUTED_CONSENSUS_V2_LESSONS),
  'hld-scalability': () => import('./shards/hld-scalability').then((m) => m.HLD_SCALABILITY_V2_LESSONS),
  'lld-design': () => import('./shards/lld-design').then((m) => m.LLD_DESIGN_V2_LESSONS),
  'cloud-multiregion': () => import('./shards/cloud-multiregion').then((m) => m.CLOUD_MULTIREGION_V2_LESSONS),
  'containers-k8s': () => import('./shards/containers-k8s').then((m) => m.CONTAINERS_K8S_V2_LESSONS),
  'iac-deployments': () => import('./shards/iac-deployments').then((m) => m.IAC_DEPLOYMENTS_V2_LESSONS),
  'sre-performance': () => import('./shards/sre-performance').then((m) => m.SRE_PERFORMANCE_V2_LESSONS),
  'app-security': () => import('./shards/app-security').then((m) => m.APP_SECURITY_V2_LESSONS),
  'infra-security': () => import('./shards/infra-security').then((m) => m.INFRA_SECURITY_V2_LESSONS),
  'messaging-kafka': () => import('./shards/messaging-kafka').then((m) => m.MESSAGING_KAFKA_V2_LESSONS),
  'data-engineering': () => import('./shards/data-engineering').then((m) => m.DATA_ENGINEERING_V2_LESSONS),
  'search-geo': () => import('./shards/search-geo').then((m) => m.SEARCH_GEO_V2_LESSONS),
  'ai-ml-foundations': () => import('./shards/ai-ml-foundations').then((m) => m.AI_ML_FOUNDATIONS_V2_LESSONS),
  'ai-production': () => import('./shards/ai-production').then((m) => m.AI_PRODUCTION_V2_LESSONS),
  'architecture-ddd': () => import('./shards/architecture-ddd').then((m) => m.ARCHITECTURE_DDD_V2_LESSONS),
  'eng-leadership': () => import('./shards/eng-leadership').then((m) => m.ENG_LEADERSHIP_V2_LESSONS),
};

export const STRUCTURED_LESSON_IDS: string[] = STRUCTURED_COURSES.flatMap((c) => c.lessonIds);

export function isStructuredLessonId(id: string | null | undefined): boolean {
  return Boolean(id && /^LES-\d{3}$/.test(id));
}

export function isPublishedStructuredLessonId(id: string | null | undefined): boolean {
  return Boolean(id && STRUCTURED_LESSON_IDS.includes(id));
}

function getShardKeyForLesson(id: string): string | undefined {
  if (id === 'LES-007') return 'foundations';
  return STRUCTURED_COURSES.find((c) => c.lessonIds.includes(id))?.shardKey;
}

const cache = new Map<string, LessonV2[]>();

export async function loadStructuredShard(shardKey: string): Promise<LessonV2[]> {
  if (cache.has(shardKey)) return cache.get(shardKey)!;
  const loader = SHARD_LOADERS[shardKey];
  if (!loader) return [];
  const items = await loader();
  cache.set(shardKey, items);
  return items;
}

export async function loadStructuredLessonById(id: string): Promise<LessonV2 | undefined> {
  const shardKey = getShardKeyForLesson(id);
  if (!shardKey) return undefined;
  const list = await loadStructuredShard(shardKey);
  return list.find((l) => l.id === id);
}

export async function loadAllStructuredMeta(): Promise<LessonV2Meta[]> {
  const metas: LessonV2Meta[] = [];
  for (const shardKey of Object.keys(SHARD_LOADERS)) {
    const items = await loadStructuredShard(shardKey);
    for (const l of items) {
      metas.push({
        id: l.id,
        domainId: l.domainId,
        courseId: l.courseId,
        moduleId: l.moduleId,
        title: l.title,
        summary: l.summary,
        lessonType: l.lessonType,
        difficulty: l.difficulty,
        estimatedMinutes: l.estimatedMinutes,
        status: l.status,
        shardKey,
        prerequisites: l.prerequisites,
        hasCode: l.codeExamples.length > 0,
        codeVerifiedCount: l.codeExamples.filter((c) => c.executionVerified).length,
        diagramCount: l.diagrams.length,
        exerciseCount: l.exercises.length,
        quizCount: l.quiz.length,
      });
    }
  }
  return metas.sort((a, b) => a.id.localeCompare(b.id));
}
