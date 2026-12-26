# 26. Interactive Lab Specifications

Project: Design for Scale
Phase: Step 13 (`LAB_CATALOG`: `38 -> 44`)

All 6 new labs are pure deterministic browser simulations powered by `src/domain/devops-sim-engines.ts` and tested in `src/domain/__tests__/devops-labs.test.tsx` (`6 / 6` passing). None execute host OS commands or call live clusters.

## 6 New Step 13 Labs
| Lab ID | Component | Interactive Capabilities |
| --- | --- | --- |
| `linux-perms-systemd` | `src/components/labs/linux-perms-systemd-lab.tsx` | POSIX octal `chmod` <-> `rwx` parser, `777`/world-writable security warnings, `systemd` state transitions (`start`/`stop`/`restart`/`crash`) |
| `git-history-cicd` | `src/components/labs/git-history-cicd-lab.tsx` | Ordered CI gate pipeline simulation blocking promotion when Secret/SCA Scan fails (`BLOCKED BY GATE`), `git bisect` step estimation |
| `docker-layers-cgroups` | `src/components/labs/docker-layers-cgroups-lab.tsx` | Docker layer cache invalidation waterfall (`HIT` vs `REBUILD` for all downstream layers after lockfile/source changes) |
| `k8s-ops-rbac` | `src/components/labs/k8s-ops-rbac-lab.tsx` | Pod scheduler respecting CPU/memory requests and node taints/tolerations (`Pending` vs `Scheduled -> node-gpu-1`) plus RBAC `get`/`delete` evaluator (`FORBIDDEN (403)`) |
| `iac-ansible-gitops` | `src/components/labs/iac-ansible-gitops-lab.tsx` | Ansible idempotency runner proving `Run #1: changed=3` and `Run #2: changed=0`, paired with GitOps reconciliation concepts |
| `supply-chain-dora` | `src/components/labs/supply-chain-dora-lab.tsx` | Admission gate requiring Cosign signature/SBOM (`BLOCKED AT ADMISSION`) plus live team-level DORA metrics (`CFR`, lead time, frequency, MTTR) |

## 24-to-10 Live Lab Mapping (6 New + 4 Reused)
- **6 new Step 13 labs:** `linux-perms-systemd`, `git-history-cicd`, `docker-layers-cgroups`, `k8s-ops-rbac`, `iac-ansible-gitops`, `supply-chain-dora`.
- **4 reused canonical labs:** `os-scheduling` (OS process/CPU mechanics), `git-refactoring` (Git workflows/history), `cloud-iac-finops` (Terraform/FinOps), `cloud-az-autoscale` (multi-AZ scaling & node availability).
- Together these 10 live labs cover all 24 requested DevOps, Linux, Git, CI/CD, Docker, K8s, IaC, Ansible, GitOps, supply chain, and DORA simulation topics without duplicating existing widgets.
