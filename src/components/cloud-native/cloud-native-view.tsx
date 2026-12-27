import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import {
  CLOUD_FUNDAMENTALS,
  CLOUD_JOURNEY,
  CLOUD_PATHS,
  COMPOSE_STACK,
  DOCKERFILE_EXAMPLE,
  DOCKERFILE_NOTES,
  HELM_WALKTHROUGH,
  IMAGE_REVIEW_CASES,
  K8S_CONTROL_PLANE,
  MODULE_NOTES,
  MULTI_CLOUD_MAP,
  PRICE_LABEL,
  PRODUCTION_DOCKER_IMPROVEMENTS,
  RELATED_LINKS,
  SIMULATION_LABEL,
  TROUBLESHOOT_SCENARIOS,
  VM_CONTAINER_ROWS,
  WORKLOAD_TYPES,
  bindStorage,
  detectTerraformDrift,
  estimateFinOps,
  evaluateComposeStack,
  evaluateDisasterRecovery,
  inspectDockerRuntime,
  inspectPipeline,
  investigateScenario,
  layerCache,
  loadCloudNativeProgress,
  masteryFromCloudNative,
  parseDockerfile,
  planTerraform,
  reconcileGitOps,
  renderHelmValues,
  reviewCloudSecurity,
  reviewConfig,
  reviewImage,
  runConfigManagement,
  saveCloudNativeProgress,
  scaleHpa,
  scorePlatformDesign,
  simulateMesh,
  simulateScheduling,
  simulateWorkload,
  traceServiceTraffic,
  type CloudNativeProgress,
} from '@/domain/cloud-native';

const SECTIONS = [
  'Learn',
  'Architecture',
  'Virtualization',
  'Docker',
  'Compose',
  'Images',
  'Kubernetes',
  'Workloads',
  'Network',
  'Storage',
  'Config',
  'Helm',
  'Scheduling',
  'Troubleshoot',
  'IaC',
  'Terraform',
  'Ansible',
  'GitOps',
  'CI/CD',
  'Platform',
  'Mesh',
  'Security',
  'Multi-cloud',
  'FinOps',
  'Recovery',
  'Paths',
] as const;

type Section = (typeof SECTIONS)[number];

const selectClass =
  'h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm';

function markLab(progress: CloudNativeProgress, id: string): CloudNativeProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function CloudNativeView({
  onOpenLesson,
  onOpenLab,
  onOpenCase,
  onOpenStudio,
  onOpenSre,
  onOpenPlayground,
  onOpenPractices,
  onOpenDevelopers,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: () => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenSre: () => void;
  onOpenPlayground: () => void;
  onOpenPractices: () => void;
  onOpenDevelopers: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [progress, setProgress] = useState<CloudNativeProgress>(() => loadCloudNativeProgress());
  const mastery = masteryFromCloudNative(progress);

  const persist = (next: CloudNativeProgress) => {
    setProgress(next);
    saveCloudNativeProgress(next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Cloud native engineering</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Package, deploy, network, secure, and recover cloud workloads. Simulations are educational.
              They do not run Docker, Kubernetes, Terraform, or a cloud account.
            </p>
          </div>
          <Badge tone="neutral">Local progress {mastery.score}/{mastery.max}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Cloud native sections">
          {SECTIONS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={section === item}
              onClick={() => setSection(item)}
              className={`pressable rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium ${
                section === item
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-4 text-sm">
          {section === 'Learn' ? (
            <LearnSection
              onOpenLesson={onOpenLesson}
              onOpenLab={onOpenLab}
              onOpenCurriculum={onOpenCurriculum}
              onOpenStudio={onOpenStudio}
              onOpenCase={onOpenCase}
              onOpenSre={onOpenSre}
              onOpenPlayground={onOpenPlayground}
              onOpenInterviews={onOpenInterviews}
            />
          ) : null}
          {section === 'Architecture' ? <ArchitectureSection onOpenPlayground={onOpenPlayground} /> : null}
          {section === 'Virtualization' ? <VirtualizationSection /> : null}
          {section === 'Docker' ? (
            <DockerSection
              onComplete={() => persist({ ...markLab(progress, 'docker'), dockerReviewed: true })}
            />
          ) : null}
          {section === 'Compose' ? <ComposeSection onComplete={() => persist(markLab(progress, 'compose'))} /> : null}
          {section === 'Images' ? <ImagesSection onComplete={() => persist(markLab(progress, 'images'))} /> : null}
          {section === 'Kubernetes' ? <KubernetesSection onOpenLesson={onOpenLesson} /> : null}
          {section === 'Workloads' ? <WorkloadsSection onComplete={() => persist(markLab(progress, 'workloads'))} /> : null}
          {section === 'Network' ? <NetworkSection onComplete={() => persist(markLab(progress, 'network'))} /> : null}
          {section === 'Storage' ? <StorageSection onComplete={() => persist(markLab(progress, 'storage'))} /> : null}
          {section === 'Config' ? <ConfigSection onComplete={() => persist(markLab(progress, 'config'))} /> : null}
          {section === 'Helm' ? <HelmSection onComplete={() => persist(markLab(progress, 'helm'))} /> : null}
          {section === 'Scheduling' ? <SchedulingSection onComplete={() => persist(markLab(progress, 'scheduling'))} /> : null}
          {section === 'Troubleshoot' ? (
            <TroubleshootSection
              onComplete={() => persist({ ...markLab(progress, 'troubleshoot'), clusterInvestigated: true })}
            />
          ) : null}
          {section === 'IaC' ? <IacSection /> : null}
          {section === 'Terraform' ? (
            <TerraformSection
              onComplete={() => persist({ ...markLab(progress, 'terraform'), terraformPlanned: true })}
            />
          ) : null}
          {section === 'Ansible' ? <AnsibleSection onComplete={() => persist(markLab(progress, 'ansible'))} /> : null}
          {section === 'GitOps' ? (
            <GitOpsSection
              onComplete={() => persist({ ...markLab(progress, 'gitops'), gitopsReconciled: true })}
            />
          ) : null}
          {section === 'CI/CD' ? <CicdSection onOpenPractices={onOpenPractices} onComplete={() => persist(markLab(progress, 'cicd'))} /> : null}
          {section === 'Platform' ? <PlatformSection onOpenDevelopers={onOpenDevelopers} onComplete={() => persist(markLab(progress, 'platform'))} /> : null}
          {section === 'Mesh' ? <MeshSection onComplete={() => persist(markLab(progress, 'mesh'))} /> : null}
          {section === 'Security' ? <SecuritySection onComplete={() => persist(markLab(progress, 'security'))} /> : null}
          {section === 'Multi-cloud' ? <MultiCloudSection /> : null}
          {section === 'FinOps' ? <FinOpsSection onComplete={() => persist(markLab(progress, 'finops'))} /> : null}
          {section === 'Recovery' ? <RecoverySection onOpenSre={onOpenSre} onComplete={() => persist(markLab(progress, 'recovery'))} /> : null}
          {section === 'Paths' ? <PathsSection onOpenLesson={onOpenLesson} onOpenStudio={onOpenStudio} /> : null}
        </div>
      </div>
    </div>
  );
}

function LearnSection({
  onOpenLesson,
  onOpenLab,
  onOpenCurriculum,
  onOpenStudio,
  onOpenCase,
  onOpenSre,
  onOpenPlayground,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: () => void;
  onOpenCurriculum: () => void;
  onOpenStudio: () => void;
  onOpenCase: (caseId: string) => void;
  onOpenSre: () => void;
  onOpenPlayground: () => void;
  onOpenInterviews: () => void;
}) {
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Infrastructure lifecycle</h2>
        <p className="mt-2 text-[var(--text-secondary)]">{SIMULATION_LABEL}</p>
        <ol className="mt-3 list-decimal space-y-1 pl-5">
          {CLOUD_JOURNEY.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>
      <section className="grid gap-3 md:grid-cols-2">
        {CLOUD_FUNDAMENTALS.map((item) => (
          <article key={item.title} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h3 className="font-semibold">{item.title}</h3>
            <p className="mt-2 text-[var(--text-secondary)]">{item.body}</p>
          </article>
        ))}
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Reuse existing lessons and labs</h2>
        <p className="mt-2 text-[var(--text-secondary)]">
          Canonical cloud, container, Kubernetes, IaC, reliability, and infrastructure security lessons stay in Curriculum.
          This route connects them. It does not replace them.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {RELATED_LINKS.lessons.map((id) => (
            <Button key={id} size="sm" variant="secondary" onClick={() => onOpenLesson(id)}>
              {id}
            </Button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={onOpenCurriculum}>Open curriculum</Button>
          <Button size="sm" variant="secondary" onClick={onOpenLab}>Open Docker lab</Button>
          <Button size="sm" variant="secondary" onClick={onOpenPlayground}>Open architecture workbench</Button>
          <Button size="sm" variant="secondary" onClick={onOpenSre}>Open SRE operations</Button>
          <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Project Studio</Button>
          <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Open interview prep</Button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {RELATED_LINKS.cases.map((id) => (
            <Button key={id} size="sm" variant="ghost" onClick={() => onOpenCase(id)}>
              {id}
            </Button>
          ))}
        </div>
      </section>
    </>
  );
}

function ArchitectureSection({ onOpenPlayground }: { onOpenPlayground: () => void }) {
  const [workload, setWorkload] = useState('small-web');
  const designs: Record<string, string[]> = {
    'small-web': ['One region, two zones', 'Managed database', 'Object storage for assets', 'Simple load balancer'],
    'high-traffic-api': ['Autoscaling API tier', 'Cache', 'Read replicas', 'Rate limits at the edge'],
    ecommerce: ['CDN and storefront', 'Checkout service', 'Payment boundary', 'Inventory database with backups'],
    'global-cdn': ['Origin in one or two regions', 'Edge cache', 'Signed URLs for private assets'],
    analytics: ['Ingest queue', 'Stream processors', 'Warehouse', 'Separate serving store'],
    inference: ['Gateway and auth', 'Model workers', 'Queue and budget', 'Synthetic telemetry'],
  };
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Cloud architecture exercise</h2>
      <p className="mt-2 text-[var(--text-secondary)]">
        Choose a workload and review a teaching sketch. Then open the existing Architecture Workbench to draw it.
        This page does not add a second editor.
      </p>
      <Field label="Workload">
        <select className={selectClass} value={workload} onChange={(event) => setWorkload(event.target.value)}>
          <option value="small-web">Small web application</option>
          <option value="high-traffic-api">High-traffic API</option>
          <option value="ecommerce">Distributed e-commerce platform</option>
          <option value="global-cdn">Global content delivery</option>
          <option value="analytics">Real-time analytics</option>
          <option value="inference">AI inference service</option>
        </select>
      </Field>
      <ul className="mt-3 list-disc space-y-1 pl-5">
        {(designs[workload] ?? []).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <Button className="mt-3" size="sm" onClick={onOpenPlayground}>Open architecture workbench</Button>
    </section>
  );
}

function VirtualizationSection() {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Virtual machines and containers</h2>
      <p className="mt-2 text-[var(--text-secondary)]">
        A Type 1 hypervisor runs on hardware. A Type 2 hypervisor runs on a host OS. Containers isolate processes with
        namespaces and cgroups. They share the host kernel, so they are not equivalent to full virtual machines.
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border-subtle)]">
              <th className="py-2 pr-3">Dimension</th>
              <th className="py-2 pr-3">Virtual machine</th>
              <th className="py-2">Container</th>
            </tr>
          </thead>
          <tbody>
            {VM_CONTAINER_ROWS.map((row) => (
              <tr key={row.dimension} className="border-b border-[var(--border-subtle)]">
                <td className="py-2 pr-3 font-medium">{row.dimension}</td>
                <td className="py-2 pr-3">{row.vm}</td>
                <td className="py-2">{row.container}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function DockerSection({ onComplete }: { onComplete: () => void }) {
  const [text, setText] = useState(DOCKERFILE_EXAMPLE);
  const [hostPort, setHostPort] = useState(8080);
  const [memoryMi, setMemoryMi] = useState(256);
  const parsed = useMemo(() => parseDockerfile(text), [text]);
  const runtime = inspectDockerRuntime({ hostPort, containerPort: 3000, volume: 'app-data:/data', memoryMi, network: 'bridge' });
  const cache = layerCache([
    { name: 'FROM', changed: false },
    { name: 'COPY package', changed: false },
    { name: 'RUN npm ci', changed: false },
    { name: 'COPY source', changed: true },
  ]);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Docker engineering lab</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{SIMULATION_LABEL}</p>
      <Field label="Dockerfile">
        <textarea
          className="min-h-[160px] w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 font-mono text-xs"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </Field>
      <ul className="mt-3 space-y-1">
        {DOCKERFILE_NOTES.map((item) => (
          <li key={item.instruction}><span className="font-mono text-xs">{item.instruction}</span>: {item.note}</li>
        ))}
      </ul>
      <p className="mt-3 font-medium">Parsed instructions: {parsed.instructions.map((item) => item.instruction).join(', ')}</p>
      <ul className="mt-2 list-disc pl-5 text-[var(--text-secondary)]">
        {parsed.findings.map((item) => <li key={item}>{item}</li>)}
        {PRODUCTION_DOCKER_IMPROVEMENTS.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label="Host port">
          <Input type="number" value={hostPort} onChange={(event) => setHostPort(Number(event.target.value))} />
        </Field>
        <Field label="Memory limit Mi">
          <Input type="number" value={memoryMi} onChange={(event) => setMemoryMi(Number(event.target.value))} />
        </Field>
      </div>
      <p className="mt-2">Port mapping {runtime.portMapping}. Volume {runtime.volumeMount}. Network {runtime.network}. Limit {runtime.memoryLimitMi} Mi.</p>
      <p className="mt-1 text-[var(--text-secondary)]">Layer cache: {cache.layers.map((item) => `${item.name} ${item.status}`).join(', ')}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record Docker review</Button>
    </section>
  );
}

function ComposeSection({ onComplete }: { onComplete: () => void }) {
  const stack = evaluateComposeStack(8080);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Compose multi-container exercise</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{stack.label}</p>
      <p className="mt-2">Flow: frontend to API to PostgreSQL and Redis.</p>
      <ul className="mt-3 list-disc pl-5">
        {stack.services.map((service) => (
          <li key={service.name}>
            {service.name} depends on {service.dependsOn.join(', ') || 'nothing'} on network {service.network}
          </li>
        ))}
      </ul>
      <ul className="mt-3 list-disc pl-5 text-[var(--text-secondary)]">
        {COMPOSE_STACK.notes.map((note) => <li key={note}>{note}</li>)}
      </ul>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record Compose review</Button>
    </section>
  );
}

function ImagesSection({ onComplete }: { onComplete: () => void }) {
  const [id, setId] = useState(IMAGE_REVIEW_CASES[0].id);
  const selected = IMAGE_REVIEW_CASES.find((item) => item.id === id) ?? IMAGE_REVIEW_CASES[0];
  const review = reviewImage(selected.dockerfile);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Image review challenge</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{review.note}</p>
      <Field label="Image case">
        <select className={selectClass} value={id} onChange={(event) => setId(event.target.value)}>
          {IMAGE_REVIEW_CASES.map((item) => (
            <option key={item.id} value={item.id}>{item.title}</option>
          ))}
        </select>
      </Field>
      <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-3 font-mono text-xs">{selected.dockerfile}</pre>
      <ul className="mt-3 list-disc pl-5">
        {selected.findings.map((item) => <li key={item}>{item}</li>)}
        {review.findings.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record image review</Button>
    </section>
  );
}

function KubernetesSection({ onOpenLesson }: { onOpenLesson: (id: string) => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Kubernetes control plane</h2>
      <p className="mt-2 text-[var(--text-secondary)]">
        Kubernetes stores desired state and runs reconciliation loops until actual state matches. No cluster is running in this app.
      </p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {K8S_CONTROL_PLANE.map((item) => (
          <article key={item.name} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
            <h3 className="font-semibold">{item.name}</h3>
            <p className="mt-1 text-[var(--text-secondary)]">{item.role}</p>
          </article>
        ))}
      </div>
      <Button className="mt-3" size="sm" variant="secondary" onClick={() => onOpenLesson('LES-106')}>Open LES-106</Button>
    </section>
  );
}

function WorkloadsSection({ onComplete }: { onComplete: () => void }) {
  const [kind, setKind] = useState<'Deployment' | 'StatefulSet'>('Deployment');
  const [replicas, setReplicas] = useState(3);
  const [failed, setFailed] = useState(1);
  const [readyProbe, setReadyProbe] = useState(true);
  const result = simulateWorkload({ kind, replicas, failed, readyProbe, liveProbe: true });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Workload simulator</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{result.label} No cluster is running.</p>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <Field label="Workload">
          <select className={selectClass} value={kind} onChange={(event) => setKind(event.target.value as 'Deployment' | 'StatefulSet')}>
            <option>Deployment</option>
            <option>StatefulSet</option>
          </select>
        </Field>
        <Field label="Replicas">
          <Input type="number" value={replicas} onChange={(event) => setReplicas(Number(event.target.value))} />
        </Field>
        <Field label="Failed pods">
          <Input type="number" value={failed} onChange={(event) => setFailed(Number(event.target.value))} />
        </Field>
      </div>
      <label className="mt-3 flex items-center gap-2">
        <input type="checkbox" checked={readyProbe} onChange={(event) => setReadyProbe(event.target.checked)} />
        Readiness probe succeeds
      </label>
      <p className="mt-2">Ready {result.ready} of {result.desired}. {result.note}</p>
      <ul className="mt-2 list-disc pl-5">
        {result.pods.map((pod) => (
          <li key={pod.name}>{pod.name} node {pod.node ?? 'unscheduled'} ready {String(pod.ready)} restarts {pod.restarts}</li>
        ))}
      </ul>
      <ul className="mt-3 list-disc pl-5 text-[var(--text-secondary)]">
        {WORKLOAD_TYPES.map((item) => <li key={item.name}>{item.name}: {item.use}</li>)}
      </ul>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record workload lab</Button>
    </section>
  );
}

function NetworkSection({ onComplete }: { onComplete: () => void }) {
  const [selector, setSelector] = useState('web');
  const [label, setLabel] = useState('web');
  const [policy, setPolicy] = useState(true);
  const trace = traceServiceTraffic({ selector, podLabel: label, servicePort: 80, targetPort: 8080, policyAllows: policy });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Service traffic trace</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{trace.hops.join(' to ')}</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label="Service selector">
          <Input value={selector} onChange={(event) => setSelector(event.target.value)} />
        </Field>
        <Field label="Pod label">
          <Input value={label} onChange={(event) => setLabel(event.target.value)} />
        </Field>
      </div>
      <label className="mt-3 flex items-center gap-2">
        <input type="checkbox" checked={policy} onChange={(event) => setPolicy(event.target.checked)} />
        NetworkPolicy allows the path
      </label>
      <p className="mt-2">{trace.reason}</p>
      <p className="mt-1 text-[var(--text-secondary)]">
        ClusterIP is internal. NodePort opens a node port. LoadBalancer asks the platform for an external address.
        A headless Service returns pod DNS instead of one virtual IP. Ingress and Gateway terminate HTTP and can terminate TLS.
      </p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record network lab</Button>
    </section>
  );
}

function StorageSection({ onComplete }: { onComplete: () => void }) {
  const [requested, setRequested] = useState(10);
  const result = bindStorage({ claim: 'data-db-0', volume: 'pv-1', capacityGi: 20, requestedGi: requested, accessMode: 'ReadWriteOnce' });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Persistent storage exercise</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{result.label}</p>
      <Field label="Requested Gi">
        <Input type="number" value={requested} onChange={(event) => setRequested(Number(event.target.value))} />
      </Field>
      <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-3 font-mono text-xs">{`apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data-db-0
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: ${requested}Gi`}</pre>
      <p className="mt-2">{result.note}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record storage lab</Button>
    </section>
  );
}

function ConfigSection({ onComplete }: { onComplete: () => void }) {
  const [secretInImage, setSecretInImage] = useState(true);
  const [wildcard, setWildcard] = useState(true);
  const review = reviewConfig({ secretInImage, rbacWildcard: wildcard, secretMountedAsEnv: true });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Configuration and Secret review</h2>
      <p className="mt-2 text-[var(--text-secondary)]">Examples use placeholders only. No real credentials are included.</p>
      <label className="mt-3 flex items-center gap-2">
        <input type="checkbox" checked={secretInImage} onChange={(event) => setSecretInImage(event.target.checked)} />
        Secret baked into the image
      </label>
      <label className="mt-2 flex items-center gap-2">
        <input type="checkbox" checked={wildcard} onChange={(event) => setWildcard(event.target.checked)} />
        Wildcard RBAC
      </label>
      <ul className="mt-3 list-disc pl-5">
        {review.findings.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record config review</Button>
    </section>
  );
}

function HelmSection({ onComplete }: { onComplete: () => void }) {
  const [replicas, setReplicas] = useState(HELM_WALKTHROUGH.values.replicaCount);
  const rendered = renderHelmValues('shop', replicas, HELM_WALKTHROUGH.values.image);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Helm chart walkthrough</h2>
      <p className="mt-2 text-[var(--text-secondary)]">Values fill templates. A release is one installed chart revision. Helm is not running here.</p>
      <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-3 font-mono text-xs">{HELM_WALKTHROUGH.template}</pre>
      <Field label="replicaCount">
        <Input type="number" value={replicas} onChange={(event) => setReplicas(Number(event.target.value))} />
      </Field>
      <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-3 font-mono text-xs">{rendered.rendered}</pre>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record Helm lab</Button>
    </section>
  );
}

function SchedulingSection({ onComplete }: { onComplete: () => void }) {
  const [cpu, setCpu] = useState(500);
  const scheduled = simulateScheduling(
    [
      { id: 'node-a', freeCpuM: 400, freeMemMi: 1024, taints: [] },
      { id: 'node-b', freeCpuM: 2000, freeMemMi: 4096, taints: ['dedicated'] },
    ],
    cpu,
    256,
    [],
  );
  const hpa = scaleHpa(3, 80, 50, 2, 8);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Scheduling and autoscaling</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{scheduled.label}</p>
      <Field label="CPU request millicores">
        <Input type="number" value={cpu} onChange={(event) => setCpu(Number(event.target.value))} />
      </Field>
      <p className="mt-2">{scheduled.result.status}: {scheduled.result.reason}</p>
      <p className="mt-2">HPA teaching result at 80 percent CPU against a 50 percent target: {hpa.desired} replicas.</p>
      <p className="mt-1 text-[var(--text-secondary)]">
        Requests reserve capacity. Limits cap usage. Affinity, anti-affinity, taints, tolerations, and topology spread change placement.
        Cluster autoscaling cannot help if the pod request cannot fit any node shape.
      </p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record scheduling lab</Button>
    </section>
  );
}

function TroubleshootSection({ onComplete }: { onComplete: () => void }) {
  const [id, setId] = useState<(typeof TROUBLESHOOT_SCENARIOS)[number]['id']>('crashloop');
  const [answer, setAnswer] = useState('');
  const scenario = TROUBLESHOOT_SCENARIOS.find((item) => item.id === id) ?? TROUBLESHOOT_SCENARIOS[0];
  const [result, setResult] = useState<ReturnType<typeof investigateScenario> | null>(null);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Kubernetes troubleshooting lab</h2>
      <p className="mt-2 text-[var(--text-secondary)]">The resolution stays hidden until you investigate the evidence. No cluster is running.</p>
      <Field label="Scenario">
        <select
          className={selectClass}
          value={id}
          onChange={(event) => {
            setId(event.target.value as typeof id);
            setAnswer('');
            setResult(null);
          }}
        >
          {TROUBLESHOOT_SCENARIOS.map((item) => (
            <option key={item.id} value={item.id}>{item.title}</option>
          ))}
        </select>
      </Field>
      <p className="mt-3">{scenario.symptoms}</p>
      <ul className="mt-2 list-disc pl-5">
        {scenario.evidence.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <Field label={scenario.question} htmlFor="cloud-troubleshoot-answer">
        <Input id="cloud-troubleshoot-answer" value={answer} onChange={(event) => setAnswer(event.target.value)} />
      </Field>
      <Button className="mt-3" size="sm" onClick={() => setResult(investigateScenario(scenario.id, answer))}>Check evidence</Button>
      {result ? <p className="mt-2">{result.message}</p> : null}
      {result?.revealed ? (
        <div className="mt-3 space-y-2">
          <p>Possible causes: {scenario.causes.join('; ')}</p>
          <p>Resolution: {scenario.resolution}</p>
          <p>Verification: {scenario.verification}</p>
          <p>{scenario.explanation}</p>
          <Button size="sm" onClick={onComplete}>Record investigation</Button>
        </div>
      ) : null}
    </section>
  );
}

function IacSection() {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Infrastructure as Code</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{MODULE_NOTES.find((item) => item.id === 'iac')?.body}</p>
      <ul className="mt-3 list-disc pl-5">
        <li>Imperative scripts run steps. Declarative files describe the desired end state.</li>
        <li>Idempotent applies can run twice without creating a second copy of the same resource.</li>
        <li>State records what the tool believes exists. Drift is a difference between that record, the file, and reality.</li>
        <li>Environments stay separate so a staging change cannot silently rewrite production.</li>
      </ul>
    </section>
  );
}

function TerraformSection({ onComplete }: { onComplete: () => void }) {
  const [size, setSize] = useState('small');
  const desired = { 'example_instance.app': `design-for-scale-app:${size}` };
  const actual = { 'example_instance.app': 'design-for-scale-app:small' };
  const plan = planTerraform(desired, actual);
  const drift = detectTerraformDrift(desired, { 'example_instance.app': 'design-for-scale-app:medium' });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Terraform workflow simulator</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{plan.label}</p>
      <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-3 font-mono text-xs">{`resource "example_instance" "app" {
  name = "design-for-scale-app"
  size = "${size}"
}`}</pre>
      <p className="mt-2 text-[var(--text-secondary)]">example_instance is a placeholder resource. It is not a real cloud provider.</p>
      <Field label="Desired size">
        <Input value={size} onChange={(event) => setSize(event.target.value)} />
      </Field>
      <p className="mt-2">Plan changes: {plan.changes.map((change) => `${change.op} ${change.key}`).join(', ') || 'none'}</p>
      <p className="mt-1">Drift against a mutated record: {drift.drifted ? 'detected' : 'none'}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record Terraform plan</Button>
    </section>
  );
}

function AnsibleSection({ onComplete }: { onComplete: () => void }) {
  const result = runConfigManagement({ nginx: 'absent' }, { nginx: 'present' });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Configuration management</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{MODULE_NOTES.find((item) => item.id === 'ansible')?.body}</p>
      <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-3 font-mono text-xs">{`- hosts: web
  tasks:
    - name: Install nginx
      ansible.builtin.package:
        name: nginx
        state: present`}</pre>
      <p className="mt-2">First run changed {result.firstChanged}. Second run changed {result.secondChanged}.</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record Ansible lab</Button>
    </section>
  );
}

function GitOpsSection({ onComplete }: { onComplete: () => void }) {
  const [git, setGit] = useState('replicas=3');
  const [cluster, setCluster] = useState('replicas=2');
  const [failed, setFailed] = useState(false);
  const result = reconcileGitOps({ git, cluster, syncFailed: failed });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">GitOps reconciliation</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{MODULE_NOTES.find((item) => item.id === 'gitops')?.body}</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label="Git desired state">
          <Input value={git} onChange={(event) => setGit(event.target.value)} />
        </Field>
        <Field label="Cluster actual state">
          <Input value={cluster} onChange={(event) => setCluster(event.target.value)} />
        </Field>
      </div>
      <label className="mt-3 flex items-center gap-2">
        <input type="checkbox" checked={failed} onChange={(event) => setFailed(event.target.checked)} />
        Simulate failed synchronization
      </label>
      <p className="mt-2">Status {result.status}. Drift {String(result.drifted)}. Live controller: no.</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record GitOps lab</Button>
    </section>
  );
}

function CicdSection({ onOpenPractices, onComplete }: { onOpenPractices: () => void; onComplete: () => void }) {
  const [failed, setFailed] = useState('test');
  const pipeline = inspectPipeline(failed === 'none' ? null : failed);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Cloud deployment pipeline</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{pipeline.label}</p>
      <Field label="Failed stage">
        <select className={selectClass} value={failed} onChange={(event) => setFailed(event.target.value)}>
          <option value="none">None</option>
          {pipeline.stages.map((item) => (
            <option key={item.stage} value={item.stage}>{item.stage}</option>
          ))}
        </select>
      </Field>
      <ul className="mt-3 list-disc pl-5">
        {pipeline.stages.map((item) => <li key={item.stage}>{item.stage}: {item.state}</li>)}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={onOpenPractices}>Open professional practices</Button>
        <Button size="sm" onClick={onComplete}>Record pipeline review</Button>
      </div>
    </section>
  );
}

function PlatformSection({ onOpenDevelopers, onComplete }: { onOpenDevelopers: () => void; onComplete: () => void }) {
  const [templates, setTemplates] = useState(true);
  const score = scorePlatformDesign({ templates, selfService: true, health: true, docs: true, security: true });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Internal developer platform design</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{MODULE_NOTES.find((item) => item.id === 'platform')?.body}</p>
      <label className="mt-3 flex items-center gap-2">
        <input type="checkbox" checked={templates} onChange={(event) => setTemplates(event.target.checked)} />
        Service templates exist
      </label>
      <p className="mt-2">Checklist {score.score}/{score.max}. {score.note}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={onOpenDevelopers}>Open existing developer platform</Button>
        <Button size="sm" onClick={onComplete}>Record platform design</Button>
      </div>
    </section>
  );
}

function MeshSection({ onComplete }: { onComplete: () => void }) {
  const [mtls, setMtls] = useState(true);
  const [shift, setShift] = useState(10);
  const mesh = simulateMesh({ mtls, retries: 2, timeoutMs: 800, shiftPercent: shift });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Service communication simulation</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{MODULE_NOTES.find((item) => item.id === 'mesh')?.body}</p>
      <label className="mt-3 flex items-center gap-2">
        <input type="checkbox" checked={mtls} onChange={(event) => setMtls(event.target.checked)} />
        Mutual TLS
      </label>
      <Field label="Traffic shift percent">
        <Input type="number" value={shift} onChange={(event) => setShift(Number(event.target.value))} />
      </Field>
      <p className="mt-2">{mesh.identity}. Retries {mesh.retries}. Timeout {mesh.timeoutMs} ms. Shift {mesh.shiftPercent} percent.</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record mesh lab</Button>
    </section>
  );
}

function SecuritySection({ onComplete }: { onComplete: () => void }) {
  const [publicBucket, setPublicBucket] = useState(true);
  const review = reviewCloudSecurity({ publicBucket, wildcardIam: true, noNetworkPolicy: true });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Cloud security review</h2>
      <p className="mt-2 text-[var(--text-secondary)]">This is a teaching review. It is not a compliance certification.</p>
      <label className="mt-3 flex items-center gap-2">
        <input type="checkbox" checked={publicBucket} onChange={(event) => setPublicBucket(event.target.checked)} />
        Public object store
      </label>
      <ul className="mt-3 list-disc pl-5">
        {review.findings.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record security review</Button>
    </section>
  );
}

function MultiCloudSection() {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Multi-cloud comparison</h2>
      <p className="mt-2 text-[var(--text-secondary)]">
        Equivalent categories are not identical services. Multi-cloud is justified when regulation, acquisition, or a unique managed service requires it.
        A single cloud is often more practical.
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border-subtle)]">
              <th className="py-2 pr-3">Category</th>
              <th className="py-2 pr-3">AWS</th>
              <th className="py-2 pr-3">Azure</th>
              <th className="py-2">Google Cloud</th>
            </tr>
          </thead>
          <tbody>
            {MULTI_CLOUD_MAP.map((row) => (
              <tr key={row.category} className="border-b border-[var(--border-subtle)]">
                <td className="py-2 pr-3">{row.category}</td>
                <td className="py-2 pr-3">{row.aws}</td>
                <td className="py-2 pr-3">{row.azure}</td>
                <td className="py-2">{row.gcp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function FinOpsSection({ onComplete }: { onComplete: () => void }) {
  const [instances, setInstances] = useState(2);
  const [hourly, setHourly] = useState(0.04);
  const [egress, setEgress] = useState(100);
  const estimate = estimateFinOps({
    instances,
    hourly,
    storageGb: 50,
    storageRate: 0.02,
    egressGb: egress,
    egressRate: 0.09,
    users: 1000,
  });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Cloud cost estimator</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{PRICE_LABEL}</p>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <Field label="Instances">
          <Input type="number" value={instances} onChange={(event) => setInstances(Number(event.target.value))} />
        </Field>
        <Field label="Hypothetical hourly price">
          <Input type="number" value={hourly} onChange={(event) => setHourly(Number(event.target.value))} />
        </Field>
        <Field label="Egress GB">
          <Input type="number" value={egress} onChange={(event) => setEgress(Number(event.target.value))} />
        </Field>
      </div>
      <p className="mt-2">Estimated monthly total {estimate.totalUsd}. Cost per user {estimate.costPerUserUsd}.</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record FinOps lab</Button>
    </section>
  );
}

function RecoverySection({ onOpenSre, onComplete }: { onOpenSre: () => void; onComplete: () => void }) {
  const [lag, setLag] = useState(8);
  const [failover, setFailover] = useState(20);
  const result = evaluateDisasterRecovery({ rpoMinutes: 5, rtoMinutes: 15, replicaLagMinutes: lag, failoverMinutes: failover, zones: 3 });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Disaster recovery exercise</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{result.note}</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label="Replica lag minutes">
          <Input type="number" value={lag} onChange={(event) => setLag(Number(event.target.value))} />
        </Field>
        <Field label="Failover minutes">
          <Input type="number" value={failover} onChange={(event) => setFailover(Number(event.target.value))} />
        </Field>
      </div>
      <p className="mt-2">RPO met: {String(result.rpoMet)}. RTO met: {String(result.rtoMet)}.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={onOpenSre}>Open SRE operations</Button>
        <Button size="sm" onClick={onComplete}>Record recovery review</Button>
      </div>
    </section>
  );
}

function PathsSection({ onOpenLesson, onOpenStudio }: { onOpenLesson: (id: string) => void; onOpenStudio: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Learning paths</h2>
      <p className="mt-2 text-[var(--text-secondary)]">
        Published lesson progress still uses the existing learning store. Cloud-native lab progress stays in this browser.
      </p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {CLOUD_PATHS.map((path) => (
          <article key={path.level} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
            <h3 className="font-semibold">{path.level}</h3>
            <p className="mt-1 text-[var(--text-secondary)]">{path.items.join(', ')}</p>
          </article>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-102')}>Open LES-102</Button>
        <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Project Studio</Button>
      </div>
    </section>
  );
}
