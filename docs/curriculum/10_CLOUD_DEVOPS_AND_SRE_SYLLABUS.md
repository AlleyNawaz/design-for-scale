# 10. Cloud, DevOps and SRE Syllabus

Project: Design for Scale
Phase: Step 03 (Complete University-Level Curriculum Architecture)
Canonical Source: `docs/curriculum/curriculum-data.json`

Covers transferable cloud fundamentals (AWS/Azure/GCP), multi-AZ DR, Docker, Kubernetes, Terraform IaC, GitOps, safe rollouts, internal developer platforms, SLIs/SLOs/error budgets, observability, incidents, and chaos engineering.

**Scope:** DOM-15, DOM-16, DOM-17 | **Courses:** 4 | **Lessons:** 12 | **Estimated Time:** 66 hours

---
## CRS-25: Cloud Architecture Fundamentals (AWS, Azure and GCP)

- **Domain:** DOM-15 (Cloud Computing)
- **Difficulty:** Intermediate
- **Estimated Time:** 16 hours
- **Target Audience:** Developers and backend engineers deploying onto cloud platforms.
- **Prerequisites:** CRS-09, CRS-17
- **Expected Prior Knowledge:** Linux basics, CIDR subnetting, DNS, TLS, and containers.
- **Skills Gained:** Cloud networking, IAM least privilege, Multi-AZ design, FinOps basics
- **Related Courses:** CRS-26, CRS-30
- **Next Recommended Course:** CRS-26

Teach transferable cloud architecture concepts first (regions, AZs, VPCs, compute, storage, IAM, serverless, FinOps, DR) with AWS/Azure/GCP mappings.

### Measurable Learning Outcomes

1. Design resilient multi-AZ VPC architectures separating public edge and private data subnets.
2. Compare VMs, containers, and serverless compute across cold start, ops burden, and cost.
3. Design multi-region disaster recovery meeting concrete RPO and RTO targets.

**Final Project / Capstone:** Architect a multi-AZ web service with private DB, object storage, IAM roles, autoscaling, and monthly cost estimate.

### MOD-25-01: Core Cloud Primitives

#### LES-102: Cloud Service Models (IaaS, PaaS, SaaS), Regions, AZs and Compute

- **Type:** `architecture` | **Difficulty:** Beginner | **Est. Time:** 50 min | **Prereqs:** LES-043, LES-068
- **Learning Objectives:** Map AWS/Azure/GCP equivalents for VMs, managed K8s, serverless, object, and managed SQL. Explain fault domains (AZs) vs geographic failure domains (Regions).
- **Concepts Covered:** IaaS/PaaS/SaaS, Regions & AZs, VMs vs Serverless, Cold starts, Shared responsibility
- **Practical Relevance:** Prevents vendor lock-in jargon confusion and single-AZ outages.
- **Code / Demo:** Cross-cloud service equivalence table (AWS / Azure / GCP)
- **Diagram:** Inline SVG: Region containing 3 isolated Availability Zones
- **Lab / Activity:** Select IaaS vs PaaS vs Serverless for 4 workloads
- **Knowledge Check & Assessment:** 3 AZ-outage blast radius prompts
- **Interview Mapping:** cloud-devops: multi-AZ vs multi-region
- **Glossary Terms:** Availability Zone, IaaS, PaaS, Serverless
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-103: Cloud Networking (VPC, Subnets, IAM), Storage and Managed Databases

- **Type:** `architecture` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-102
- **Learning Objectives:** Isolate databases inside private subnets with strict security groups and IAM roles (no static keys). Choose object, block, and file storage tiers based on access and durability needs.
- **Concepts Covered:** VPC, NAT gateway egress, IAM roles/policies, S3/Blob/GCS, Managed RDS
- **Practical Relevance:** Eliminates publicly exposed databases and leaked long-lived API keys.
- **Code / Demo:** Least-privilege IAM JSON policy example
- **Diagram:** Inline SVG: Public ALB subnet -> Private App -> Private DB
- **Lab / Activity:** Spot 4 over-permissive policies in a sample cloud spec
- **Knowledge Check & Assessment:** 3 egress-cost traps
- **Interview Mapping:** cloud-devops: VPC subnet isolation; IAM roles vs keys
- **Glossary Terms:** VPC, IAM Role, Block Storage
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-104: Auto Scaling, Cost Management (FinOps) and Multi-Region DR Strategies

- **Type:** `architecture` | **Difficulty:** Advanced | **Est. Time:** 55 min | **Prereqs:** LES-103
- **Learning Objectives:** Match Backup-and-Restore, Pilot Light, Warm Standby, and Active-Active to RTO/RPO budgets. Identify top cloud cost leaks (idle instances, NAT egress, cross-AZ traffic, over-provisioned logs).
- **Concepts Covered:** Horizontal autoscaling, FinOps, Cross-AZ transfer cost, RPO vs RTO, Active-Active
- **Practical Relevance:** Balances high availability against realistic engineering budgets.
- **Code / Demo:** RPO/RTO vs cost comparison table across 4 DR tiers
- **Diagram:** Inline SVG: Warm Standby vs Active-Active failover flow
- **Lab / Activity:** Pick DR tier for 3 services given downtime cost/hour
- **Knowledge Check & Assessment:** 3 cloud billing anomaly diagnoses
- **Interview Mapping:** cloud-devops: RPO vs RTO; FinOps levers
- **Glossary Terms:** FinOps, Warm Standby, Active-Active
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-26: Containers, Docker and Kubernetes Orchestration

- **Domain:** DOM-16 (DevOps and Platform Engineering)
- **Difficulty:** Intermediate
- **Estimated Time:** 20 hours
- **Target Audience:** Backend, DevOps, platform, and SRE learners.
- **Prerequisites:** CRS-09, CRS-25
- **Expected Prior Knowledge:** Linux namespaces/cgroups, processes, SIGTERM, and VPC networking.
- **Skills Gained:** Container packaging, Kubernetes architecture, Cluster debugging
- **Related Courses:** CRS-27, CRS-28
- **Next Recommended Course:** CRS-27

Understand container images, multi-stage builds, Docker networking, Kubernetes control plane, pods, deployments, services, ingress, secrets, and Helm.

### Measurable Learning Outcomes

1. Write minimal, secure multi-stage container images running as non-root users.
2. Trace how the Kubernetes control plane reconciles desired state through Pods, Deployments, and Services.
3. Debug CrashLoopBackOff, OOMKilled, readiness probe failures, and DNS service issues.

**Final Project / Capstone:** Author annotated manifests (Deployment, Service, Ingress, ConfigMap, Secret, HPA, probes) for a stateless web API.

### MOD-26-01: Docker and Kubernetes Fundamentals

#### LES-105: Docker Images, Layers, Multi-Stage Builds and Container Networking

- **Type:** `lab` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-043
- **Learning Objectives:** Optimize Dockerfile layer caching and cut image size/attack surface via multi-stage distroless builds. Explain bridge, host, and overlay container networking basics.
- **Concepts Covered:** Image layers, Multi-stage builds, Non-root USER, Docker bridge, Volumes
- **Practical Relevance:** Faster CI builds, lower pull latency, and far fewer container CVEs.
- **Code / Demo:** Unoptimized vs multi-stage non-root Dockerfile
- **Diagram:** Inline SVG: Read-only image layers + writable container layer
- **Lab / Activity:** Shrink a bloated Dockerfile spec and remove secrets baked in layers
- **Knowledge Check & Assessment:** 3 layer-cache busting questions
- **Interview Mapping:** cloud-devops: multi-stage Docker builds
- **Glossary Terms:** Container Image, Multi-Stage Build, Layer Cache
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-106: Kubernetes Control Plane, Worker Nodes, Pods and Scheduling

- **Type:** `architecture` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-092, LES-105
- **Learning Objectives:** Explain roles of kube-apiserver, etcd, scheduler, controller-manager, kubelet, and kube-proxy. Use CPU/memory requests vs limits cleanly to avoid throttling and unexpected OOMKills.
- **Concepts Covered:** Reconciliation loop, Pod lifecycle, Requests vs limits, Taints/tolerations, etcd
- **Practical Relevance:** Demystifies Kubernetes as a distributed declarative state reconciler.
- **Code / Demo:** Annotated Pod/Deployment resource request & probe YAML
- **Diagram:** Inline SVG: Control plane + 2 worker nodes hosting Pods
- **Lab / Activity:** Diagnose 3 scheduling failure events (Pending, OOMKilled)
- **Knowledge Check & Assessment:** 4 requests vs limits scenarios
- **Interview Mapping:** cloud-devops: K8s architecture; requests vs limits
- **Glossary Terms:** Pod, kubelet, Reconciliation Loop, etcd
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-107: Deployments, Services, Ingress, ConfigMaps, Secrets, Probes and Helm

- **Type:** `architecture` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-106
- **Learning Objectives:** Differentiate ClusterIP, NodePort, LoadBalancer, and Ingress L7 routing. Prevent restart storms by separating liveness, readiness, and startup probes properly.
- **Concepts Covered:** ReplicaSet, Service DNS, Ingress, ConfigMap/Secret, Liveness vs readiness, Helm templates
- **Practical Relevance:** Most Kubernetes outages stem from misconfigured readiness/liveness probes.
- **Code / Demo:** Deployment + Service + Ingress YAML walkthrough
- **Diagram:** Inline SVG: Ingress -> Service -> EndpointSlice -> ready Pods
- **Lab / Activity:** Fix a cascading DB outage caused by bad liveness probe
- **Knowledge Check & Assessment:** 3 Service routing questions
- **Interview Mapping:** cloud-devops: liveness vs readiness probe
- **Glossary Terms:** Ingress, Readiness Probe, Helm
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-27: Infrastructure as Code, GitOps, Deployments and Platform Engineering

- **Domain:** DOM-16 (DevOps and Platform Engineering)
- **Difficulty:** Advanced
- **Estimated Time:** 14 hours
- **Target Audience:** DevOps, SRE, and Platform engineers.
- **Prerequisites:** CRS-12, CRS-26
- **Expected Prior Knowledge:** Git workflows, CI gates, Docker, and Kubernetes objects.
- **Skills Gained:** IaC state hygiene, Safe rollout design, GitOps, IDP thinking
- **Related Courses:** CRS-28, CRS-30
- **Next Recommended Course:** CRS-28

Cover Terraform state/modules, GitOps reconciliation, rolling/blue-green/canary rollouts, feature flags, and internal developer platforms.

### Measurable Learning Outcomes

1. Manage Terraform state safely with remote locking, drift detection, and modular reuse.
2. Compare rolling, blue-green, canary, and feature-flag rollouts including DB migration safety.
3. Define internal developer platform (IDP) golden paths without building brittle wrapper silos.

**Final Project / Capstone:** Plan a zero-downtime canary rollout + expand-and-contract DB schema migration for a live API.

### MOD-27-01: Automation, Delivery and Platforms

#### LES-108: Infrastructure as Code (Terraform), State Locking and GitOps

- **Type:** `architecture` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-054, LES-106
- **Learning Objectives:** Explain plan/apply drift, remote state locking, and why manual console edits break IaC. Compare push-based CI deploy vs pull-based GitOps controllers (ArgoCD/Flux).
- **Concepts Covered:** Declarative IaC, State file secrets risk, Drift, Modules, GitOps pull loop
- **Practical Relevance:** Eliminates snowflake servers and enables reproducible disaster recovery.
- **Code / Demo:** Small Terraform module + backend lock snippet
- **Diagram:** Inline SVG: Git PR -> Plan -> Remote State -> Cloud Infra
- **Lab / Activity:** Design state isolation across dev/staging/prod
- **Knowledge Check & Assessment:** 3 state corruption risks
- **Interview Mapping:** cloud-devops: Terraform state locking; GitOps
- **Glossary Terms:** IaC, State Drift, GitOps
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-109: Rolling, Blue-Green, Canary Deployments and Platform Engineering

- **Type:** `architecture` | **Difficulty:** Advanced | **Est. Time:** 55 min | **Prereqs:** LES-107, LES-108
- **Learning Objectives:** Match deployment strategy and rollback speed to blast radius and database schema compatibility. Design expand-and-contract migrations so old and new code versions run safely together.
- **Concepts Covered:** Rolling/Blue-Green/Canary, Feature flags, Expand-contract migration, Golden paths, IDP
- **Practical Relevance:** Most production incidents occur immediately after deploys or schema changes.
- **Code / Demo:** 4-phase expand-and-contract column rename SQL sequence
- **Diagram:** Inline SVG: Canary traffic ramp (1% -> 10% -> 50% -> 100%)
- **Lab / Activity:** Plan zero-downtime column rename rollback procedure
- **Knowledge Check & Assessment:** 3 deployment strategy trade-off prompts
- **Interview Mapping:** cloud-devops: canary vs blue-green; zero-downtime migration
- **Glossary Terms:** Canary Deployment, Blue-Green, Golden Path
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-28: Observability, SLOs, Incidents and Resilience Engineering

- **Domain:** DOM-17 (Site Reliability Engineering)
- **Difficulty:** Advanced
- **Estimated Time:** 16 hours
- **Target Audience:** SREs, backend engineers, and tech leads running production systems.
- **Prerequisites:** CRS-05, CRS-21, CRS-26
- **Expected Prior Knowledge:** Percentiles, distributed failures, circuit breakers, and Kubernetes.
- **Skills Gained:** SLO engineering, Distributed tracing, Incident response, Chaos planning
- **Related Courses:** CRS-39
- **Next Recommended Course:** CRS-29

Teach SLIs, SLOs, SLAs, error budgets, metrics/logs/traces (OpenTelemetry), alert design, incident command, blameless postmortems, DR drills, and chaos engineering.

### Measurable Learning Outcomes

1. Define meaningful user-centric SLIs, SLO targets, and burn-rate error-budget alerts.
2. Instrument requests with structured logs, RED/USE metrics, and distributed trace spans.
3. Lead an incident triage and author a blameless postmortem producing concrete action items.

**Final Project / Capstone:** Write an SLO specification, alert burn-rate policy, and blameless postmortem for a simulated checkout outage.

### MOD-28-01: Reliability Targets and Observability

#### LES-110: SLIs, SLOs, SLAs, Error Budgets and Availability Calculations

- **Type:** `conceptual` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-024
- **Learning Objectives:** Compute composite availability across serial vs parallel dependencies. Use error budgets to arbitrate release velocity vs reliability engineering work.
- **Concepts Covered:** SLI/SLO/SLA, Three vs four nines math, Error budget burn rate, Composite availability
- **Practical Relevance:** Replaces unrealistic 100% uptime goals with shared engineering accountability.
- **Code / Demo:** Monthly downtime budget calculator (99.9% = 43.8m, 99.99% = 4.38m)
- **Diagram:** Inline SVG: Burn-rate threshold graph over 30-day window
- **Lab / Activity:** Design 3 SLIs and SLOs for a payment checkout API
- **Knowledge Check & Assessment:** 3 serial-dependency availability calculations
- **Interview Mapping:** sre: SLI vs SLO vs SLA; error budget policy
- **Glossary Terms:** SLI, SLO, Error Budget
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-111: Metrics, Structured Logs, Distributed Tracing and Smart Alerting

- **Type:** `architecture` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-110, LES-079
- **Learning Objectives:** Differentiate RED metrics (services) from USE metrics (infrastructure) and avoid high-cardinality label explosions. Trace a slow request across microservices using traceparent/span IDs (OpenTelemetry).
- **Concepts Covered:** Logs/metrics/traces, Cardinality cost, OpenTelemetry, Sampling, Symptom-based paging
- **Practical Relevance:** Stops alert fatigue and slashes MTTR during cascading outages.
- **Code / Demo:** Structured JSON log entry with traceId/spanId/route
- **Diagram:** Inline SVG: Waterfall trace span timeline across 4 services
- **Lab / Activity:** Debug a tail-latency spike from a sample trace waterfall
- **Knowledge Check & Assessment:** 3 noisy-alert fixes
- **Interview Mapping:** sre: OpenTelemetry tracing; metric cardinality
- **Glossary Terms:** Distributed Tracing, Cardinality, RED Method
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-28-02: Incidents, Postmortems and Chaos Engineering

#### LES-112: Incident Management, Root Cause Analysis and Blameless Postmortems

- **Type:** `conceptual` | **Difficulty:** Intermediate | **Est. Time:** 50 min | **Prereqs:** LES-111
- **Learning Objectives:** Coordinate Incident Commander, Comms, and Operations roles during a SEV-1 outage. Write blameless postmortems focused on systemic guardrails instead of human blame.
- **Concepts Covered:** Severity tiers, Mitigate before root-causing, Timeline reconstruction, Action owners
- **Practical Relevance:** Turns costly outages into lasting reliability improvements.
- **Code / Demo:** Clean blameless postmortem template
- **Diagram:** Inline SVG: Detect -> Triage -> Mitigate -> Postmortem -> Guardrail loop
- **Lab / Activity:** Write a postmortem draft from a 6-event outage timeline
- **Knowledge Check & Assessment:** 3 blameful vs blameless rewrite exercises
- **Interview Mapping:** sre: incident command flow; behavioral-leadership: outage handling
- **Glossary Terms:** MTTR, Postmortem, Incident Commander
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-113: Disaster Recovery Drills and Chaos Engineering Experiments

- **Type:** `architecture` | **Difficulty:** Advanced | **Est. Time:** 50 min | **Prereqs:** LES-104, LES-112
- **Learning Objectives:** Design bounded-blast-radius steady-state hypotheses before injecting failures. Explain why untested backups are assumed broken until restored in game days.
- **Concepts Covered:** Steady-state hypothesis, Blast radius guard, Abort conditions, GameDays
- **Practical Relevance:** Catches broken failover configs during business hours instead of 3 AM.
- **Code / Demo:** Hypothesis-driven chaos experiment card template
- **Diagram:** Inline SVG: Define steady state -> inject fault -> measure -> rollback
- **Lab / Activity:** Design a safe replica-failover game day plan
- **Knowledge Check & Assessment:** 3 unsafe chaos experiment critiques
- **Interview Mapping:** sre: chaos engineering safety rules
- **Glossary Terms:** Chaos Engineering, GameDay, Steady State
- **Existing Repo Asset:** Planned (syllabus blueprint ready)
