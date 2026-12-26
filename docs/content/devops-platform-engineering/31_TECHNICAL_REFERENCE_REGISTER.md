# 31. Technical Reference Register

Project: Design for Scale
Phase: Step 13 (Primary Technical Standards & Documentation)

External references serve as verification sources and supplementary reading. Core concepts are taught directly inside Design for Scale lessons, labs, projects, and QBank answers.

- **Linux & POSIX:** Linux man-pages (`chmod(1)`, `open(2)`, `cgroups(7)`, `namespaces(7)`), POSIX Shell Command Language, `systemd` unit/journal documentation.
- **Git & Shell Quality:** Pro Git / `git-bisect(1)` and `git-reflog(1)` documentation, ShellCheck wiki for quoting/portability rules.
- **Containers:** OCI Image Spec & Runtime Spec, Docker Engine and BuildKit documentation (multi-stage builds, secret/cache mounts, non-root execution).
- **Kubernetes:** Kubernetes official documentation (Scheduler, Taints & Tolerations, RBAC, `PodDisruptionBudget`, `NetworkPolicy`, CoreDNS, probes, `ResourceQuota`, `LimitRange`), Kustomize and Helm documentation.
- **IaC, Config & GitOps:** Terraform and OpenTofu state/locking/lifecycle docs, Ansible idempotency/SSH module docs, Packer image baking docs, ArgoCD and Flux reconciliation docs.
- **Security & Observability:** SLSA supply chain specification, SPDX/CycloneDX SBOM formats, Sigstore Cosign verification docs, OpenTelemetry specification, DORA research team metrics definitions.
