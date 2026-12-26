import type { LessonV2 } from '@/domain/lesson-v2-schema';

export const CONTAINERS_K8S_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-105',
    domainId: 'DOM-16',
    courseId: 'CRS-26',
    moduleId: 'MOD-26-01',
    lessonType: 'lab',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-043'],
    relatedLessonIds: ['LES-106', 'LES-118'],
    prevLessonId: 'LES-104',
    nextLessonId: 'LES-106',
    tags: ['docker', 'containers', 'multi-stage', 'layers', 'networking'],
    title: 'Docker Images, Layers, Multi-Stage Builds and Container Networking',
    summary: 'Optimize Dockerfile layer caching, cut image size and attack surface using multi-stage non-root builds, avoid leaking secrets into immutable layers, and compare bridge, host, and overlay container networking.',
    outcomePreview: 'You will build slim, fast-pulling, non-root production container images with safe layering.',
    whyItMatters: 'Bloated 1.5 GB images slow autoscaling cold starts, leak build tools to attackers, and trigger dozens of unnecessary CVE alerts.',
    learningObjectives: [
      'Structure Dockerfiles to maximize layer cache reuse and shrink final runtime images via multi-stage distroless builds.',
      'Differentiate bridge, host, and overlay container networking and explain why deleting secrets in a later RUN step never removes them.',
    ],
    prerequisiteReview: [
      { concept: 'Namespaces & cgroups', recap: 'Containers isolate processes on a shared Linux kernel without booting separate guest OS kernels.', lessonId: 'LES-043' },
    ],
    coreExplanation: {
      intuition: 'Multi-stage builds are like building furniture in a messy workshop and moving only the finished chair into your clean living room, leaving saws and sawdust behind.',
      definition: 'A container image stacks read-only filesystem layers topped by a thin writable container layer. Each Dockerfile instruction creates an immutable cached layer; changing one early layer invalidates every downstream layer.',
      keyTerms: [
        { term: 'Multi-Stage Build', meaning: 'Compiling in a full SDK stage and copying only the runtime artifact into a tiny minimal final image.' },
        { term: 'Non-Root USER', meaning: 'Running the app process under an unprivileged UID to limit container escape blast radius.' },
      ],
      mechanics: [
        'Copy dependency manifests (`package*.json`) and install before copying app source so code edits hit cached dependency layers.',
        'Bridge networks isolate container subnets behind NAT; host mode shares the host network stack; overlay networks tunnel pod traffic across multiple nodes.',
      ],
      internalSteps: [
        'Order Dockerfile instructions from least frequently changed to most frequently changed.',
        'Exclude `.git`, `node_modules`, and `.env` via `.dockerignore`.',
        'Use BuildKit secret mounts for private package tokens instead of `ARG`/`ENV`.',
        'Run the final runtime stage as a non-root user on a slim or distroless base.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les105-layers',
        kind: 'architecture',
        title: 'Stacked Read-Only Image Layers + Writable Container Layer',
        caption: 'Secrets added in layer 2 stay extractable even if deleted in layer 4.',
        explanation: 'Use multi-stage builds and BuildKit secret mounts so private keys never land in committed layers.',
        items: [
          { label: 'Base OS', detail: 'Read-only minimal runtime', tone: 'default' },
          { label: 'Dependencies', detail: 'Cached when lockfile unchanged', tone: 'ok' },
          { label: 'App Artifact', detail: 'Copied from builder stage', tone: 'accent' },
          { label: 'Writable Layer', detail: 'Ephemeral per running container', tone: 'warn' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Shrinking a 1.1 GB Node image to ~140 MB safely',
        scenario: 'CI builds take 4 minutes and autoscaling pulls time out during traffic spikes.',
        steps: [
          'Move `COPY package*.json ./` and `RUN npm ci` above `COPY . .`.',
          'Add `.dockerignore` excluding `.git`, `dist`, `node_modules`, and `.env`.',
          'Copy only compiled `dist/` and prod dependencies into `node:22-alpine` with `USER node`.',
        ],
        conclusion: 'Pull latency drops sharply and dev compilers/tools disappear from production.',
      },
    ],
    codeExamples: [
      {
        title: 'Minimal multi-stage non-root Dockerfile',
        language: 'dockerfile',
        runtimeVersion: 'Docker BuildKit (reference snippet)',
        dependencies: 'Docker daemon (not installed in local sandbox)',
        runCommand: 'docker build -t dfs-api:1.0 .',
        code: `FROM node:22-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-slim AS runtime
WORKDIR /app
COPY --from=builder /app/package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]`,
        explanation: [
          'Stage 1 compiles TypeScript with full devDependencies; Stage 2 ships only runtime code under non-root `USER node`.',
        ],
        expectedOutput: 'Image builds cleanly with no devDependencies, source files, or root execution in final stage.',
        executionVerified: false,
      },
    ],
    practicalApplication: {
      summary: 'Standard packaging layer for ECS, Cloud Run, AKS, GKE, and EKS.',
      realSystems: [
        { system: 'Cloud Run / AWS Fargate', howUsed: 'Pulls minimal images quickly on scale-from-zero and burst events.' },
        { system: 'Managed Registries (ECR/ACR/Artifact Registry)', howUsed: 'Scans pushed layers for OS and library CVEs.' },
      ],
    },
    tradeoffs: {
      benefits: ['Reproducible artifacts across laptop, CI, and cloud with smaller attack surface.'],
      costsAndLimits: ['Containers share the host kernel; untrusted multi-tenant code needs stronger sandboxes (gVisor/Firecracker).'],
      whenToUse: ['Stateless APIs, background workers, and CI pipelines across cloud providers.'],
      whenNotToUse: ['Stateful desktop GUI apps or workloads requiring custom kernel modules.'],
      alternatives: [
        { option: 'Virtual Machines', strengths: 'Stronger kernel isolation', weaknesses: 'Slower boot, larger images', bestFor: 'Legacy OS or strict tenant isolation' },
      ],
    },
    commonMistakes: [
      { mistake: 'Running `COPY . .` before `npm ci`.', whyItHappens: 'Default starter templates.', howToAvoid: 'Copy lockfiles first so source edits reuse cached installs.' },
      { mistake: 'Putting secrets in `ENV` or `ARG` and deleting them in a later `RUN`.', whyItHappens: 'Assuming layers behave like a mutable disk.', howToAvoid: 'Inject runtime secrets via Vault/KMS or BuildKit secret mounts.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why does deleting a secret file in a later Dockerfile RUN step fail to protect it?',
        options: ['Docker ignores rm commands', 'Earlier immutable image layers still contain the secret tarball', 'BuildKit uploads it to DNS', 'Alpine restores it'],
        correctIndex: 1,
        explanation: 'Every instruction writes an immutable layer preserved in image history.',
      },
      {
        id: 'q2',
        question: 'Why copy package*.json before copying application source code?',
        options: ['Required by Linux kernel', 'Reuses the cached dependency install layer when only app source changes', 'Enables TLS', 'Replaces non-root USER'],
        correctIndex: 1,
        explanation: 'Layer cache stays valid until lockfiles actually change.',
      },
    ],
    exercises: [
      {
        id: 'ex-les105-1',
        title: 'Spot 3 bugs in a sample Dockerfile',
        prompt: 'Review `FROM node:22`, `COPY . .`, `RUN npm install`, `ENV DB_PASS=secret`, `CMD ["node","app.js"]`.',
        requirements: ['Fix cache busting, secret leak, and root execution.'],
        hints: ['Use multi-stage, lockfiles first, runtime secrets, USER node.'],
        evaluationCriteria: ['Identifies all 3 issues and concrete fixes.'],
        solution: '1) Copy lockfiles before `COPY . .` + `npm ci`. 2) Remove hardcoded `DB_PASS` from `ENV` (inject at runtime). 3) Switch to minimal multi-stage image with `USER node`.',
      },
    ],
    interviewConnection: {
      summary: 'Baseline DevOps and cloud backend packaging question.',
      qbankSubjects: ['cloud-devops', 'security'],
      commonPrompts: [
        'Why use multi-stage Docker builds and non-root users in production?',
        'How do containers differ from virtual machines in isolation and overhead?',
      ],
      followUps: ['Alpine musl vs Debian slim glibc quirks?', 'How do you handle immutable layer secrets?'],
    },
    furtherLearning: [
      { title: 'Kubernetes Control Plane, Worker Nodes, Pods and Scheduling', reason: 'Orchestrate your container images reliably across clusters.', lessonId: 'LES-106' },
    ],
    references: [
      { title: 'Docker Docs: Multi-Stage Builds', url: 'https://docs.docker.com/build/building/multi-stage/', kind: 'doc', note: 'Official guide to slim production images.' },
      { title: 'Docker Security Best Practices', url: 'https://docs.docker.com/build/building/best-practices/', kind: 'doc', note: 'Layer caching, .dockerignore, and BuildKit secrets.' },
    ],
  },
  {
    id: 'LES-106',
    domainId: 'DOM-16',
    courseId: 'CRS-26',
    moduleId: 'MOD-26-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-092', 'LES-105'],
    relatedLessonIds: ['LES-107', 'LES-104'],
    prevLessonId: 'LES-105',
    nextLessonId: 'LES-107',
    tags: ['kubernetes', 'control-plane', 'pods', 'etcd', 'scheduling'],
    title: 'Kubernetes Control Plane, Worker Nodes, Pods and Scheduling',
    summary: 'Trace how Kubernetes reconciles desired state using kube-apiserver, Raft-backed etcd, scheduler, controller-manager, kubelet, and kube-proxy, and tune CPU/memory requests vs limits across EKS, AKS, and GKE.',
    outcomePreview: 'You will diagnose Pending pods, CPU throttling, and OOMKilled crashes confidently.',
    whyItMatters: 'Managed Kubernetes (EKS, AKS, GKE) automates the control plane, yet teams still cause outages through bad requests/limits, unscheduled pods, and missing node autoscaling.',
    learningObjectives: [
      'Map exact responsibilities of kube-apiserver, etcd, scheduler, controller-manager, kubelet, and kube-proxy.',
      'Configure CPU/memory requests and limits to prevent noisy-neighbor eviction and OOMKilled loops.',
    ],
    prerequisiteReview: [
      { concept: 'Raft Consensus', recap: 'Kubernetes stores cluster state inside Raft-backed etcd.', lessonId: 'LES-092' },
    ],
    coreExplanation: {
      intuition: 'Kubernetes acts like a thermostat for servers: you declare "keep 5 healthy pods running," and control loops continuously measure reality and fix drift automatically.',
      definition: 'A distributed container orchestrator built on declarative reconciliation loops. Managed services (AWS EKS, Azure AKS, Google GKE) run the control plane; customers remain responsible for workloads, node sizing, network policies, upgrades, and IAM.',
      keyTerms: [
        { term: 'Reconciliation Loop', meaning: 'Controllers continuously compare desired spec in etcd against observed cluster state.' },
        { term: 'Requests vs Limits', meaning: 'Requests reserve scheduler capacity; limits cap runtime usage (CPU throttles, memory OOMKills).' },
      ],
      mechanics: [
        'All components speak strictly to `kube-apiserver`, which validates RBAC and persists state into `etcd`.',
        'Scheduler binds unscheduled Pods to nodes with matching requests, taints/tolerations, and topology spread constraints.',
      ],
      internalSteps: [
        'User submits Deployment YAML -> kube-apiserver validates and writes to etcd.',
        'Controller creates ReplicaSet -> creates Pod objects.',
        'Scheduler picks optimal worker node based on CPU/memory requests.',
        'kubelet pulls image, starts container, and reports status back.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les106-k8s',
        kind: 'architecture',
        title: 'Kubernetes Control Plane + Worker Nodes',
        caption: 'Managed EKS/AKS/GKE operate the control plane; you still configure workloads, limits, and upgrades.',
        explanation: 'Every controller talks exclusively through kube-apiserver.',
        items: [
          { label: 'kube-apiserver', detail: 'Auth, RBAC, REST hub', tone: 'accent' },
          { label: 'etcd (Raft)', detail: 'Cluster desired state', tone: 'ok' },
          { label: 'Scheduler & Ctrl', detail: 'Placement & reconcile', tone: 'default' },
          { label: 'Worker Nodes', detail: 'kubelet + Pods + proxy', tone: 'warn' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Fixing a Pod stuck in Pending vs OOMKilled',
        scenario: 'New API pod shows `Pending` in staging and `OOMKilled` (exit 137) under prod load.',
        steps: [
          'Pending: pod requested 8 GiB RAM while largest free node has 5 GiB -> rightsize request or enable Cluster Autoscaler.',
          'OOMKilled: app spikes to 650 MiB under load while memory limit is 512 MiB -> raise limit based on p99 profiling.',
        ],
        conclusion: 'CPU exhaustion slows requests via throttling; memory exhaustion kills the container instantly.',
      },
    ],
    codeExamples: [
      {
        title: 'Annotated Deployment resource requests and limits YAML',
        language: 'yaml',
        runtimeVersion: 'Kubernetes 1.30+ (reference snippet)',
        dependencies: 'kubectl / K8s cluster (not installed in local sandbox)',
        runCommand: 'kubectl apply -f api-resources.yaml --dry-run=client',
        code: `resources:
  requests:
    cpu: "250m"
    memory: "256Mi"
  limits:
    memory: "512Mi"`,
        explanation: [
          'Requests guarantee scheduling room; omitting CPU limit avoids harsh CFS throttling on brief bursts while capping memory prevents unbounded leaks.',
        ],
        expectedOutput: 'Valid Pod container resource stanza reserving 250m CPU / 256Mi RAM with 512Mi OOM guard.',
        executionVerified: false,
      },
    ],
    practicalApplication: {
      summary: 'Foundation across AWS EKS, Azure AKS, and Google GKE.',
      realSystems: [
        { system: 'Google GKE Autopilot / AWS EKS Auto', howUsed: 'Automates node pool scaling and patching while leaving Pod specs and IAM with you.' },
        { system: 'Azure AKS', howUsed: 'Integrates managed control plane with Entra ID RBAC and Azure Monitor.' },
      ],
    },
    tradeoffs: {
      benefits: ['Self-healing restarts, declarative rollouts, bin-packing efficiency, multi-cloud portability.'],
      costsAndLimits: ['High operational learning curve; Kubernetes alone does NOT make a single-AZ app highly available.'],
      whenToUse: ['Multiple microservices needing unified scheduling, scaling, and networking.'],
      whenNotToUse: ['One simple API well served by Cloud Run, ECS Fargate, or App Service.'],
      alternatives: [
        { option: 'Serverless Containers (Cloud Run / Fargate)', strengths: 'Zero node pool management', weaknesses: 'Less fine-grained kernel/DaemonSet control', bestFor: 'Lean teams running stateless APIs' },
      ],
    },
    commonMistakes: [
      { mistake: 'Assuming managed Kubernetes eliminates workload IAM, upgrade, and HA planning.', whyItHappens: 'Over-trusting the "managed" label.', howToAvoid: 'Spread Pods across AZs with topologySpreadConstraints and test cluster upgrades in staging.' },
      { mistake: 'Setting zero resource requests on production workloads.', whyItHappens: 'Skipping profiling.', howToAvoid: 'Always define realistic requests so HPA and scheduler bin-packing work properly.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which component executes containers on each worker node and reports health back to kube-apiserver?',
        options: ['etcd', 'kubelet', 'kube-scheduler', 'Ingress'],
        correctIndex: 1,
        explanation: 'kubelet is the per-node agent managing Pod lifecycles via the container runtime.',
      },
      {
        id: 'q2',
        question: 'What happens when a container exceeds its memory limit vs its CPU limit?',
        options: ['Both throttle gently', 'Memory triggers OOMKilled (exit 137); CPU throttles execution', 'Both delete the cluster', 'Neither has any effect'],
        correctIndex: 1,
        explanation: 'Memory is incompressible; CPU time slices are throttled by Linux cgroups.',
      },
    ],
    exercises: [
      {
        id: 'ex-les106-1',
        title: 'Diagnose 3 Pod failure states',
        prompt: 'Explain likely root cause for: (a) Pending, (b) ImagePullBackOff, (c) OOMKilled.',
        requirements: ['Map each state to exact component to inspect.'],
        hints: ['Use kubectl describe pod events.'],
        evaluationCriteria: ['All 3 matched cleanly.'],
        solution: '(a) Scheduler cannot fit requests/taints. (b) Wrong image tag or registry auth error. (c) Exceeded memory limit (exit 137).',
      },
    ],
    interviewConnection: {
      summary: 'Core platform and cloud-native interview question.',
      qbankSubjects: ['cloud-devops', 'distributed-systems'],
      commonPrompts: [
        'Walk through what happens when you run kubectl apply -f deployment.yaml.',
        'Explain Kubernetes requests vs limits and why CPU limits can hurt tail latency.',
      ],
      followUps: ['How does etcd consensus protect cluster state?', 'When is Cloud Run better than EKS/GKE?'],
    },
    furtherLearning: [
      { title: 'Deployments, Services, Ingress, ConfigMaps, Secrets, Probes and Helm', reason: 'Expose traffic safely and prevent restart storms.', lessonId: 'LES-107' },
    ],
    references: [
      { title: 'Kubernetes Documentation: Cluster Architecture', url: 'https://kubernetes.io/docs/concepts/architecture/', kind: 'doc', note: 'Official control plane and worker node specification.' },
      { title: 'Kubernetes Docs: Resource Management', url: 'https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/', kind: 'doc', note: 'Requests, limits, QoS classes, and OOM behavior.' },
    ],
  },
  {
    id: 'LES-107',
    domainId: 'DOM-16',
    courseId: 'CRS-26',
    moduleId: 'MOD-26-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-106'],
    relatedLessonIds: ['LES-109', 'LES-117'],
    prevLessonId: 'LES-106',
    nextLessonId: 'LES-108',
    tags: ['kubernetes', 'services', 'ingress', 'probes', 'helm'],
    title: 'Deployments, Services, Ingress, ConfigMaps, Secrets, Probes and Helm',
    summary: 'Route traffic cleanly with ClusterIP, NodePort, LoadBalancer, and Ingress; manage config vs secrets safely; prevent fleet-wide restarts by separating startup, readiness, and liveness probes; and package releases with Helm.',
    outcomePreview: 'You will configure zero-downtime Pod routing and health probes cleanly.',
    whyItMatters: 'Misconfigured liveness probes checking shared databases trigger cascading restarts across every pod simultaneously during brief DB hiccups.',
    learningObjectives: [
      'Choose among ClusterIP, NodePort, LoadBalancer, and Ingress/Gateway API for internal vs external traffic.',
      'Separate startup, readiness, and liveness probes plus preStop drain hooks to eliminate 502 deploy spikes.',
    ],
    prerequisiteReview: [
      { concept: 'Kubernetes Architecture', recap: 'Pods are ephemeral; Services give stable virtual DNS names.', lessonId: 'LES-106' },
    ],
    coreExplanation: {
      intuition: 'Readiness asks "can you serve the next customer?" Liveness asks "are you frozen and need a restart?" Never ask liveness whether the neighbor database blinked.',
      definition: 'Services abstract ephemeral Pod IPs behind stable DNS. Ingress/Gateway API terminate TLS and route L7 paths/hosts. ConfigMaps hold non-sensitive config; Secrets hold base64-encoded sensitive values requiring KMS/external encryption at rest.',
      keyTerms: [
        { term: 'ClusterIP / LoadBalancer / Ingress', meaning: 'Internal service DNS vs cloud L4 LB vs shared L7 HTTP/TLS router.' },
        { term: 'Readiness vs Liveness', meaning: 'Readiness removes from LB rotation; liveness kills and restarts the container.' },
      ],
      mechanics: [
        'Use `preStop` sleep (e.g., 5s) before shutting down listeners so LB endpoint propagation finishes without dropping 502s.',
        'Helm templates parameterize manifests per environment (dev/staging/prod) with versioned chart rollbacks.',
      ],
      internalSteps: [
        'External HTTPS -> Ingress/ALB -> ClusterIP Service -> ready Pods.',
        'Startup probe guards slow boots before liveness begins.',
        'Readiness checks critical deps; liveness checks local event-loop health only.',
        'SIGTERM flips `/readyz` to 503 and drains in-flight requests cleanly.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les107-routing',
        kind: 'architecture',
        title: 'Kubernetes Ingress -> Service -> Ready Pods',
        caption: 'Unready pods stay running without receiving traffic while recovering.',
        explanation: 'Separating readiness from liveness avoids fleet-wide restart storms.',
        items: [
          { label: 'HTTPS Client', detail: 'Public request', tone: 'default' },
          { label: 'Ingress / Gateway', detail: 'TLS + path routing', tone: 'accent' },
          { label: 'ClusterIP Service', detail: 'Only ready endpoints', tone: 'ok' },
          { label: 'Pods (v1 / v2)', detail: 'Startup/Ready/Live probes', tone: 'warn' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Stopping a 5-second DB hiccup from restarting all 40 pods',
        scenario: 'Liveness probe ran `SELECT 1` against PostgreSQL.',
        steps: [
          'Move `SELECT 1` check to `/readyz` (removes pods briefly without restarting).',
          'Keep `/livez` strictly local (returns 200 if HTTP server thread responds).',
        ],
        conclusion: 'Pods survive brief dependency blips with warm caches intact.',
      },
    ],
    codeExamples: [
      {
        title: 'Safe probe separation YAML stanza',
        language: 'yaml',
        runtimeVersion: 'Kubernetes 1.30+ (reference snippet)',
        dependencies: 'kubectl (not installed in local sandbox)',
        runCommand: 'kubectl apply -f probes.yaml --dry-run=client',
        code: `readinessProbe:
  httpGet: { path: /readyz, port: 8080 }
  periodSeconds: 5
livenessProbe:
  httpGet: { path: /livez, port: 8080 }
  periodSeconds: 10`,
        explanation: [
          'Only `/readyz` verifies dependency availability; `/livez` checks local process responsiveness only.',
        ],
        expectedOutput: 'Valid Kubernetes probe configuration separating traffic gating from restarts.',
        executionVerified: false,
      },
    ],
    practicalApplication: {
      summary: 'Core traffic routing pattern across EKS, AKS, and GKE.',
      realSystems: [
        { system: 'AWS Load Balancer Controller / GKE Gateway', howUsed: 'Provisions L7 cloud load balancers straight from Ingress/Gateway resources.' },
        { system: 'Helm Charts', howUsed: 'Standardizes reusable service templates and versioned rollbacks.' },
      ],
    },
    tradeoffs: {
      benefits: ['Clean zero-downtime rollouts and centralized TLS routing across many services.'],
      costsAndLimits: ['Plain Kubernetes Secrets are only base64-encoded unless KMS envelope encryption or External Secrets Operator is enabled.'],
      whenToUse: ['Multi-service Kubernetes deployments sharing ingress TLS and environment configs.'],
      whenNotToUse: ['Storing raw unencrypted secrets in Git repositories.'],
      alternatives: [
        { option: 'Kustomize', strengths: 'Patch-based overlays with zero template syntax', weaknesses: 'Less built-in release lifecycle tooling than Helm', bestFor: 'Simple GitOps manifest overlays' },
      ],
    },
    commonMistakes: [
      { mistake: 'Treating Kubernetes Secret base64 encoding as encryption.', whyItHappens: 'Misreading Secret terminology.', howToAvoid: 'Enable etcd encryption at rest and inject secrets via KMS/Vault/External Secrets.' },
      { mistake: 'Checking external APIs or DB inside livenessProbe.', whyItHappens: 'Reusing one `/health` handler everywhere.', howToAvoid: 'Split `/livez` and `/readyz`.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which probe removes a Pod from Service load balancing WITHOUT restarting it?',
        options: ['livenessProbe', 'readinessProbe', 'startupProbe', 'preStop'],
        correctIndex: 1,
        explanation: 'Readiness gates traffic endpoints while letting the container recover calmly.',
      },
      {
        id: 'q2',
        question: 'Are default base64-encoded Kubernetes Secrets encrypted in Git?',
        options: ['Yes AES-256', 'No, base64 is reversible encoding only', 'Yes if in default namespace', 'Yes with Helm'],
        correctIndex: 1,
        explanation: 'Never commit raw Kubernetes Secret YAML with real credentials to Git.',
      },
    ],
    exercises: [
      {
        id: 'ex-les107-1',
        title: 'Choose Service type for 3 endpoints',
        prompt: 'Select ClusterIP, LoadBalancer, or Ingress for: (a) internal billing gRPC, (b) 10 public HTTP microservices sharing 1 domain, (c) single public TCP broker.',
        requirements: ['Justify cost and TLS termination.'],
        hints: ['Sharing one L7 LB via Ingress avoids paying for 10 LBs.'],
        evaluationCriteria: ['All 3 matched accurately.'],
        solution: '(a) ClusterIP. (b) Ingress/Gateway L7 router. (c) LoadBalancer (L4 TCP).',
      },
    ],
    interviewConnection: {
      summary: 'High-frequency Kubernetes operations interview question.',
      qbankSubjects: ['cloud-devops', 'web-backend'],
      commonPrompts: [
        'Explain liveness vs readiness vs startup probes and cascading outage failure.',
        'Why do Kubernetes Secrets still require external secrets management?',
      ],
      followUps: ['How does preStop prevent deploy 502s?', 'Helm vs Kustomize trade-offs?'],
    },
    furtherLearning: [
      { title: 'Infrastructure as Code (Terraform), State Locking and GitOps', reason: 'Automate clusters and cloud infra reproducibly without console drift.', lessonId: 'LES-108' },
    ],
    references: [
      { title: 'Kubernetes Docs: Liveness, Readiness & Startup Probes', url: 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/', kind: 'doc', note: 'Official probe configuration guide.' },
      { title: 'Kubernetes Docs: Services & Ingress', url: 'https://kubernetes.io/docs/concepts/services-networking/ingress/', kind: 'doc', note: 'Official service discovery and L7 routing docs.' },
    ],
  },
];
