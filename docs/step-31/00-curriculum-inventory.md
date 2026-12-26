# 00 Curriculum Inventory

- Date: 2026-12-26
- Branch: `main`
- Source of truth: live shards in `src/data/lessons-v2/shards/`, `docs/curriculum/curriculum-data.json`, `src/data/lessons-v2/index.ts`, and `npm run validate:lessons`
- Inspection method: automated inventory over every written lesson, plus sampled reading of high-risk topics. This is not a claim that every lesson was read end to end.

## Headline counts

| Measure | Count |
| --- | --- |
| Approved Step 03 lessons | 160 |
| Written structured lessons | 135 |
| Published structured lessons | 135 |
| Unpublished / not started | 25 (`LES-133` through `LES-157`) |
| Published courses in the app | 37 |
| Unpublished courses | 2 (`CRS-37`, `CRS-38`) |
| Legacy deep lessons | 13 |
| Diagrams | 149 |
| Code examples | 135 |
| Code examples marked `executionVerified: true` | 128 |
| Code examples marked `executionVerified: false` | 7 |
| Exercises | 135 |
| Lesson quiz items | 272 |
| References | 270 |
| Question-bank items | 231 |
| Duplicate published titles | 0 |
| Broken prerequisite lesson IDs | 0 |
| Published lessons with only 2 mechanics paragraphs | 59 |

Difficulty among published lessons: Beginner 21, Intermediate 80, Advanced 30, Expert 4.

`validate:lessons` currently reports 135 published lessons and 0 blocking errors. Publication status was not changed to improve these counts.

## Subjects and courses

The approved curriculum is organized as 24 domains and 39 courses. The published app exposes 37 courses. Case-study courses `CRS-37` and `CRS-38` exist in the Step 03 blueprint and remain unpublished.

| Course | Title | Published lessons |
| --- | --- | --- |
| CRS-01 | Computing Fundamentals, Data Representation and Command Line | 6 |
| CRS-02 | CPU Architecture, Memory Hierarchy and Parallel Hardware | 6 |
| CRS-03 | Core Programming Concepts and Problem Solving | 6 |
| CRS-04 | Discrete Mathematics, Logic and Graph Theory | 4 |
| CRS-05 | Probability, Statistics and Performance Mathematics | 2 |
| CRS-06 | Complexity Analysis, Linear Structures and Hash Tables | 5 |
| CRS-07 | Trees, Heaps, Graphs, Dynamic Programming and Strings | 5 |
| CRS-08 | Processes, Threads, Scheduling and Concurrency | 5 |
| CRS-09 | Virtual Memory, File Systems, Linux Internals and Containers | 4 |
| CRS-10 | Programming Paradigms, OOP, SOLID and Clean Code | 4 |
| CRS-11 | Software Design Patterns and Anti-Patterns | 3 |
| CRS-12 | Software Engineering, Git, Testing and Delivery Practices | 4 |
| CRS-13 | Relational Modeling and SQL Mastery | 4 |
| CRS-14 | Database Internals, Indexing, Transactions and Scaling | 6 |
| CRS-15 | Non-Relational, Specialized and Modern Storage Systems | 2 |
| CRS-16 | Network Protocols, Addressing and Transport Internals | 5 |
| CRS-17 | Application Protocols, Load Balancing, CDNs and Troubleshooting | 4 |
| CRS-18 | Browser Architecture, HTTP Lifecycle and Web Security | 3 |
| CRS-19 | Backend Services, Authentication and Reliable Request Handling | 5 |
| CRS-20 | API Engineering: REST, GraphQL, gRPC, Rate Limiting and Webhooks | 3 |
| CRS-21 | Distributed Systems Fundamentals, Replication and Consistency | 4 |
| CRS-22 | Consensus, Distributed Transactions, Clocks and Fault Tolerance | 5 |
| CRS-23 | High-Level System Design Methodology | 3 |
| CRS-24 | Low-Level Object and Component Design (LLD) | 3 |
| CRS-25 | Cloud Architecture Fundamentals | 3 |
| CRS-26 | Containers, Docker and Kubernetes Orchestration | 3 |
| CRS-27 | Infrastructure as Code, GitOps, Deployments and Platform Engineering | 2 |
| CRS-28 | Observability, SLOs, Incidents and Resilience Engineering | 4 |
| CRS-29 | Cryptography, Auth Security and OWASP Application Defense | 3 |
| CRS-30 | Infrastructure, Container, Cloud and Supply Chain Security | 2 |
| CRS-31 | Message Queues, Event Streaming, Kafka and Event-Driven Design | 3 |
| CRS-32 | Data Engineering Pipelines, Warehouses and Lakehouses | 2 |
| CRS-33 | Search Engines, Inverted Indexes and Geospatial Systems | 2 |
| CRS-34 | AI, Machine Learning and LLM Foundations for Engineers | 2 |
| CRS-35 | GPU Infrastructure, Inference Serving, RAG, Agents and AI Security | 3 |
| CRS-36 | Architectural Styles, DDD and Enterprise System Evolution | 2 |
| CRS-37 | Core Web, Storage, Social and Messaging Case Studies | 0 of 12 |
| CRS-38 | Commerce, Collaborative, Distributed Data, AI and Platform Case Studies | 0 of 13 |
| CRS-39 | Technical Communication, Design Docs and Staff/Principal Leadership | 3 |

Every published course currently has at least one diagram, one code example, one exercise, two quiz items, and two references per lesson. That is a structural floor, not a quality ceiling.

## Classification

### 1. Complete and high-quality lessons

These sampled lessons already teach a real mechanism, name trade-offs, and include a worked example, diagram, exercise, and quiz:

- `LES-060` B-Tree and B+Tree indexes
- `LES-061` LSM trees, SSTables, WAL
- `LES-062` ACID, MVCC, isolation anomalies
- `LES-063` pooling, replicas, partitioning, sharding, PITR
- `LES-082` sessions, JWTs, authorization
- `LES-120` at-most-once, at-least-once, effectively-once
- `LES-038` deadlocks and lock ordering

They still vary in beginner friendliness. Completeness here means the published lesson is studyable, not that it is finished forever.

### 2. Published but incomplete lessons

No published lesson is missing a required schema section. Incompleteness is educational:

- 59 published lessons have only two `coreExplanation.mechanics` paragraphs. Schema only requires two.
- 20 published lessons have fewer than three learning objectives.
- Several high-traffic topics explain the production trick without first teaching the beginner mechanism. Caching (`LES-080`) jumps to stampede control. Idempotency (`LES-086`) is mostly webhook signing.

### 3. Lessons with weak explanations

The two-mechanics set is the main weakness. Representative IDs:

`LES-067`, `LES-070`, `LES-071`, `LES-073`, `LES-074`, `LES-075`, `LES-076`, `LES-077`, `LES-078`, `LES-079`, `LES-080`, `LES-081`, `LES-083`, `LES-084`, `LES-085`, `LES-086`, `LES-087`, `LES-088`, `LES-089`, `LES-090`, `LES-091` through `LES-095`, `LES-096`, `LES-098`, `LES-100`, `LES-101`, `LES-102` through `LES-118`, `LES-119`, `LES-121`, `LES-122`, `LES-123`, `LES-126`, `LES-129`, `LES-130`, `LES-160`.

Average mechanics count across published lessons is 3. Average intuition length is 235 characters. That is short for advanced topics.

### 4. Lessons with incorrect or oversimplified technical information

Sampled issues found before editing:

- `LES-088` states that synchronous replication waits for ALL followers. Real deployments wait for a configured set of synchronous standbys. Async replicas are a separate class.
- `LES-071` titles a UDP example as verified while `executionVerified` is `false`.
- `LES-089` is mostly accurate on CAP and PACELC. It still needs a clearer distinction between simplified teaching models and tunable production configs.
- `LES-062` is strong, but its related list points at unpublished `LES-146`.
- Curriculum explorer copy claims all 135 lessons have verified code outputs. Seven examples are unverified.

No sampled lesson claimed that CAP means "pick two of three" as the correct model. `LES-089` already rejects that slogan.

### 5. Lessons with missing examples

Every published lesson has at least one code example. Seven examples are not execution-verified:

| Lesson | Example | Language | Honest status |
| --- | --- | --- | --- |
| LES-105 | Minimal multi-stage non-root Dockerfile | dockerfile | unverified |
| LES-106 | Deployment resource requests and limits | yaml | unverified |
| LES-107 | Probe separation YAML | yaml | unverified |
| LES-072 | curl timing of DNS, TCP, TLS, TTFB | bash | unverified, needs network |
| LES-069 | Read-only DNS lookup commands | bash | unverified, needs network |
| LES-071 | Loopback UDP datagram send/receive | javascript | unverified at inventory time |
| LES-052 | Git commit count and branch inspection | bash | unverified |

`LES-071` was executed later in this milestone. The other six remain unverified because this environment did not run Docker, live DNS, or the exact lesson shell snippets as claimed.

### 6. Lessons with missing diagrams

Every published lesson has at least one structured diagram. Diagram count is 149 across 135 lessons, so most lessons have exactly one visual. Coverage is present. Depth is uneven: many diagrams are comparison tables rather than process drawings.

### 7. Lessons with missing exercises

Every published lesson has one exercise. Exercise count is 135. That is one practice task per lesson, which is thin for long advanced topics.

### 8. Duplicate or overlapping lessons

No duplicate published titles. Overlap exists by design and needs clear sequencing:

- Caching appears in `LES-075`, `LES-080`, and `LES-098`.
- Replication appears in `LES-063` and `LES-088`.
- Load balancing appears in `LES-074` and `LES-098`.
- Rate limiting appears in `LES-084`/`LES-086` and LLD `LES-101`.
- Idempotency appears in `LES-086`, `LES-087`, and `LES-120`.

These should stay canonical and linked, not copied into new lessons.

### 9. Missing prerequisites

Lesson-level prerequisite IDs all resolve to approved lessons. `LES-019` has an empty lesson prerequisite list. Course `CRS-04` still depends on `CRS-01`. That is acceptable if the reader still explains the required ideas.

Related, next, previous, and further-learning links that point at unpublished lessons were present at inventory time:

- Related: `LES-132` to `LES-145`/`LES-151`, `LES-062` to `LES-146`, `LES-101` to `LES-146`/`LES-151`, `LES-073` to `LES-141`, `LES-075` to `LES-157`, `LES-069` to `LES-157`
- Next/prev: `LES-132` next `LES-133`, `LES-158` prev `LES-157`
- Further learning: `LES-160`, `LES-075`, `LES-113` to unpublished case studies

The reader hides Open buttons when the published meta is missing, so many of these are silent dead ends rather than crashes.

### 10. Missing foundational topics

Foundational CS, programming, math, OS, networking, SQL, and software engineering courses are published. Remaining foundation gaps:

- Performance vocabulary is scattered across `LES-005`, `LES-024`, and `LES-097` rather than gathered in one beginner path.
- Search currently indexes 13 legacy deep lessons and many satellite glossaries, but not the 135 structured lessons by title.
- There is no central curriculum glossary linked to published lesson IDs. Domain glossaries exist and often point at legacy lesson slugs.

### 11. Missing advanced topics

The largest advanced gap is the unpublished case-study sequence `LES-133` through `LES-157`. Deep interactive guides exist for some of those products in `src/data/case-studies-deep.ts`, but those guides are not the canonical 16-section lessons.

Other advanced thin spots:

- Distributed consensus, clocks, and sagas (`LES-091` to `LES-095`) have only two mechanics paragraphs.
- Security lessons `LES-114` to `LES-118` are structurally complete and mechanically short.
- Cloud, containers, and IaC lessons are short relative to operational risk.

### 12. Lessons that need restructuring

- `LES-086` should teach idempotency keys first, then rate limits and webhook signatures.
- `LES-080` should teach cache hits, misses, TTL, eviction, invalidation, and consistency before stampede tactics.
- `LES-132` and `LES-158` currently treat unpublished case studies as the next or previous lesson.
- Learning paths cover seven tracks and omit software-engineering fundamentals as a named path, cloud, performance, security, and leadership.

## Navigation, search, progress, assessment

- Curriculum explorer lists published `STRUCTURED_COURSES` only. `CRS-37` and `CRS-38` are not offered as open courses.
- Direct open of an unpublished `LES-NNN` ID still reaches the structured reader, which shows an unpublished placeholder because no shard exists.
- Progress denominator uses published structured lessons only.
- Step 29 structured paths use published courses only.
- Step 30 practice and assessment load published lesson quizzes.
- Global search does not currently index structured lesson titles. A query such as the exact title of `LES-080` may miss the canonical lesson.
- Glossary search can open legacy slugs. Some glossary `lessonRef` values are not published structured IDs.

## Existing validation

`scripts/validate-lessons.mjs` checks approved IDs, duplicates, metadata, required sections, prerequisite ID existence, code metadata, diagrams, quizzes, exercises, and references. It does not currently fail a published lesson for pointing at an unpublished related/next/prev ID, or for a title that claims verification while `executionVerified` is false.

## Inventory conclusion

The published curriculum is broad and structurally complete. It is not yet a carefully finished knowledge system. The honest next work is to deepen high-risk explanations, repair unpublished public links, add published-only learning paths, index structured lessons in search, add a central glossary, and leave `LES-133` through `LES-157` unpublished until they can be written as full lessons.
