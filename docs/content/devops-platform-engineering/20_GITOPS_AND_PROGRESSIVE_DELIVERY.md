# 20. GitOps and Progressive Delivery

Project: Design for Scale
Phase: Step 13 (DevOps, Linux Systems Administration, CI/CD, Containers and Platform Engineering)

## Mapping to Canonical Curriculum & Assets
- **Lesson:** `CRS-27` `LES-108` (Terraform state, drift, GitOps) and `LES-109` (progressive delivery).
- **Interactive lab:** `iac-ansible-gitops` (`src/components/labs/iac-ansible-gitops-lab.tsx`).
- **Project:** `examples/devops-projects/10-gitops-reconciler.mjs`.
- **Simulation cases:** `do-cs-08` (canary p99 regression), `do-cs-14` (GitOps reverts manual edit).

## Core Concepts Covered
- Pull-based reconciliation (ArgoCD / Flux style) where Git is the single source of truth for desired cluster state.
- Why `kubectl edit` hotfixes get overwritten when auto-sync is enabled, and the safe break-glass workflow (emergency PR or explicit auto-sync pause).
- Progressive delivery gates: canary percentage steps, automated p99/5xx SLO abort criteria, shadow traffic, and feature flags decoupling deploy from release.
