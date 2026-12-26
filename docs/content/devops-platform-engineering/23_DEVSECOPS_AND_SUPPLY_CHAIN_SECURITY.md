# 23. DevSecOps and Supply Chain Security

Project: Design for Scale
Phase: Step 13 (DevOps, Linux Systems Administration, CI/CD, Containers and Platform Engineering)

## Mapping to Canonical Curriculum & Assets
- **Lesson:** `CRS-30` `LES-117` (secrets, mTLS, NetworkPolicy) and `LES-118` (container hardening, SBOM, SAST/DAST, CVEs).
- **Interactive lab:** `supply-chain-dora` (`src/components/labs/supply-chain-dora-lab.tsx`).
- **Projects:** `05-secure-container-pipeline.mjs`, `12-sbom-supply-chain-gate.mjs`.
- **Reference glossary:** `SBOM` (`cyclonedx`, `spdx`), `SLSA`, `Sigstore Cosign`, `SAST / DAST / SCA`.
- **Simulation cases:** `do-cs-03` (leaked secret), `do-cs-04` (compromised transitive dependency), `do-cs-17` (scanner alert fatigue).

## Core Concepts Covered
- Lockfile pinning, SBOM generation, SLSA provenance, and keyless OIDC artifact signing/admission verification (Cosign model).
- Blocking admission when signatures or SBOMs are missing (`BLOCKED AT ADMISSION`).
- Triage discipline: distinguish reachable runtime CVEs from unused dev dependencies to reduce alert fatigue.
- Secret hygiene: pre-commit scanning, rotation, history scrubbing, and workload identity instead of committed `.env` files.
