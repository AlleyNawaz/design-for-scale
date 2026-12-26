# 25. End-to-End Production Delivery

Project: Design for Scale
Phase: Step 13 (DevOps, Linux Systems Administration, CI/CD, Containers and Platform Engineering)

## Lifecycle Flow
1. **Local & Git:** Short-lived branch, `git bisect`/`reflog` recovery knowledge, POSIX shell health checks (`02-health-check.sh`), pre-commit secret scanning.
2. **CI Gates:** Ordered fail-fast pipeline (`03-ci-pipeline-runner.mjs`) covering lint, tests, SAST/SCA, lockfile check, and build.
3. **Artifact & Supply Chain:** Multi-stage non-root container (`05-secure-container-pipeline.mjs`), SBOM generation, compromised-version gate (`12-sbom-supply-chain-gate.mjs`), Cosign signature check.
4. **Provisioning & Config:** Isolated encrypted remote Terraform/OpenTofu state (`08-multi-env-terraform-check.mjs`) and idempotent Ansible convergence (`09-ansible-idempotency-sim.mjs`).
5. **Runtime & Release:** K8s requests, probes, PDB, RBAC (`06-k8s-manifest-checker.mjs`, `07-k8s-ops-runbook-eval.mjs`), GitOps pull reconciliation (`10-gitops-reconciler.mjs`), canary + expand-and-contract DB migrations.
6. **Observe & Improve:** OTel telemetry, deploy markers, runbooks, and team-level DORA metrics (`13-release-dora-metrics.mjs`).
