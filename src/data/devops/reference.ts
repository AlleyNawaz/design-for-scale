/**
 * Step 13 DevOps, Linux, Git, CI/CD, Docker, K8s & Platform Reference Library:
 * - 18 Educational-Simulation Case Studies (clearly labeled, zero fake company incidents)
 * - 30 Glossary & Concept entries with aliases wired into global search
 */

export interface DevOpsCaseStudyRef {
  id: string;
  title: string;
  scenarioType: 'educational_simulation';
  symptoms: string;
  rootCause: string;
  resolution: string;
  prevention: string;
  lessonId: string;
}

export interface DevOpsConceptEntry {
  term: string;
  definition: string;
  synonyms: string[];
  lessonId: string;
}

export const DEVOPS_CASE_STUDIES_18: DevOpsCaseStudyRef[] = [
  { id: 'do-cs-01', title: 'Bad Production Deploy Triggers 5xx Spike (Simulation)', scenarioType: 'educational_simulation', symptoms: 'Elevated 502/500 errors right after rollout.', rootCause: 'Missing readiness drain and breaking config flag.', resolution: 'Immediate rollback to previous image tag.', prevention: 'Canary rollout + automated SLO abort + preStop hook.', lessonId: 'LES-109' },
  { id: 'do-cs-02', title: 'Monorepo CI Pipeline Slows to 45 Minutes (Simulation)', scenarioType: 'educational_simulation', symptoms: 'PR queue delays every team.', rootCause: 'Rebuilding untouched packages on every commit with no cache.', resolution: 'Affected-target graph + remote build caching + parallel shards.', prevention: 'Track p95 CI duration as a platform SLO.', lessonId: 'LES-054' },
  { id: 'do-cs-03', title: 'Leaked Secret Exposes Staging Environment (Simulation)', scenarioType: 'educational_simulation', symptoms: 'Secret scanner flags committed key in git history.', rootCause: 'Hardcoded token inside .env pushed to repo.', resolution: 'Rotate key immediately, scrub history, audit access logs.', prevention: 'Pre-commit secret scanning + OIDC workload identity.', lessonId: 'LES-117' },
  { id: 'do-cs-04', title: 'Compromised Transitive Dependency Risk (Simulation)', scenarioType: 'educational_simulation', symptoms: 'SCA flags poisoned npm release.', rootCause: 'Floating version ranges without lockfile pinning.', resolution: 'Pin clean version, rebuild, rotate CI tokens.', prevention: 'Committed lockfiles + SBOM + Sigstore artifact signing.', lessonId: 'LES-118' },
  { id: 'do-cs-05', title: 'Kubernetes Cluster Resource Exhaustion (Simulation)', scenarioType: 'educational_simulation', symptoms: 'Random OOMKills and Pending pods during peak.', rootCause: 'Missing requests/limits on noisy batch jobs.', resolution: 'Rightsize pods, evict non-critical jobs, scale node pool.', prevention: 'Namespace ResourceQuotas, LimitRanges, and priority classes.', lessonId: 'LES-106' },
  { id: 'do-cs-06', title: 'Accidental Terraform Replace on Primary DB (Simulation)', scenarioType: 'educational_simulation', symptoms: 'Plan flags -/+ must be replaced on prod RDS.', rootCause: 'Immutable engine attribute edited inside monolithic state.', resolution: 'Abort apply; restore from snapshot / switch to blue-green upgrade.', prevention: 'prevent_destroy lifecycle + deletion protection + PR plan gate.', lessonId: 'LES-108' },
  { id: 'do-cs-07', title: 'Failed DB Migration Breaks Rollback (Simulation)', scenarioType: 'educational_simulation', symptoms: 'Old pods crash with missing column error on revert.', rootCause: 'DROP COLUMN executed in same release as code change.', resolution: 'Restore column compatibly or roll forward carefully.', prevention: '4-phase expand-and-contract migrations.', lessonId: 'LES-109' },
  { id: 'do-cs-08', title: 'Canary Reveals Hidden p99 Regression (Simulation)', scenarioType: 'educational_simulation', symptoms: '5% canary shows p99 jump from 120ms to 950ms.', rootCause: 'Unindexed query added inside hot loop.', resolution: 'Canary auto-halts at 5% and shifts back to 0%.', prevention: 'EXPLAIN checks + automated canary p99 metric gate.', lessonId: 'LES-109' },
  { id: 'do-cs-09', title: 'Container Image Swells to 1.8 GB (Simulation)', scenarioType: 'educational_simulation', symptoms: 'Cold-start pod pulls take 90 seconds.', rootCause: 'Missing .dockerignore and single-stage SDK image.', resolution: 'Switch to multi-stage slim/distroless image with non-root USER.', prevention: 'CI image-size budget check.', lessonId: 'LES-105' },
  { id: 'do-cs-10', title: 'Pods Repeatedly Fail to Schedule (Simulation)', scenarioType: 'educational_simulation', symptoms: 'Pods remain Pending indefinitely.', rootCause: 'Unmatched taint or oversized CPU request vs free nodes.', resolution: 'Adjust requests or add matching toleration/node pool.', prevention: 'Autoscaling node groups + scheduling alerts.', lessonId: 'LES-106' },
  { id: 'do-cs-11', title: 'Cluster DNS Outage Breaks Service Calls (Simulation)', scenarioType: 'educational_simulation', symptoms: 'All internal HTTP calls fail with EAI_AGAIN.', rootCause: 'CoreDNS pods crashed or NetworkPolicy blocked UDP/TCP 53.', resolution: 'Allow DNS egress rule and scale CoreDNS replicas.', prevention: 'Separate PDB and health alerts for CoreDNS.', lessonId: 'LES-107' },
  { id: 'do-cs-12', title: 'CI Runner Spend Spikes Unexpectedly (Simulation)', scenarioType: 'educational_simulation', symptoms: 'Monthly runner minutes triple.', rootCause: 'Full matrix builds running on draft PRs with no concurrency cancel.', resolution: 'Cancel superseded runs + cache artifacts + spot runners.', prevention: 'Runner budget alerts and tag-based attribution.', lessonId: 'LES-054' },
  { id: 'do-cs-13', title: 'Service Cannot Recover After Node Loss (Simulation)', scenarioType: 'educational_simulation', symptoms: 'Downtime after single worker node dies.', rootCause: 'Single replica pinned with no PDB or multi-AZ spread.', resolution: 'Raise replicas >= 3 and add topologySpreadConstraints.', prevention: 'Regular node-drain Game Day drills.', lessonId: 'LES-106' },
  { id: 'do-cs-14', title: 'GitOps Reverts Emergency Manual Edit (Simulation)', scenarioType: 'educational_simulation', symptoms: 'Hotfix disappears 2 minutes after kubectl edit.', rootCause: 'ArgoCD/Flux auto-sync enforces Git desired state.', resolution: 'Commit fix via emergency PR or pause auto-sync explicitly.', prevention: 'Document break-glass GitOps runbook.', lessonId: 'LES-108' },
  { id: 'do-cs-15', title: 'Low Internal Developer Platform Adoption (Simulation)', scenarioType: 'educational_simulation', symptoms: 'Teams bypass IDP and maintain custom YAML.', rootCause: 'Rigid wrapper hides escape hatches and slows real shipping.', resolution: 'Interview users, trim friction, expose clean opt-out paths.', prevention: 'Treat platform as a product with adoption metrics.', lessonId: 'LES-109' },
  { id: 'do-cs-16', title: 'Manual Multi-Step Release Bottleneck (Simulation)', scenarioType: 'educational_simulation', symptoms: 'Deploys take 2 hours of copy-paste checklists.', rootCause: 'Unautomated build, signing, and DB migration steps.', resolution: 'Automate declarative CI/CD + GitOps promotion gates.', prevention: 'Track lead time for changes and remove toil.', lessonId: 'LES-054' },
  { id: 'do-cs-17', title: 'Security Scanner Noise Causes Alert Fatigue (Simulation)', scenarioType: 'educational_simulation', symptoms: 'Engineers ignore 300 daily scanner warnings.', rootCause: 'Blocking purely on raw CVSS without reachability.', resolution: 'Separate reachable runtime CVEs from unused dev libs.', prevention: 'Reachability triage + weekly baseline hygiene.', lessonId: 'LES-118' },
  { id: 'do-cs-18', title: 'Long Incident MTTR from Missing Context (Simulation)', scenarioType: 'educational_simulation', symptoms: 'On-call spends 45 minutes guessing which deploy broke prod.', rootCause: 'No correlation IDs, deploy markers, or runbooks.', resolution: 'Add structured logs, OTel traces, and deploy annotations.', prevention: 'Operational readiness reviews before launch.', lessonId: 'LES-110' },
];

export const DEVOPS_GLOSSARY_30: DevOpsConceptEntry[] = [
  { term: 'systemd', definition: 'Linux init and service manager controlling daemons, restarts, targets, and journal logs.', synonyms: ['systemctl', 'journalctl'], lessonId: 'LES-042' },
  { term: 'inode', definition: 'Filesystem metadata record storing permissions, owner, timestamps, and block pointers.', synonyms: ['inode exhaustion'], lessonId: 'LES-041' },
  { term: 'chmod', definition: 'POSIX command setting owner/group/other read, write, and execute permission bits.', synonyms: ['file permissions'], lessonId: 'LES-041' },
  { term: 'cgroups', definition: 'Linux kernel control groups limiting CPU, memory, and I/O quotas per process tree.', synonyms: ['memory.max', 'oomkilled'], lessonId: 'LES-043' },
  { term: 'Namespaces', definition: 'Linux kernel isolation hiding PIDs, networks, mounts, and hostnames between containers.', synonyms: ['container isolation'], lessonId: 'LES-043' },
  { term: 'git bisect', definition: 'Binary search across commit history locating the exact regression commit in O(log n) steps.', synonyms: ['regression search'], lessonId: 'LES-052' },
  { term: 'git reflog', definition: 'Local log of HEAD and branch pointer moves enabling recovery after reset/rebase.', synonyms: ['commit recovery'], lessonId: 'LES-052' },
  { term: 'Trunk-based development', definition: 'Workflow keeping short-lived branches merged frequently into one deployable main branch.', synonyms: ['tbd'], lessonId: 'LES-052' },
  { term: 'ShellCheck', definition: 'Static linter catching quoting, globbing, and portability bugs inside shell scripts.', synonyms: ['bash lint'], lessonId: 'LES-042' },
  { term: 'OCI image', definition: 'Standardized layered container image and manifest format shared across Docker/containerd/registries.', synonyms: ['container standard'], lessonId: 'LES-105' },
  { term: 'BuildKit', definition: 'Modern concurrent container builder supporting secret mounts, cache mounts, and multi-arch images.', synonyms: ['docker buildkit'], lessonId: 'LES-105' },
  { term: 'kubelet', definition: 'Primary worker-node agent ensuring assigned Pods stay running and reporting health.', synonyms: ['k8s node agent'], lessonId: 'LES-106' },
  { term: 'PodDisruptionBudget', definition: 'Kubernetes guard limiting how many replicas voluntary node drains may evict at once.', synonyms: ['pdb'], lessonId: 'LES-106' },
  { term: 'NetworkPolicy', definition: 'Kubernetes firewall selecting pods by labels to enforce default-deny lateral traffic.', synonyms: ['k8s firewall'], lessonId: 'LES-117' },
  { term: 'Kustomize', definition: 'Template-free Kubernetes manifest overlay tool patching base YAML per environment.', synonyms: ['yaml overlay'], lessonId: 'LES-107' },
  { term: 'Helm', definition: 'Kubernetes package manager templating releases with versioned installs and rollbacks.', synonyms: ['helm chart'], lessonId: 'LES-107' },
  { term: 'OpenTofu', definition: 'Open-source Linux Foundation fork of Terraform preserving declarative HCL workflows.', synonyms: ['terraform fork'], lessonId: 'LES-108' },
  { term: 'Ansible', definition: 'Agentless YAML configuration management tool converging remote hosts idempotently over SSH.', synonyms: ['playbook', 'config management'], lessonId: 'LES-108' },
  { term: 'Packer', definition: 'Tool baking immutable golden VM/cloud machine images before deployment.', synonyms: ['golden image'], lessonId: 'LES-108' },
  { term: 'GitOps', definition: 'Pull-based controller reconciling live cluster state continuously toward Git truth.', synonyms: ['argocd', 'flux'], lessonId: 'LES-108' },
  { term: 'Expand and contract', definition: 'Multi-deploy schema migration pattern keeping old and new app versions compatible simultaneously.', synonyms: ['zero downtime migration'], lessonId: 'LES-109' },
  { term: 'Feature flag', definition: 'Runtime switch separating code deployment from user-visible feature release.', synonyms: ['dark launch'], lessonId: 'LES-109' },
  { term: 'Golden path', definition: 'Opinionated self-service platform template baking security, telemetry, and CI defaults.', synonyms: ['paved road'], lessonId: 'LES-109' },
  { term: 'IDP', definition: 'Internal Developer Platform offering self-service workflows and guardrails across teams.', synonyms: ['internal developer platform', 'backstage', 'crossplane'], lessonId: 'LES-109' },
  { term: 'DORA metrics', definition: 'Four team delivery metrics: deploy frequency, lead time, change failure rate, and MTTR.', synonyms: ['dora', 'mttr', 'cfr'], lessonId: 'LES-110' },
  { term: 'OpenTelemetry', definition: 'Vendor-neutral open standard collecting logs, metrics, and distributed traces.', synonyms: ['otel'], lessonId: 'LES-110' },
  { term: 'SBOM', definition: 'Software Bill of Materials listing every package/version inside an artifact.', synonyms: ['cyclonedx', 'spdx'], lessonId: 'LES-118' },
  { term: 'SLSA', definition: 'Supply chain framework verifying artifact build provenance and CI isolation.', synonyms: ['provenance'], lessonId: 'LES-118' },
  { term: 'Sigstore Cosign', definition: 'Keyless OIDC artifact signing and verification tooling for container supply chains.', synonyms: ['cosign', 'image signing'], lessonId: 'LES-118' },
  { term: 'SAST / DAST / SCA', definition: 'Static code scan, dynamic live probe, and third-party dependency audit.', synonyms: ['devsecops scan'], lessonId: 'LES-118' },
];
