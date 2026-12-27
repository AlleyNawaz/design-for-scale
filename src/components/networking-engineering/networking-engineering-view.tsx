import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import {
  INTERVIEW_PROMPTS,
  NETWORKING_DOMAINS,
  NETWORKING_JOURNEY,
  NETWORKING_LESSON_LINKS,
  NETWORKING_PATHS,
  SIMULATION_LABEL,
  STANDARDS_LIBRARY,
  STANDARDS_VERIFIED_ON,
  SYNTHETIC_NETWORK_TELEMETRY,
  TOOL_GUIDE,
  TROUBLESHOOTING_SCENARIOS,
  applyNat,
  buildHttpExchange,
  calculateSubnet,
  classifyIpv4,
  divideSubnet,
  ipv4FromBinary,
  loadNetworkingEngineeringProgress,
  longestPrefixMatch,
  masteryFromNetworkingEngineering,
  parseIpv6,
  saveNetworkingEngineeringProgress,
  simulateDnsResolution,
  simulatePacketJourney,
  transitionTcp,
  type DnsCacheEntry,
  type NetworkingEngineeringProgress,
  type PacketFailure,
  type RouteEntry,
  type TcpState,
} from '@/domain/networking-engineering';
import {
  AddressingExtras,
  CapacitySection,
  DnsExtras,
  HttpExtras,
  PacketExtras,
  RoutingWorkbench,
  SecureSection,
  SwitchSection,
  TcpExtras,
  TrafficSection,
  TroubleshootExtras,
} from './protocol-lab-panels';

const SECTIONS = [
  'Learn',
  'Addressing',
  'Switch',
  'Routing',
  'Packet',
  'DNS',
  'HTTP',
  'TCP',
  'Secure',
  'Traffic',
  'Troubleshoot',
  'Capacity',
  'Observe',
  'Paths',
  'Interview',
  'Standards',
] as const;

type Section = (typeof SECTIONS)[number];

const selectClass =
  'h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm';

const DEFAULT_ROUTES: RouteEntry[] = [
  { prefix: '10.0.0.0/8', nextHop: '10.0.0.1', iface: 'eth1', metric: 20 },
  { prefix: '10.1.0.0/16', nextHop: '10.1.0.1', iface: 'eth2', metric: 10 },
  { prefix: '0.0.0.0/0', nextHop: '192.0.2.1', iface: 'eth0', metric: 50 },
];

function markLab(progress: NetworkingEngineeringProgress, id: string): NetworkingEngineeringProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function NetworkingEngineeringView({
  onOpenLesson,
  onOpenLab,
  onOpenCase,
  onOpenStudio,
  onOpenSre,
  onOpenPlayground,
  onOpenCloud,
  onOpenSecurity,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: 'networking' | 'cidr-tcp' | 'http-dns-lab' | 'load-balancing') => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenSre: () => void;
  onOpenPlayground: () => void;
  onOpenCloud: () => void;
  onOpenSecurity: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [progress, setProgress] = useState<NetworkingEngineeringProgress>(() => loadNetworkingEngineeringProgress());
  const mastery = masteryFromNetworkingEngineering(progress);

  const persist = (next: NetworkingEngineeringProgress) => {
    setProgress(next);
    saveNetworkingEngineeringProgress(next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Networking engineering</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Learn addressing, routing, protocols, and troubleshooting. Labs are educational simulations.
              They do not send packets, query live DNS, or probe external hosts.
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Networking engineering sections">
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
              onOpenCase={onOpenCase}
              onOpenStudio={onOpenStudio}
              onOpenSre={onOpenSre}
              onOpenPlayground={onOpenPlayground}
              onOpenCloud={onOpenCloud}
              onOpenSecurity={onOpenSecurity}
              onOpenNotes={onOpenNotes}
              onOpenCurriculum={onOpenCurriculum}
              onOpenInterviews={onOpenInterviews}
            />
          ) : null}
          {section === 'Addressing' ? (
            <>
              <AddressingSection
                onScore={(correct) => persist({
                  ...markLab(progress, 'addressing'),
                  subnetAttempts: progress.subnetAttempts + 1,
                  subnetCorrect: progress.subnetCorrect + (correct ? 1 : 0),
                })}
              />
              <AddressingExtras />
            </>
          ) : null}
          {section === 'Switch' ? <SwitchSection onComplete={() => persist(markLab(progress, 'switch'))} /> : null}
          {section === 'Routing' ? (
            <>
              <RoutingSection onComplete={() => persist(markLab(progress, 'routing'))} />
              <RoutingWorkbench onComplete={() => persist(markLab(progress, 'routing-workbench'))} />
            </>
          ) : null}
          {section === 'Packet' ? (
            <>
              <PacketSection onComplete={() => persist({ ...markLab(progress, 'packet'), packetTraced: true })} />
              <PacketExtras />
            </>
          ) : null}
          {section === 'DNS' ? (
            <>
              <DnsSection onComplete={() => persist({ ...markLab(progress, 'dns'), dnsTraced: true })} />
              <DnsExtras />
            </>
          ) : null}
          {section === 'HTTP' ? (
            <>
              <HttpSection onComplete={() => persist({ ...markLab(progress, 'http'), httpBuilt: true })} />
              <HttpExtras />
            </>
          ) : null}
          {section === 'TCP' ? (
            <>
              <TcpSection onComplete={() => persist(markLab(progress, 'tcp'))} />
              <TcpExtras />
            </>
          ) : null}
          {section === 'Secure' ? <SecureSection onComplete={() => persist(markLab(progress, 'tls'))} /> : null}
          {section === 'Traffic' ? <TrafficSection onComplete={() => persist(markLab(progress, 'traffic'))} /> : null}
          {section === 'Troubleshoot' ? (
            <>
              <TroubleshootSection onComplete={() => persist({ ...markLab(progress, 'troubleshoot'), troubleshootingCompleted: true })} />
              <TroubleshootExtras />
            </>
          ) : null}
          {section === 'Capacity' ? <CapacitySection /> : null}
          {section === 'Observe' ? <ObserveSection onOpenSre={onOpenSre} /> : null}
          {section === 'Paths' ? <PathsSection /> : null}
          {section === 'Interview' ? <InterviewSection onOpenInterviews={onOpenInterviews} /> : null}
          {section === 'Standards' ? <StandardsSection /> : null}
        </div>
      </div>
    </div>
  );
}

function LearnSection({
  onOpenLesson,
  onOpenLab,
  onOpenCase,
  onOpenStudio,
  onOpenSre,
  onOpenPlayground,
  onOpenCloud,
  onOpenSecurity,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: 'networking' | 'cidr-tcp' | 'http-dns-lab' | 'load-balancing') => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenSre: () => void;
  onOpenPlayground: () => void;
  onOpenCloud: () => void;
  onOpenSecurity: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Learning journey</h2>
        <ol className="mt-2 list-decimal pl-5 text-[var(--text-secondary)]">
          {NETWORKING_JOURNEY.map((item) => <li key={item}>{item}</li>)}
        </ol>
        <p className="mt-3 text-xs text-[var(--text-muted)]">
          Completing a lab is local evidence. It does not prove professional network engineering ability.
        </p>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Published lessons</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {NETWORKING_LESSON_LINKS.map((lesson) => (
            <Button key={lesson.id} size="sm" variant="secondary" onClick={() => onOpenLesson(lesson.id)}>
              {lesson.id} {lesson.title}
            </Button>
          ))}
        </div>
      </section>
      <section className="grid gap-3 md:grid-cols-2">
        {NETWORKING_DOMAINS.map((domain) => (
          <article key={domain.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="font-semibold">{domain.title}</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">Prerequisites: {domain.prerequisites.join(', ')}</p>
            <p className="mt-2">{domain.simple}</p>
            <p className="mt-2 text-[var(--text-secondary)]">{domain.technical}</p>
            <p className="mt-2 text-xs"><strong>Exercise:</strong> {domain.exercise}</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">Common mistake: {domain.mistakes[0]}</p>
          </article>
        ))}
      </section>
      <section className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => onOpenLab('cidr-tcp')}>Open CIDR and TCP lab</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenLab('http-dns-lab')}>Open HTTP and DNS lab</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenLab('networking')}>Open request timing lab</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenLab('load-balancing')}>Open load balancing lab</Button>
        <Button size="sm" variant="secondary" onClick={onOpenCurriculum}>Curriculum</Button>
        <Button size="sm" variant="secondary" onClick={onOpenStudio}>Project Studio</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-meta-2021-bgp')}>BGP case</Button>
        <Button size="sm" variant="secondary" onClick={onOpenPlayground}>Workbench</Button>
        <Button size="sm" variant="secondary" onClick={onOpenCloud}>Cloud route</Button>
        <Button size="sm" variant="secondary" onClick={onOpenSecurity}>Security route</Button>
        <Button size="sm" variant="secondary" onClick={onOpenSre}>SRE route</Button>
        <Button size="sm" variant="secondary" onClick={onOpenNotes}>Notes</Button>
        <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Interviews</Button>
      </section>
    </>
  );
}

function AddressingSection({ onScore }: { onScore: (correct: boolean) => void }) {
  const [cidr, setCidr] = useState('192.0.2.10/26');
  const [binary, setBinary] = useState('11000000.00000000.00000010.00001010');
  const [ipv6, setIpv6] = useState('2001:db8::1');
  const [newPrefix, setNewPrefix] = useState(28);
  const [guessNetwork, setGuessNetwork] = useState('');
  const subnet = calculateSubnet(cidr);
  const divided = divideSubnet(cidr, newPrefix);
  const fromBinary = ipv4FromBinary(binary);
  const v6 = parseIpv6(ipv6);
  const klass = classifyIpv4(subnet.valid ? subnet.ip : cidr.split('/')[0] ?? '');

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Subnetting and addressing lab</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">{SIMULATION_LABEL} Calculations are deterministic.</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label="IPv4 CIDR" htmlFor="net-cidr">
          <Input id="net-cidr" value={cidr} onChange={(event) => setCidr(event.target.value)} />
        </Field>
        <Field label="Your network address" htmlFor="net-guess">
          <Input id="net-guess" value={guessNetwork} onChange={(event) => setGuessNetwork(event.target.value)} />
        </Field>
      </div>
      {subnet.valid ? (
        <dl className="mt-3 grid grid-cols-2 gap-2 text-xs md:grid-cols-3">
          <div><dt className="text-[var(--text-muted)]">Mask</dt><dd>{subnet.mask}</dd></div>
          <div><dt className="text-[var(--text-muted)]">Network</dt><dd>{subnet.network}</dd></div>
          <div><dt className="text-[var(--text-muted)]">Broadcast</dt><dd>{subnet.broadcast}</dd></div>
          <div><dt className="text-[var(--text-muted)]">First usable</dt><dd>{subnet.firstUsable}</dd></div>
          <div><dt className="text-[var(--text-muted)]">Last usable</dt><dd>{subnet.lastUsable}</dd></div>
          <div><dt className="text-[var(--text-muted)]">Usable hosts</dt><dd>{subnet.usableHosts}</dd></div>
        </dl>
      ) : <p className="mt-2 text-[var(--status-danger)]">{subnet.error}</p>}
      <p className="mt-2 text-xs">Scope: {klass.valid ? klass.scope : klass.notes[0]}</p>
      <Button
        className="mt-2"
        size="sm"
        onClick={() => onScore(Boolean(subnet.valid && guessNetwork.trim() === subnet.network))}
      >
        Check network address
      </Button>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <Field label="Binary IPv4" htmlFor="net-bin">
          <Input id="net-bin" value={binary} onChange={(event) => setBinary(event.target.value)} />
        </Field>
        <Field label="IPv6 address" htmlFor="net-v6">
          <Input id="net-v6" value={ipv6} onChange={(event) => setIpv6(event.target.value)} />
        </Field>
      </div>
      <p className="mt-2 text-xs">{fromBinary.valid ? `Decimal ${fromBinary.address}` : fromBinary.error}</p>
      <p className="text-xs">{v6.valid ? `${v6.compressed} expands to ${v6.expanded} (${v6.kind})` : v6.error}</p>
      <Field label="Divide into prefix" htmlFor="net-split">
        <Input id="net-split" type="number" value={newPrefix} onChange={(event) => setNewPrefix(Number(event.target.value))} />
      </Field>
      {divided.valid ? (
        <ul className="mt-2 list-disc pl-5 text-xs">
          {divided.subnets.map((item) => <li key={item.cidr}>{item.cidr}: {item.firstUsable} to {item.lastUsable}</li>)}
        </ul>
      ) : <p className="mt-2 text-xs text-[var(--status-danger)]">{divided.error}</p>}
    </section>
  );
}

function RoutingSection({ onComplete }: { onComplete: () => void }) {
  const [destination, setDestination] = useState('10.1.2.3');
  const [routes, setRoutes] = useState(DEFAULT_ROUTES);
  const decision = longestPrefixMatch(destination, routes);
  const nat = applyNat(
    [{ protocol: 'tcp', insideLocal: '192.0.2.10', insideLocalPort: 49152, insideGlobal: '198.51.100.8', insideGlobalPort: 40001 }],
    { src: '192.0.2.10', srcPort: 49152, dst: '203.0.113.40', dstPort: 443, protocol: 'tcp' },
    'outbound',
  );

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Routing and NAT lab</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">Longest prefix match on a teaching table. This is not a router operating system.</p>
      <Field label="Destination" htmlFor="net-dest">
        <Input id="net-dest" value={destination} onChange={(event) => setDestination(event.target.value)} />
      </Field>
      <ul className="mt-3 text-xs">
        {routes.map((route) => (
          <li key={route.prefix}>{route.prefix} via {route.nextHop} on {route.iface}, metric {route.metric}</li>
        ))}
      </ul>
      <p className="mt-2">{decision.reason}</p>
      {decision.matched ? <p className="text-xs">Next hop {decision.matched.nextHop} on {decision.matched.iface}</p> : null}
      <Button
        className="mt-2"
        size="sm"
        variant="secondary"
        onClick={() => setRoutes((current) => current.filter((route) => route.prefix !== '0.0.0.0/0'))}
      >
        Remove default route
      </Button>
      <p className="mt-3 text-xs">NAT example: {nat.original} becomes {nat.rewritten}</p>
      <Button className="mt-2" size="sm" onClick={onComplete}>Record routing lab</Button>
    </section>
  );
}

function PacketSection({ onComplete }: { onComplete: () => void }) {
  const [failure, setFailure] = useState<PacketFailure>('none');
  const [step, setStep] = useState(0);
  const journey = useMemo(() => simulatePacketJourney(failure), [failure]);
  const hops = [...journey.hops, ...journey.responseHops];
  const current = hops[Math.min(step, Math.max(0, hops.length - 1))];

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Packet journey simulator</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">{journey.label}</p>
      <Field label="Scenario" htmlFor="net-fail">
        <select
          id="net-fail"
          className={selectClass}
          value={failure}
          onChange={(event) => {
            setFailure(event.target.value as PacketFailure);
            setStep(0);
          }}
        >
          {['none', 'missing-route', 'incorrect-subnet', 'dns-failure', 'blocked-port', 'firewall-reject', 'packet-loss', 'mtu-mismatch', 'unavailable-destination', 'expired-certificate'].map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </Field>
      {current ? (
        <article className="mt-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3 text-xs">
          <p className="font-semibold">Step {current.step}: {current.device}</p>
          <p>{current.action}</p>
          <p>{current.src} to {current.dst} {current.protocol} {current.ports}</p>
          <p>{current.headers}</p>
          <p>{current.decision}</p>
        </article>
      ) : null}
      <div className="mt-3 flex gap-2">
        <Button size="sm" variant="secondary" onClick={() => setStep((value) => Math.max(0, value - 1))}>Previous hop</Button>
        <Button size="sm" onClick={() => setStep((value) => Math.min(hops.length - 1, value + 1))}>Next hop</Button>
        <Button size="sm" variant="secondary" onClick={onComplete}>Record packet trace</Button>
      </div>
      <p className="mt-2">{journey.summary}</p>
    </section>
  );
}

function DnsSection({ onComplete }: { onComplete: () => void }) {
  const [name, setName] = useState('api.example.test');
  const [cacheEnabled, setCacheEnabled] = useState(true);
  const [ttl, setTtl] = useState(60);
  const cache: DnsCacheEntry[] = [{ name: 'api.example.test', type: 'A', value: '203.0.113.40', ttl }];
  const result = simulateDnsResolution({ name, cache, cacheEnabled });

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">DNS laboratory</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">{result.label}</p>
      <Field label="Hostname" htmlFor="net-dns">
        <Input id="net-dns" value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <label className="mt-2 flex items-center gap-2 text-xs">
        <input type="checkbox" checked={cacheEnabled} onChange={(event) => setCacheEnabled(event.target.checked)} />
        Use local cache
      </label>
      <Field label="Cached TTL" htmlFor="net-ttl">
        <Input id="net-ttl" type="number" value={ttl} onChange={(event) => setTtl(Number(event.target.value))} />
      </Field>
      <ol className="mt-3 list-decimal pl-5 text-xs">
        {result.steps.map((step) => <li key={step}>{step}</li>)}
      </ol>
      <p className="mt-2">Answer: {result.answer}</p>
      <Button className="mt-2" size="sm" onClick={onComplete}>Record DNS trace</Button>
    </section>
  );
}

function HttpSection({ onComplete }: { onComplete: () => void }) {
  const [version, setVersion] = useState<'HTTP/1.1' | 'HTTP/2' | 'HTTP/3'>('HTTP/1.1');
  const [method, setMethod] = useState('GET');
  const built = buildHttpExchange({
    version,
    method,
    path: '/health',
    host: 'api.example.test',
    headers: { Accept: 'application/json' },
    body: method === 'POST' ? '{"sku":"KB-1"}' : '',
  });

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">HTTP laboratory</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">Constructed example messages. No network request is sent.</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label="Version" htmlFor="net-http-ver">
          <select id="net-http-ver" className={selectClass} value={version} onChange={(event) => setVersion(event.target.value as typeof version)}>
            <option>HTTP/1.1</option>
            <option>HTTP/2</option>
            <option>HTTP/3</option>
          </select>
        </Field>
        <Field label="Method" htmlFor="net-http-method">
          <select id="net-http-method" className={selectClass} value={method} onChange={(event) => setMethod(event.target.value)}>
            <option>GET</option>
            <option>POST</option>
            <option>DELETE</option>
          </select>
        </Field>
      </div>
      <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{built.request}</pre>
      <pre className="mt-2 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{built.response}</pre>
      <ul className="mt-2 list-disc pl-5 text-xs">{built.notes.map((note) => <li key={note}>{note}</li>)}</ul>
      <Button className="mt-2" size="sm" onClick={onComplete}>Record HTTP lab</Button>
    </section>
  );
}

function TcpSection({ onComplete }: { onComplete: () => void }) {
  const [state, setState] = useState<TcpState>('CLOSED');
  const [note, setNote] = useState('Start from CLOSED.');
  const apply = (event: string) => {
    const result = transitionTcp(state, event);
    setState(result.next);
    setNote(result.note);
  };

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">TCP state lab</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">{SIMULATION_LABEL}</p>
      <p className="mt-2 font-mono-tabular">State: {state}</p>
      <p className="text-xs text-[var(--text-secondary)]">{note}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {['active-open', 'recv-syn-ack', 'loss', 'active-close', 'recv-ack', 'recv-fin', 'timeout'].map((event) => (
          <Button key={event} size="sm" variant="secondary" onClick={() => apply(event)}>{event}</Button>
        ))}
        <Button size="sm" onClick={onComplete}>Record TCP lab</Button>
      </div>
    </section>
  );
}

function TroubleshootSection({ onComplete }: { onComplete: () => void }) {
  const [id, setId] = useState<(typeof TROUBLESHOOTING_SCENARIOS)[number]['id']>('dns-fail');
  const scenario = TROUBLESHOOTING_SCENARIOS.find((item) => item.id === id) ?? TROUBLESHOOTING_SCENARIOS[0];
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Troubleshooting lab</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">Controlled example output. No command runs against an external target.</p>
      <Field label="Scenario" htmlFor="net-ts">
        <select id="net-ts" className={selectClass} value={id} onChange={(event) => setId(event.target.value as typeof id)}>
          {TROUBLESHOOTING_SCENARIOS.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
      </Field>
      <p className="mt-2">{scenario.symptom}</p>
      <pre className="mt-2 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{scenario.output}</pre>
      <p className="mt-2 text-xs">{scenario.interpretation}</p>
      <ul className="mt-3 list-disc pl-5 text-xs">
        {TOOL_GUIDE.map((tool) => <li key={tool.tool}><strong>{tool.tool}:</strong> {tool.purpose} {tool.limit}</li>)}
      </ul>
      <Button className="mt-2" size="sm" onClick={onComplete}>Record troubleshooting lab</Button>
    </section>
  );
}

function ObserveSection({ onOpenSre }: { onOpenSre: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Synthetic network telemetry</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">
        These interface counters are synthetic teaching data. They are not production telemetry. Open SRE operations for the existing observability workspace.
      </p>
      <table className="mt-3 w-full text-left text-xs">
        <thead>
          <tr><th className="py-1">Interface</th><th>RX Mbps</th><th>TX Mbps</th><th>Drops</th><th>Errors</th></tr>
        </thead>
        <tbody>
          {SYNTHETIC_NETWORK_TELEMETRY.map((row) => (
            <tr key={row.iface}><td className="py-1">{row.iface}</td><td>{row.rxMbps}</td><td>{row.txMbps}</td><td>{row.drops}</td><td>{row.errors}</td></tr>
          ))}
        </tbody>
      </table>
      <Button className="mt-3" size="sm" variant="secondary" onClick={onOpenSre}>Open SRE operations</Button>
    </section>
  );
}

function PathsSection() {
  return (
    <section className="grid gap-3 md:grid-cols-2">
      {NETWORKING_PATHS.map((path) => (
        <article key={path.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h2 className="font-semibold">{path.title}</h2>
          <p className="mt-1 text-xs">Prerequisites: {path.prerequisites.join(', ')}</p>
          <p className="mt-1 text-xs">Courses: {path.courses.join(', ')}</p>
          <p className="mt-1 text-xs">Projects: {path.projects.join(', ')}</p>
          <p className="mt-1 text-xs">Competencies: {path.competencies.join(' ')}</p>
        </article>
      ))}
    </section>
  );
}

function InterviewSection({ onOpenInterviews }: { onOpenInterviews: () => void }) {
  return (
    <section className="flex flex-col gap-3">
      {INTERVIEW_PROMPTS.map((item) => (
        <article key={item.question} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">{item.role}</p>
          <h2 className="font-semibold">{item.question}</h2>
          <p className="mt-2 text-[var(--text-secondary)]">{item.answer}</p>
        </article>
      ))}
      <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Open interview practice</Button>
    </section>
  );
}

function StandardsSection() {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Standards checked on {STANDARDS_VERIFIED_ON}</h2>
      <ul className="mt-3 flex flex-col gap-2 text-xs">
        {STANDARDS_LIBRARY.map((item) => (
          <li key={item.name}><strong>{item.name}</strong> {item.topic}. {item.status}. {item.note}</li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-[var(--text-muted)]">
        Vendor features and educational simplifications are labeled separately from standards. A lab table is not a production router, resolver, or packet capture.
      </p>
    </section>
  );
}
