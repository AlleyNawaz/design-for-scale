# 33. Technical Accuracy Review

Project: Design for Scale
Phase: Step 13 (Key Accuracy Guards Checked)

1. **Simulated vs real OS execution:** `src/domain/devops-sim-engines.ts` and all 6 new labs are explicitly labeled educational simulations. No browser code pretends to run `systemctl`, `chmod`, `docker`, `kubectl`, or `terraform`.
2. **Terraform vs OpenTofu vs Ansible:** IaC glossary and docs distinguish declarative state-managed infrastructure provisioning (Terraform / Linux Foundation OpenTofu fork) from agentless SSH configuration convergence (Ansible), and bake-time immutable VM images (Packer).
3. **DORA metrics discipline:** `computeDora` explicitly appends the warning: *"Use DORA metrics to improve team delivery flow, NEVER to rank individual engineers."*
4. **GitOps reconciliation semantics:** Case `do-cs-14` and `10-gitops-reconciler.mjs` accurately depict auto-sync reverting manual `kubectl edit` hotfixes unless committed via PR or paused explicitly.
5. **Unlinked open file descriptors & Linux internals:** Canonical `CRS-09` (`LES-041..043`) preserves accurate inode/FD behavior, cgroup `memory.max`/OOMKill (`137`) semantics, and namespace isolation boundaries.
6. **External CLI verification honesty:** Because `docker`, `kubectl`, and `terraform` binaries are not installed in this environment, live cluster/container execution is not claimed. Only POSIX `sh -n` + `/tmp` execution and Node.js 26 `node --test` checks are claimed.
