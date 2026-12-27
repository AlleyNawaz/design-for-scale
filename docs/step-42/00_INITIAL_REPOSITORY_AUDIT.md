# 00 Initial Repository Audit

- Date: 2026-12-27
- Branch: `main`
- HEAD: `cf5234b0697926073bcf152e02f04e0fa09e99ddb719c31db3b816743bbfdebb`
- Working tree: Step 38, Step 39, Step 40, and Step 41 changes are still uncommitted and must be preserved
- Method: inspect the live repository. Prior reports were used only as a map.

## Verdict

Design for Scale already teaches cloud, containers, Kubernetes, infrastructure as code, and DevOps. It does not yet have a connected cloud-native and platform engineering environment that walks a learner from an application image through orchestration, networking, storage, delivery, security, cost, and recovery.

Step 12 added canonical cloud courses `CRS-25`, `CRS-26`, and `CRS-27` (`LES-102` to `LES-109`), `src/domain/cloud-sim-engines.ts`, 12 local cloud projects, a cloud reference library with multi-cloud maps, and Question Bank items. Step 13 reused those courses, added `src/domain/devops-sim-engines.ts`, Docker and Kubernetes labs, Compose and manifest checkers, Terraform checks, Ansible idempotency, a GitOps reconciler, and an IDP golden path. Step 09 and Step 15 added reliability lessons. Step 34 added professional CI/CD practices. Step 37 added a local developer platform. Step 38 added the architecture workbench. Step 39 added SRE operations. Step 40 added the data platform. Step 41 added AI engineering.

Those pieces are real. Cloud and DevOps material currently lives as lessons, labs, reference libraries, and example projects. Learners do not yet have one labeled journey that connects Docker inspection, Kubernetes workloads, Terraform plans, GitOps drift, platform design, FinOps, and disaster recovery without running a cluster.

Step 42 should connect those existing capabilities. It should not add another architecture editor, another developer portal, a live Docker daemon, a Kubernetes cluster, a Terraform apply path, or a second cloud lesson set.

## Existing capabilities

| Area | Live status | Evidence |
| --- | --- | --- |
| Cloud fundamentals lessons | Present | `LES-102` to `LES-104`, `CRS-25` |
| Container and Kubernetes lessons | Present | `LES-042`, `LES-105` to `LES-107`, `CRS-09`, `CRS-26` |
| IaC and deployment lessons | Present | `LES-108`, `LES-109`, `CRS-27` |
| Reliability and DR lessons | Present | `LES-110` to `LES-113`, `CRS-28` |
| Infrastructure security lessons | Present | `LES-117`, `LES-118`, `CRS-30` |
| Cloud simulators | Present, educational | `src/domain/cloud-sim-engines.ts` (CIDR, routes, security groups, IAM, autoscale, multi-AZ, IaC drift, sample cost) |
| DevOps simulators | Present, educational | `src/domain/devops-sim-engines.ts` (layer cache, scheduler, RBAC, Ansible) |
| Docker and Kubernetes labs | Present | `docker-layers-cgroups`, `k8s-ops-rbac`, `iac-ansible-gitops`, `supply-chain-dora` |
| Cloud example projects | Present | `examples/cloud-projects/` (12) |
| DevOps example projects | Present | `examples/devops-projects/` (13, including Compose, manifests, Terraform check, Ansible, GitOps, IDP) |
| Cloud reference library | Present | `src/data/cloud/reference.ts` with AWS, Azure, and GCP maps |
| Question Bank cloud-devops | Present | `cd-0001` to `cd-0018` |
| Learning path | Present | `path-cloud` uses `CRS-25`, `CRS-26`, `CRS-27`. `path-reliability` and `path-security` reuse neighboring courses |
| Project Studio | Present | 35 published projects, draft video pipeline unpublished |
| Case library | Present | Published cases include cloud infrastructure domains. Hypothetical titles must contain `hypothetical` |
| Architecture workbench | Present, Step 38 local | Playground Simulate tab. Container, VM, Kubernetes, and mesh canvas kinds were not added |
| SRE operations | Present, Step 39 local | `sre` route, synthetic telemetry |
| Data platform | Present, Step 40 local | `data` route |
| AI engineering | Present, Step 41 local | `ai` route |
| Developer platform | Present, Step 37 local | Developer portal and local `/api/v1`. Not a hosted production API |
| Professional practices | Present, Step 34 | CI/CD and release simulations in Practices |
| Docker, Kubernetes, Terraform, cloud SDK | Absent | No such dependency in `package.json` |
| Auth and hosted backend | Absent | Static SPA. Learner progress is browser localStorage |
| CI | Present locally | `.github/workflows/ci.yml` includes `validate:aiengineering`. Earlier step CI edits are uncommitted |

## Missing curriculum

- Dedicated cloud-native route that walks fundamentals, architecture, virtualization, Docker, Compose, image review, Kubernetes, Helm, scheduling, troubleshooting, IaC, Terraform, configuration management, GitOps, CI/CD, platform engineering, service mesh, security, multi-cloud, FinOps, and disaster recovery
- Visual VM versus container comparison covering overhead, isolation, resources, startup, portability, and security boundaries
- Interactive Docker configuration exercises that inspect layers, lifecycle, ports, volumes, networks, and limits without running Docker
- Compose relationship exercise for frontend, API, PostgreSQL, and Redis, labeled as configuration validation
- Kubernetes workload simulator for replicas, requests, failures, probes, Deployment versus StatefulSet, and rollout history
- Traffic tracing from client to load balancer, Ingress or Gateway, Service, and Pod, including misconfigured selectors and policies
- Storage exercise for ephemeral data, PVCs, rescheduling, and failure
- Configuration and Secret review that explains why a Kubernetes Secret is not automatically safe
- Helm values-to-resource walkthrough
- Scheduling simulation for pending pods, taints, affinity, and autoscaling
- Six gated troubleshooting scenarios with evidence before the resolution is shown
- Terraform workflow simulator for graph, plan, state, drift, and destructive operations, without apply
- GitOps reconciliation simulator with drift, failed sync, and rollback, without claiming a live controller
- Pipeline stage visualization that reuses Step 34 material
- Internal developer platform design exercise that reuses Step 37 concepts and does not build a second portal
- Service mesh communication simulation
- Cloud security configuration review
- Multi-cloud comparison exercises
- FinOps estimator that uses learner-supplied hypothetical prices
- Disaster recovery exercise tied to Step 39 RPO and RTO ideas
- Ten hypothetical cloud case studies and ten Studio projects
- Deeper Question Bank items that do not duplicate `cd-0001` to `cd-0018`
- A broader published path that includes containers, reliability, and infrastructure security without replacing `path-cloud`

## Reusable components

- Step 12 cloud lessons, engines, labs, projects, and multi-cloud maps
- Step 13 DevOps engines, labs, and local checkers
- Canonical lessons `LES-042` and `LES-102` to `LES-118`
- Existing Question Bank cloud-devops items
- Step 32 case library and claim classes
- Step 33 Project Studio and starter contract
- Step 34 practices hub for CI/CD
- Step 37 developer platform concepts
- Step 38 workbench
- Step 39 SRE route for reliability and disaster recovery links
- Step 40 and Step 41 labeled-simulation and local-progress patterns
- `dfs-learning-v2` mastery tracking for published lessons

## Technical gaps

- No dedicated cloud-native route or local progress key
- No Docker, kubelet, or Terraform runtime, and none should be added for this step
- Workbench canvas still maps teaching components onto the original 12 node kinds
- Mobile navigation stays at seven slots and cannot add a Cloud icon
- Curriculum has SRE, Data Eng, and AI tabs, but no cloud-native program tab
- Desktop navigation is already crowded
- Cloud-native progress will stay local and will not merge into the Step 29 mastery dashboard, matching Steps 40 and 41
- Live browser QA is not available in this environment unless a browser tool is present

## Architectural risks

- Presenting educational simulations as a real Docker daemon, Kubernetes cluster, or Terraform apply
- Claiming images were scanned when no scanner ran
- Hardcoding vendor prices as current
- Duplicating `LES-102` to `LES-109`, `path-cloud`, or Question Bank items `cd-0001` to `cd-0018`
- Adding a second architecture editor or a second developer portal
- Adding a mobile navigation slot
- Inflating Studio or case counts with incomplete records
- Weakening existing tests or published-count assertions without updating them honestly

## Implementation priorities

1. Add a lazy `cloud` route with labeled educational simulations and `dfs-cloud-native-v1`.
2. Reuse Step 12 and Step 13 engines, canonical lessons, labs, workbench, SRE, Studio, cases, and Practices.
3. Implement Docker, Compose, Kubernetes, Terraform, GitOps, FinOps, and disaster recovery labs that never execute host infrastructure commands.
4. Add a broader `path-cloud-native` that reuses published courses and keeps `path-cloud`.
5. Add non-duplicate Question Bank items, 10 hypothetical cases, and 10 Studio projects with local starters.
6. Add validators, tests, CI, documentation, `PROJECT_STATUS.md`, and ADR-052 if the dedicated route is accepted.
7. Run the existing quality gates and record exact results. Do not claim Docker, Kubernetes, Terraform, cloud, or browser execution unless it was actually performed.
