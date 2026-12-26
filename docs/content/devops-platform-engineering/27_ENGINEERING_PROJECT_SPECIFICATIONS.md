# 27. Engineering Project Specifications

Project: Design for Scale
Phase: Step 13 (`examples/devops-projects/`)

All 13 standalone projects run locally and safely inside `npm run test:examples` (`node --test`). Zero host OS changes, zero live cloud resources, zero embedded credentials. Total `test:examples` suite: **`71 / 71` passing** (`58` prior + `13` new DevOps tests, `260.53 ms`).

| # | File | Verification |
| --- | --- | --- |
| 01 | `01-linux-hardening-audit.mjs` | Flags root SSH login, password auth, disabled firewall, world-writable configs |
| 02 | `02-health-check.sh` | POSIX `sh -n` syntax check + live run against `/tmp` (`ok: directory exists`) |
| 03 | `03-ci-pipeline-runner.mjs` | Stops immediately on first failing gate (`lint` -> `test` fails, `deploy` skipped) |
| 04 | `04-docker-compose-validator.mjs` | Flags missing healthcheck, privileged mode, and inline secrets |
| 05 | `05-secure-container-pipeline.mjs` | Requires multi-stage build, non-root `user`, Cosign signature, and attached SBOM |
| 06 | `06-k8s-manifest-checker.mjs` | Flags missing PDB on multi-replica deployments and external-dependency liveness probes |
| 07 | `07-k8s-ops-runbook-eval.mjs` | Maps `OOMKilled` (`137`) and `Pending` (`taints`) to structured triage hints |
| 08 | `08-multi-env-terraform-check.mjs` | Rejects duplicate state keys, unencrypted remote backends, and disabled state locking |
| 09 | `09-ansible-idempotency-sim.mjs` | Verifies first run `changed=1` and repeat run `changed=0` |
| 10 | `10-gitops-reconciler.mjs` | Auto-sync restores manual cluster drift to Git version; manual mode raises `out_of_sync_alert` |
| 11 | `11-idp-golden-path.mjs` | Scaffolds service defaults: non-root container, TLS, OTel, probes, and `costTags.team` |
| 12 | `12-sbom-supply-chain-gate.mjs` | Blocks artifact promotion when SBOM contains compromised `name@version` |
| 13 | `13-release-dora-metrics.mjs` | Computes exact release count, failure count, and `cfrPct` |
