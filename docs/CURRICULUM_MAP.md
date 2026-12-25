# Curriculum Coverage Map — Design for Scale

This map tracks every domain, incorporated Section 18 topic area, interactive lab mapping, and which lessons ship with **full 13-part authored content** vs **roadmap syllabus slots** ready for your custom pasted curriculum.

> **Custom roadmap input note:** Section 19 left the `[PASTE COMPLETE CURRICULUM HERE]` placeholder empty. Paste your custom roadmap anytime and it will be reconciled 1:1 into `src/data/curriculum/` without discarding or renaming topics.

## Domains (10 Core Areas)

| # | Domain | Level Range | Key Modules & Section 18 Topics Covered | Full 13-Part Lessons | Linked Lab / Case Study |
| --- | --- | --- | --- | --- | --- |
| 1 | Foundations & Quantitative Engineering | Beginner → Intermediate | CPU/memory/storage hierarchy, binary & data representation, Discrete Math, Graph Theory, Queueing Theory, Little's Law, Probability, Performance Modeling | *How CPUs, Memory & Storage Actually Work*, *Back-of-the-Envelope Estimation & Little's Law* | Capacity Estimator |
| 2 | Operating Systems & Language Internals | Beginner → Advanced | Process/thread scheduling, virtual memory, paging, mutexes/deadlocks, ASTs, compilers/JIT, GC algorithms, NVMe/IOPS/page cache | *Processes, Threads & Virtual Memory* | — |
| 3 | Networking & Internet Internals | Beginner → Advanced | OSI/TCP-IP, DNS, HTTP/1.1–3 & QUIC, TLS 1.3, BGP/OSPF, Anycast, congestion control, MTU, mTLS, eBPF networking | *Life of a Web Request (DNS, TCP, TLS, HTTP)* | Request Lifecycle Lab |
| 4 | Backend Engineering & APIs | Beginner → Advanced | REST/gRPC/GraphQL, idempotency, rate limiting, auth/OAuth/JWT, concurrency, backpressure, error budgets | *API Design, Idempotency & Rate Limiting* | Load Balancing Lab, Rate Limiter Case Study |
| 5 | Databases & Storage Internals | Beginner → Advanced | Relational modeling, B-Tree / B+Tree indexes, LSM trees, SSTables, Bloom filters, MVCC, ACID & isolation anomalies, WAL recovery, sharding, NewSQL | *B-Tree & LSM Indexes Under the Hood*, *ACID Transactions & Isolation Levels* | B-Tree & ACID Lab |
| 6 | Caching & High-Throughput Systems | Intermediate → Advanced | Cache-aside, write-through/back, LRU/LFU, TTL, invalidation, stampede/thundering herd, Redis clustering, CDN edge caching | *Caching Strategies, Eviction & Stampedes* | Caching & Eviction Lab |
| 7 | Distributed Systems | Intermediate → Advanced | Replication, quorums, CAP/PACELC, Raft/leader election, failure detectors, gossip, split-brain & fencing tokens, CRDTs, clocks, delivery guarantees | *Replication, Quorums & the CAP Theorem*, *Consensus, Leader Election & Split-Brain* | Quorum & CAP Lab, Message Queue Lab |
| 8 | Cloud, Kubernetes & Platform Engineering | Intermediate → Advanced | Containers, K8s pods/deployments/operators, service mesh, GitOps, FinOps, multi-account landing zones, policy-as-code, eBPF, Wasm, supply chain security | *Load Balancing & Horizontal Scaling* | Load Balancing Lab |
| 9 | AI Systems & Real-Time Engineering | Intermediate → Advanced | Transformer & attention optimization, FlashAttention, KV cache, speculative decoding, GPU memory, quantization, routing, MoE, distributed inference, RTOS/edge/IoT | *Serving LLMs at Scale: KV Cache & Routing* | AI Inference Platform Case Study |
| 10 | Security, Privacy & Engineering Leadership | Intermediate → Advanced | Threat modeling, KMS/HSM, encryption at rest/in transit, GDPR, SOC 2, ISO 27001, Technical RFCs, ADRs, migration planning, build vs buy | *Writing Effective RFCs & Architecture Decision Records* | Trade-offs & ADR Studio |

## Honesty Guarantee

Every lesson marked **Published** in `src/data/curriculum/lessons.ts` contains complete, technically accurate 13-part instruction, real failure modes, trade-offs, interview questions, verified external references, and interactive knowledge-check quizzes. Syllabus topics outside the initial authored set are explicitly surfaced as **Planned** rather than pretending to be complete articles.
