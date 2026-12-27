export const SIMULATION_LABEL =
  'Educational simulation. This page does not run Docker, Kubernetes, Terraform, or any cloud account.';

export const PRICE_LABEL =
  'Costs use learner-supplied hypothetical prices. They are not current vendor quotes.';

export const CLOUD_JOURNEY = [
  'Application',
  'Container and image',
  'Registry',
  'Orchestration',
  'Networking and storage',
  'Deployment and GitOps',
  'Observability and reliability',
] as const;

export const CLOUD_FUNDAMENTALS = [
  {
    title: 'What cloud computing is',
    body: 'Cloud computing rents compute, storage, networking, and managed services from a provider or a private platform. Teams pay for capacity they can create and destroy through APIs instead of waiting for a physical data center order.',
  },
  {
    title: 'Service models',
    body: 'IaaS gives virtual machines, disks, and networks. PaaS gives a managed runtime. SaaS gives a finished application. The customer still owns identity, data, and configuration even when the provider runs more of the stack.',
  },
  {
    title: 'Public, private, hybrid, and multi-cloud',
    body: 'Public cloud is shared provider infrastructure. Private cloud is dedicated. Hybrid connects both. Multi-cloud uses more than one provider. Extra providers raise operational cost, identity complexity, and data gravity.',
  },
  {
    title: 'Regions, zones, and edge',
    body: 'A region is a geographic area. An availability zone is an isolated failure domain inside a region. Edge locations sit closer to users for cache and DNS. Multi-AZ is not the same as multi-region disaster recovery.',
  },
  {
    title: 'Shared responsibility',
    body: 'The provider secures the facilities, hardware, and hypervisor. The customer still secures identities, network policy, data, images, and application code. Managed services move more work to the provider, not all of it.',
  },
  {
    title: 'Elasticity, availability, and fault tolerance',
    body: 'Scalability grows capacity. Elasticity grows and shrinks it with demand. High availability keeps a service usable through common failures. Fault tolerance continues through a component failure without a visible outage.',
  },
];

export const CLOUD_PATHS = [
  { level: 'Beginner', items: ['Cloud fundamentals', 'Virtualization', 'Containers', 'Docker', 'Basic networking'] },
  { level: 'Intermediate', items: ['Docker Compose', 'Kubernetes', 'Workloads', 'Services', 'Storage', 'Helm'] },
  { level: 'Advanced', items: ['Terraform', 'Infrastructure as Code', 'GitOps', 'CI/CD', 'Platform engineering', 'Service mesh'] },
  { level: 'Expert', items: ['Multi-cloud architecture', 'Kubernetes platform design', 'Cloud security', 'FinOps', 'Disaster recovery'] },
];

export const RELATED_LINKS = {
  lessons: ['LES-042', 'LES-102', 'LES-103', 'LES-104', 'LES-105', 'LES-106', 'LES-107', 'LES-108', 'LES-109', 'LES-113', 'LES-117', 'LES-118'],
  labs: ['docker-layers-cgroups', 'k8s-ops-rbac', 'iac-ansible-gitops', 'supply-chain-dora'],
  cases: ['ecs-cloud-ecommerce', 'ecs-k8s-microservices', 'ecs-gitops-delivery', 'ecs-idp-platform', 'ecs-multiregion-api'],
};

export const VM_CONTAINER_ROWS = [
  { dimension: 'Operating system overhead', vm: 'Each VM has a guest kernel and OS', container: 'Containers share the host kernel' },
  { dimension: 'Isolation', vm: 'Hardware virtualization plus a guest OS', container: 'Namespaces and cgroups on one kernel' },
  { dimension: 'Resource usage', vm: 'Higher idle memory and disk', container: 'Lower idle cost, denser packing' },
  { dimension: 'Startup', vm: 'Seconds to minutes while the guest boots', container: 'Usually much faster process start' },
  { dimension: 'Portability', vm: 'Portable at the machine image level', container: 'Portable at the image and runtime level, still bound to a compatible kernel' },
  { dimension: 'Security boundary', vm: 'Stronger default isolation', container: 'Weaker if a kernel bug or privileged container is present' },
];

export const DOCKERFILE_EXAMPLE = `FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 3000
CMD ["npm", "start"]`;

export const DOCKERFILE_NOTES = [
  { instruction: 'FROM node:22-alpine', note: 'Chooses a smaller base than a full Debian image. Pin a digest in production.' },
  { instruction: 'WORKDIR /app', note: 'Sets the working directory for later instructions.' },
  { instruction: 'COPY package*.json ./', note: 'Copies dependency manifests first so later source edits can reuse the install layer.' },
  { instruction: 'RUN npm ci', note: 'Installs exact lockfile versions. Cache this layer until the lockfile changes.' },
  { instruction: 'COPY . .', note: 'Copies application source after dependencies. A .dockerignore file should omit secrets and node_modules.' },
  { instruction: 'EXPOSE 3000', note: 'Documents the container port. It does not publish the port on the host by itself.' },
  { instruction: 'CMD ["npm", "start"]', note: 'Default process. Production images often run the Node binary directly and as a non-root user.' },
];

export const PRODUCTION_DOCKER_IMPROVEMENTS = [
  'Use a multi-stage build so compilers and test tools stay out of the runtime image.',
  'Run as a non-root user and consider a read-only root filesystem.',
  'Add a HEALTHCHECK only if the orchestrator does not already probe the process.',
  'Set CPU and memory limits at run time.',
  'Do not bake secrets into layers. Inject them at runtime from a secret store.',
];

export const COMPOSE_STACK = {
  services: [
    { name: 'frontend', dependsOn: ['api'], ports: ['8080:80'], network: 'edge' },
    { name: 'api', dependsOn: ['postgres', 'redis'], ports: [], network: 'app' },
    { name: 'postgres', dependsOn: [], ports: [], network: 'app', volume: 'pgdata' },
    { name: 'redis', dependsOn: [], ports: [], network: 'app' },
  ],
  notes: [
    'Service names are DNS names on the Compose network.',
    'Only frontend publishes a host port in this teaching stack.',
    'postgres keeps data in a named volume. A container restart does not delete that volume.',
    'depends_on without a health condition does not wait for the database to accept queries.',
  ],
};

export const IMAGE_REVIEW_CASES = [
  {
    id: 'img-root-secret',
    title: 'Root user and a baked secret',
    dockerfile: 'FROM node:22\nENV API_KEY=placeholder-not-a-real-key\nCOPY . .\nCMD ["node", "server.js"]',
    findings: ['Runs as root by default', 'Secret-like value is stored in an image layer', 'Full node:22 image is larger than needed', 'No lockfile install step'],
  },
  {
    id: 'img-latest',
    title: 'Mutable latest tag',
    dockerfile: 'FROM python:latest\nCOPY . /app\nRUN pip install -r /app/requirements.txt\nCMD ["python", "/app/app.py"]',
    findings: ['latest can change under the same tag', 'Source copy before install busts the dependency cache', 'No non-root user'],
  },
  {
    id: 'img-good',
    title: 'Hardened multi-stage sketch',
    dockerfile: 'FROM node:22-alpine AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\nFROM node:22-alpine\nUSER node\nCOPY --from=build /app/dist ./dist\nCMD ["node", "dist/server.js"]',
    findings: ['Build tools stay in the first stage', 'Runtime uses a non-root user', 'Still pin a digest and scan before release. This page does not run a scanner.'],
  },
];

export const K8S_CONTROL_PLANE = [
  { name: 'API server', role: 'Accepts and validates resource requests. It is the only component that talks to etcd in the usual design.' },
  { name: 'etcd', role: 'Stores cluster desired state and status. Loss of quorum stops safe writes.' },
  { name: 'Scheduler', role: 'Assigns unscheduled pods to nodes using requests, taints, affinity, and remaining capacity.' },
  { name: 'Controller manager', role: 'Runs reconciliation loops that move actual state toward desired state.' },
  { name: 'Kubelet', role: 'Runs on each worker and starts containers for pods assigned to that node.' },
  { name: 'Container runtime', role: 'Pulls images and runs containers. Kubernetes talks to it through CRI.' },
];

export const WORKLOAD_TYPES = [
  { name: 'Pod', use: 'Smallest schedulable unit. Usually created by a controller, not by hand.' },
  { name: 'ReplicaSet', use: 'Keeps a replica count. Deployments usually own ReplicaSets.' },
  { name: 'Deployment', use: 'Stateless replicas with rolling updates and history.' },
  { name: 'StatefulSet', use: 'Stable names, ordered rollout, and sticky storage.' },
  { name: 'DaemonSet', use: 'One pod per selected node, such as a log agent.' },
  { name: 'Job', use: 'Runs work to completion.' },
  { name: 'CronJob', use: 'Creates Jobs on a schedule.' },
];

export const HELM_WALKTHROUGH = {
  chart: 'web-app',
  values: { replicaCount: 2, image: 'example.local/web:1.4.0', servicePort: 80 },
  template: 'kind: Deployment\nmetadata:\n  name: {{ .Release.Name }}-web\nspec:\n  replicas: {{ .Values.replicaCount }}\n  template:\n    spec:\n      containers:\n        - name: web\n          image: {{ .Values.image }}',
  rendered: 'kind: Deployment\nmetadata:\n  name: shop-web\nspec:\n  replicas: 2\n  template:\n    spec:\n      containers:\n        - name: web\n          image: example.local/web:1.4.0',
};

export const TROUBLESHOOT_SCENARIOS = [
  {
    id: 'crashloop',
    title: 'Scenario A: CrashLoopBackOff',
    symptoms: 'New pods restart repeatedly. Ready replicas stay at 0.',
    evidence: ['Last state: Error', 'Logs: missing DATABASE_URL', 'Restart count rising'],
    question: 'What should you inspect first?',
    expected: 'application logs and environment configuration',
    causes: ['Application crash on boot', 'Missing required environment variable', 'Dependency not reachable'],
    resolution: 'Add the missing configuration from a ConfigMap or Secret, then confirm the process stays up.',
    verification: 'The pod stays Running and the restart count stops increasing.',
    explanation: 'CrashLoopBackOff means the container starts and then exits. Logs and recent events usually show whether the process crashed or a probe killed it.',
  },
  {
    id: 'imagepull',
    title: 'Scenario B: ImagePullBackOff',
    symptoms: 'Pods never start. Events show image pull failures.',
    evidence: ['Failed to pull image example.local/web:missing', 'repository does not exist or no pull access'],
    question: 'Which fields should you check first?',
    expected: 'image name tag and pull secret',
    causes: ['Wrong image name or tag', 'Private registry without credentials', 'Pull policy that cannot find the tag'],
    resolution: 'Correct the image reference and attach a valid imagePullSecret. Do not use a real password in this lab.',
    verification: 'The event stream shows a successful pull and the container starts.',
    explanation: 'The kubelet cannot start a container until the runtime has the image. Authentication and the exact tag both matter.',
  },
  {
    id: 'pending',
    title: 'Scenario C: Pending pods',
    symptoms: 'Pods stay Pending. No node is assigned.',
    evidence: ['Insufficient cpu', 'Node taint dedicated=batch:NoSchedule', 'Pod has no matching toleration'],
    question: 'Why is the pod still Pending?',
    expected: 'requests exceed free capacity or a taint is not tolerated',
    causes: ['CPU or memory requests too large', 'Taint without toleration', 'Affinity rule with no matching node'],
    resolution: 'Lower requests, add a matching toleration, or add capacity. Do not delete random pods to hide the schedule failure.',
    verification: 'The scheduler binds the pod and the phase becomes Running.',
    explanation: 'Pending often means the scheduler cannot find a feasible node. Requests, taints, and affinity are the usual constraints.',
  },
  {
    id: 'service',
    title: 'Scenario D: Service connectivity failure',
    symptoms: 'Clients time out. Pods look Running.',
    evidence: ['Service selector app=web', 'Pod label app=frontend', 'Endpoints list is empty'],
    question: 'Why is the Service empty?',
    expected: 'selector does not match pod labels',
    causes: ['Selector mismatch', 'Wrong targetPort', 'NetworkPolicy drop', 'DNS name typo'],
    resolution: 'Align the Service selector with the pod labels and confirm the target port.',
    verification: 'Endpoints list the ready pods and a test request succeeds.',
    explanation: 'A Service is a stable virtual IP and DNS name. It only forwards to pods whose labels match the selector and whose readiness is true.',
  },
  {
    id: 'oom',
    title: 'Scenario E: OOMKilled',
    symptoms: 'Pods restart. Last state is OOMKilled.',
    evidence: ['memory limit 128Mi', 'working set crossed the limit', 'no memory request change in the last deploy'],
    question: 'What does OOMKilled mean here?',
    expected: 'the container exceeded its memory limit',
    causes: ['Limit too low', 'Memory leak', 'Cache with no bound'],
    resolution: 'Measure usage, fix unbounded caches, then set a request and limit that match the workload.',
    verification: 'The container stays under the limit and restarts stop.',
    explanation: 'A memory limit is a hard ceiling. The kernel OOM killer stops the container when usage crosses that ceiling.',
  },
  {
    id: 'rollout',
    title: 'Scenario F: Failed Deployment',
    symptoms: 'A rollout stalls. Old pods still serve traffic.',
    evidence: ['new ReplicaSet not ready', 'readiness probe GET /ready returns 500', 'image tag changed'],
    question: 'Why did the rollout stop?',
    expected: 'new pods never became ready',
    causes: ['Broken readiness probe', 'Bad image', 'Missing config'],
    resolution: 'Inspect the new pods, fix the probe or image, or roll back to the previous revision.',
    verification: 'The new ReplicaSet becomes ready and the old one scales down.',
    explanation: 'A Deployment waits for new pods to become ready. If they never do, the rollout pauses and the previous revision can keep serving.',
  },
] as const;

export const MULTI_CLOUD_MAP = [
  { category: 'Virtual machines', aws: 'EC2', azure: 'Virtual Machines', gcp: 'Compute Engine' },
  { category: 'Managed Kubernetes', aws: 'EKS', azure: 'AKS', gcp: 'GKE' },
  { category: 'Object storage', aws: 'S3', azure: 'Blob Storage', gcp: 'Cloud Storage' },
  { category: 'Managed relational database', aws: 'RDS', azure: 'Azure SQL / Database', gcp: 'Cloud SQL' },
  { category: 'Identity', aws: 'IAM', azure: 'Entra ID / RBAC', gcp: 'Cloud IAM' },
];

export const MODULE_NOTES = [
  { id: 'iac', body: 'Infrastructure as Code stores desired infrastructure in versioned files. A plan shows the change. Apply is a real mutation and is not executed in this app.' },
  { id: 'ansible', body: 'Configuration management changes software and files on machines that already exist. Provisioning creates the machines and networks. Ansible aims to be idempotent: a second run should report no change when the host already matches.' },
  { id: 'gitops', body: 'GitOps keeps desired cluster state in Git. A controller pulls that state and reconciles drift. This lab models that loop. It does not run Argo CD or Flux.' },
  { id: 'mesh', body: 'A service mesh adds identity, mTLS, retries, and traffic policy, usually through a sidecar or a node proxy. It helps many services. It is extra cost and failure surface when a team has only a few services.' },
  { id: 'platform', body: 'Platform engineering builds an internal product for developers: golden paths, templates, and self-service. It is not a ticket queue with a nicer portal, and it is not a second copy of the Step 37 developer portal.' },
];
