# 01. DevOps and Platform Engineering Programme Overview

Project: Design for Scale
Phase: Step 13 (DevOps, Linux Systems Administration, CI/CD, Containers and Platform Engineering)

## Canonical Reuse (`ADR-023`)
Reused existing published Step 03 pillars with zero duplicate courses:
- `CRS-09` (`LES-040..043`): Virtual memory, inodes/FDs, Linux triage tools, namespaces/cgroups/OverlayFS.
- `CRS-12` (`LES-051..054`): SDLC, Git internals/rebasing/PRs, testing pyramid, CI/CD gates.
- `CRS-26` (`LES-105..107`): Docker multi-stage/layers, K8s control plane/pods/limits, Services/Ingress/probes/Helm.
- `CRS-27` (`LES-108..109`): Terraform state/drift/GitOps, Rolling/Blue-Green/Canary/expand-contract/IDP.
- `CRS-28` (`LES-110..113`): Observability/SLIs/SLOs/postmortems/DR/chaos.
- `CRS-30` (`LES-117..118`): Secrets/mTLS/NetworkPolicy, container hardening/SBOM/SAST/DAST/CVEs.

## New Verified Step 13 Deliverables
- **Bundle split:** `reference-libraries` (`90.16 kB`) reducing `index` from `497.86 kB` -> `420.31 kB` (`0` warnings).
- **Pure simulation engine:** `src/domain/devops-sim-engines.ts` (`4 / 4` tests).
- **6 new interactive labs:** `LAB_CATALOG` `38 -> 44` (mapping all 24 requested simulations).
- **13 tested projects:** `examples/devops-projects/` (`test:examples`: `58 -> 71 / 71`, incl. `sh -n` POSIX check).
- **Reference library:** `18` labeled educational-simulation incident cases + `30` DevOps glossary/concept entries indexed in search.
- **QBank milestone crossed:** **101** validated 15-section answers (`+4` `operating-systems`, `+4` `cloud-devops`).
