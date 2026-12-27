import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import {
  PROTOCOL_LAB_LABEL,
  TEACHING_SWITCH_FRAMES,
  TEACHING_SWITCH_PORTS,
  TROUBLESHOOTING_LABS,
  calculateDelay,
  calculateIpv6Prefix,
  createTcpSession,
  detectStaticLoop,
  encapsulateHttp,
  estimateCapacity,
  inspectHttpRequest,
  planVlsm,
  queryTeachingDns,
  simulateCdnJourney,
  simulateCongestion,
  simulateLoadBalance,
  simulateSocketLifecycle,
  simulateSwitch,
  simulateTlsHandshake,
  stepTcpSession,
  traceTeachingRoute,
  type DnsRecordType,
  type TcpSession,
} from '@/domain/networking-engineering';

const selectClass =
  'h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm';

export function AddressingExtras() {
  const [needs, setNeeds] = useState('users:100,voice:50,mgmt:20');
  const [parent, setParent] = useState('192.0.2.0/24');
  const [ipv6, setIpv6] = useState('2001:db8:1::abcd/64');
  const parsedNeeds = needs.split(',').map((part) => {
    const [name, hosts] = part.split(':');
    return { name: name?.trim() ?? '', hosts: Number(hosts) };
  });
  const plan = planVlsm(parent, parsedNeeds);
  const prefix = calculateIpv6Prefix(ipv6);
  const delay = calculateDelay({
    bytes: 1500,
    bandwidthBps: 10_000_000,
    distanceKm: 1000,
    propagationKmPerSec: 200_000,
    processingMs: 1,
    queueMs: 2,
  });

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">VLSM, IPv6 prefix, and delay lab</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">{PROTOCOL_LAB_LABEL}</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label="VLSM parent" htmlFor="net-vlsm-parent">
          <Input id="net-vlsm-parent" value={parent} onChange={(event) => setParent(event.target.value)} />
        </Field>
        <Field label="Needs name:hosts" htmlFor="net-vlsm-needs">
          <Input id="net-vlsm-needs" value={needs} onChange={(event) => setNeeds(event.target.value)} />
        </Field>
      </div>
      {plan.valid ? (
        <ul className="mt-2 list-disc pl-5 text-xs">
          {plan.allocations.map((item) => (
            <li key={item.cidr}>{item.name}: {item.cidr}, usable {item.firstUsable} to {item.lastUsable}</li>
          ))}
          {plan.unused.map((item) => <li key={item}>{item}</li>)}
        </ul>
      ) : <p className="mt-2 text-xs text-[var(--status-danger)]">{plan.error}</p>}
      <Field label="IPv6 prefix" htmlFor="net-v6-prefix">
        <Input id="net-v6-prefix" value={ipv6} onChange={(event) => setIpv6(event.target.value)} />
      </Field>
      {prefix.valid ? (
        <p className="mt-2 text-xs">Network {prefix.network}. First {prefix.first}. Last {prefix.last}. Addresses {prefix.addressCount}. {prefix.notes[0]}</p>
      ) : <p className="mt-2 text-xs text-[var(--status-danger)]">{prefix.error}</p>}
      <p className="mt-3 text-xs">
        Example 1500-byte packet on 10 Mbps over 1000 km: transmission {delay.transmissionMs.toFixed(2)} ms,
        propagation {delay.propagationMs.toFixed(2)} ms, one way {delay.oneWayMs.toFixed(2)} ms, RTT {delay.rttMs.toFixed(2)} ms.
        High bandwidth does not remove propagation delay.
      </p>
    </section>
  );
}

export function SwitchSection({ onComplete }: { onComplete: () => void }) {
  const [count, setCount] = useState(1);
  const frames = TEACHING_SWITCH_FRAMES.slice(0, count);
  const result = simulateSwitch(TEACHING_SWITCH_PORTS, frames);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Ethernet switching simulator</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">{result.label} Learning objectives: MAC learning, flooding, forwarding, and VLAN separation.</p>
      <p className="mt-2 text-xs">Ports: fa0/1 and fa0/2 are VLAN 10 access, fa0/3 is VLAN 20 access, fa0/4 is a trunk for VLAN 10 and 20.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => setCount((value) => Math.max(1, value - 1))}>Previous frame</Button>
        <Button size="sm" onClick={() => setCount((value) => Math.min(TEACHING_SWITCH_FRAMES.length, value + 1))}>Next frame</Button>
        <Button size="sm" variant="secondary" onClick={() => setCount(1)}>Reset</Button>
        <Button size="sm" onClick={onComplete}>Record switching lab</Button>
      </div>
      <ol className="mt-3 list-decimal pl-5 text-xs">
        {result.events.map((event) => (
          <li key={`${event.frame}-${event.action}-${event.detail}`}>{event.action}: {event.detail} {event.egress.length ? `Egress ${event.egress.join(', ')}.` : ''}</li>
        ))}
      </ol>
      <ul className="mt-2 text-xs">
        {result.table.map((entry) => <li key={`${entry.mac}-${entry.vlan}`}>{entry.mac} VLAN {entry.vlan} on {entry.port}</li>)}
      </ul>
    </section>
  );
}

export function RoutingWorkbench({ onComplete }: { onComplete: () => void }) {
  const [destination, setDestination] = useState('198.51.100.20');
  const [failed, setFailed] = useState(false);
  const trace = traceTeachingRoute(destination, failed ? ['r2-r3'] : []);
  const loop = detectStaticLoop('198.51.100.20');
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Routing workbench</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">
        Deterministic teaching topology: r1, r2, and r3. Link costs are 1, 1, and 5. The workbench does not run a vendor router.
      </p>
      <Field label="Destination" htmlFor="net-workbench-dest">
        <Input id="net-workbench-dest" value={destination} onChange={(event) => setDestination(event.target.value)} />
      </Field>
      <label className="mt-2 flex items-center gap-2 text-xs">
        <input type="checkbox" checked={failed} onChange={(event) => setFailed(event.target.checked)} />
        Fail link r2-r3
      </label>
      {!trace.valid ? <p className="mt-2 text-xs text-[var(--status-danger)]">{trace.error}</p> : null}
      <ol className="mt-3 list-decimal pl-5 text-xs">
        {trace.hops.map((hop) => (
          <li key={`${hop.router}-${hop.ttl}`}>{hop.router} TTL {hop.ttl}: {hop.matched} via {hop.nextHop}. {hop.decision}</li>
        ))}
      </ol>
      <p className="mt-2 text-xs">{trace.summary}</p>
      <p className="mt-2 text-xs">Loop example: {loop.summary} Path {loop.hops.join(' -> ')}.</p>
      <div className="mt-2 flex gap-2">
        <Button size="sm" variant="secondary" onClick={() => { setDestination('198.51.100.20'); setFailed(false); }}>Reset</Button>
        <Button size="sm" onClick={onComplete}>Record routing workbench</Button>
      </div>
    </section>
  );
}

export function PacketExtras() {
  const packed = encapsulateHttp('GET /health');
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Encapsulation explorer</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">{packed.label}</p>
      <ol className="mt-2 list-decimal pl-5 text-xs">
        {packed.layers.map((layer) => (
          <li key={layer.layer}>{layer.layer}: {layer.pdu}. Header {layer.header}. Payload {layer.payload}.</li>
        ))}
      </ol>
    </section>
  );
}

export function DnsExtras() {
  const [type, setType] = useState<DnsRecordType>('MX');
  const [cachedTtl, setCachedTtl] = useState(0);
  const [stale, setStale] = useState(false);
  const [fail, setFail] = useState(false);
  const result = queryTeachingDns({
    name: type === 'PTR' ? '40.113.0.203.in-addr.arpa' : type === 'A' || type === 'AAAA' ? 'api.example.test' : 'example.test',
    type,
    cacheEnabled: cachedTtl > 0 || stale,
    cachedTtl,
    stale,
    fail,
  });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">DNS record and cache lab</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">{result.label}</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label="Record type" htmlFor="net-dns-type">
          <select id="net-dns-type" className={selectClass} value={type} onChange={(event) => setType(event.target.value as DnsRecordType)}>
            {['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS', 'SOA', 'PTR', 'SRV'].map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
        <Field label="Cached TTL" htmlFor="net-dns-cache-ttl">
          <Input id="net-dns-cache-ttl" type="number" value={cachedTtl} onChange={(event) => setCachedTtl(Number(event.target.value))} />
        </Field>
      </div>
      <label className="mt-2 flex items-center gap-2 text-xs">
        <input type="checkbox" checked={stale} onChange={(event) => setStale(event.target.checked)} />
        Show a stale cached record
      </label>
      <label className="mt-2 flex items-center gap-2 text-xs">
        <input type="checkbox" checked={fail} onChange={(event) => setFail(event.target.checked)} />
        Simulate SERVFAIL
      </label>
      <ol className="mt-3 list-decimal pl-5 text-xs">{result.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      <p className="mt-2 text-xs">Answer: {result.answer}</p>
    </section>
  );
}

export function HttpExtras() {
  const [raw, setRaw] = useState('GET /ready HTTP/1.1\nHost: api.example.test\nConnection: keep-alive');
  const parsed = inspectHttpRequest(raw);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">HTTP request inspector</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">Parsed teaching request. The inspector stays inside this page.</p>
      <Field label="Request text" htmlFor="net-http-raw">
        <textarea
          id="net-http-raw"
          className="min-h-24 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-xs"
          value={raw}
          onChange={(event) => setRaw(event.target.value)}
        />
      </Field>
      {parsed.valid ? (
        <ul className="mt-2 list-disc pl-5 text-xs">{parsed.notes.map((note) => <li key={note}>{note}</li>)}</ul>
      ) : <p className="mt-2 text-xs text-[var(--status-danger)]">{parsed.error}</p>}
    </section>
  );
}

export function TcpExtras() {
  const [session, setSession] = useState<TcpSession>(() => createTcpSession());
  const [protocol, setProtocol] = useState<'tcp' | 'udp'>('tcp');
  const congestion = simulateCongestion({ ticks: 8, queueLimit: 6, linkRate: 4 });
  const sockets = simulateSocketLifecycle(protocol);
  const apply = (action: 'handshake' | 'send' | 'lose' | 'ack' | 'retransmit' | 'close') => {
    setSession((current) => stepTcpSession(current, action));
  };
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">TCP connection simulator</h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">{session.label} Sequence numbers and acknowledgments are teaching values.</p>
        <p className="mt-2 text-xs">Client {session.clientState}. Server {session.serverState}. Unacked {session.unacked}. Window {session.window}.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(['handshake', 'send', 'lose', 'ack', 'retransmit', 'close'] as const).map((action) => (
            <Button key={action} size="sm" variant="secondary" onClick={() => apply(action)}>{action}</Button>
          ))}
          <Button size="sm" variant="secondary" onClick={() => setSession(createTcpSession())}>Reset</Button>
        </div>
        <ol className="mt-3 list-decimal pl-5 text-xs">
          {session.messages.map((message) => (
            <li key={message.step}>{message.from} {message.flags} seq {message.seq} ack {message.ack} len {message.length}. {message.note}</li>
          ))}
        </ol>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Congestion control simulator</h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">{congestion.label} Reno-like teaching model, not a kernel congestion implementation.</p>
        <table className="mt-3 w-full text-left text-xs">
          <thead>
            <tr><th>Tick</th><th>cwnd</th><th>Queue</th><th>Delivered</th><th>Drops</th><th>Phase</th></tr>
          </thead>
          <tbody>
            {congestion.ticks.map((tick) => (
              <tr key={tick.tick}><td>{tick.tick}</td><td>{tick.cwnd}</td><td>{tick.queue}</td><td>{tick.delivered}</td><td>{tick.drops}</td><td>{tick.phase}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Socket lifecycle simulator</h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">{sockets.label}</p>
        <Field label="Protocol" htmlFor="net-socket-proto">
          <select id="net-socket-proto" className={selectClass} value={protocol} onChange={(event) => setProtocol(event.target.value as 'tcp' | 'udp')}>
            <option value="tcp">TCP</option>
            <option value="udp">UDP</option>
          </select>
        </Field>
        <ol className="mt-2 list-decimal pl-5 text-xs">{sockets.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      </section>
    </>
  );
}

export function SecureSection({ onComplete }: { onComplete: () => void }) {
  const [version, setVersion] = useState<'TLS 1.2' | 'TLS 1.3'>('TLS 1.3');
  const [expired, setExpired] = useState(false);
  const [mismatch, setMismatch] = useState(false);
  const [mutual, setMutual] = useState(false);
  const result = simulateTlsHandshake({ version, expired, hostnameMismatch: mismatch, mutual });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">TLS handshake explorer</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">{result.label}</p>
      <Field label="Version" htmlFor="net-tls-ver">
        <select id="net-tls-ver" className={selectClass} value={version} onChange={(event) => setVersion(event.target.value as typeof version)}>
          <option>TLS 1.2</option>
          <option>TLS 1.3</option>
        </select>
      </Field>
      <label className="mt-2 flex items-center gap-2 text-xs"><input type="checkbox" checked={expired} onChange={(event) => setExpired(event.target.checked)} />Expired certificate</label>
      <label className="mt-2 flex items-center gap-2 text-xs"><input type="checkbox" checked={mismatch} onChange={(event) => setMismatch(event.target.checked)} />Hostname mismatch</label>
      <label className="mt-2 flex items-center gap-2 text-xs"><input type="checkbox" checked={mutual} onChange={(event) => setMutual(event.target.checked)} />Mutual TLS</label>
      <ol className="mt-3 list-decimal pl-5 text-xs">{result.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      <p className="mt-2 text-xs">{result.ok ? 'The teaching handshake completed.' : 'The teaching handshake stopped at certificate validation.'}</p>
      <p className="mt-2 text-xs text-[var(--text-secondary)]">
        Defensive segmentation still matters after TLS. Firewalls, security groups, and Kubernetes NetworkPolicy reduce reachability. This lab does not scan hosts or change a real policy.
      </p>
      <Button className="mt-2" size="sm" onClick={onComplete}>Record TLS lab</Button>
    </section>
  );
}

export function TrafficSection({ onComplete }: { onComplete: () => void }) {
  const [algorithm, setAlgorithm] = useState<'round-robin' | 'least-connections' | 'weighted'>('round-robin');
  const [failB, setFailB] = useState(false);
  const [drainA, setDrainA] = useState(false);
  const [cache, setCache] = useState<'hit' | 'miss' | 'bypass'>('miss');
  const [edgeDown, setEdgeDown] = useState(false);
  const balanced = simulateLoadBalance({
    algorithm,
    requests: 6,
    backends: [
      { id: 'web-a', weight: 3, healthy: true, draining: drainA, connections: 1 },
      { id: 'web-b', weight: 1, healthy: !failB, draining: false, connections: 0 },
      { id: 'web-c', weight: 1, healthy: true, draining: false, connections: 4 },
    ],
  });
  const cdn = simulateCdnJourney({ region: 'near', cache, edgeDown });
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Load balancing simulator</h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">{balanced.label}</p>
        <Field label="Algorithm" htmlFor="net-lb-alg">
          <select id="net-lb-alg" className={selectClass} value={algorithm} onChange={(event) => setAlgorithm(event.target.value as typeof algorithm)}>
            <option value="round-robin">round-robin</option>
            <option value="least-connections">least-connections</option>
            <option value="weighted">weighted</option>
          </select>
        </Field>
        <label className="mt-2 flex items-center gap-2 text-xs"><input type="checkbox" checked={failB} onChange={(event) => setFailB(event.target.checked)} />Fail web-b health check</label>
        <label className="mt-2 flex items-center gap-2 text-xs"><input type="checkbox" checked={drainA} onChange={(event) => setDrainA(event.target.checked)} />Drain web-a</label>
        <ol className="mt-3 list-decimal pl-5 text-xs">
          {balanced.decisions.map((item) => <li key={item.request}>{item.reason}</li>)}
        </ol>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">CDN request journey</h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">{cdn.label}</p>
        <Field label="Cache result" htmlFor="net-cdn-cache">
          <select id="net-cdn-cache" className={selectClass} value={cache} onChange={(event) => setCache(event.target.value as typeof cache)}>
            <option value="hit">hit</option>
            <option value="miss">miss</option>
            <option value="bypass">bypass</option>
          </select>
        </Field>
        <label className="mt-2 flex items-center gap-2 text-xs"><input type="checkbox" checked={edgeDown} onChange={(event) => setEdgeDown(event.target.checked)} />Fail the near edge</label>
        <ol className="mt-3 list-decimal pl-5 text-xs">{cdn.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        <p className="mt-2 text-xs">Served by {cdn.servedBy}.</p>
        <Button className="mt-2" size="sm" onClick={onComplete}>Record traffic lab</Button>
      </section>
    </>
  );
}

export function TroubleshootExtras() {
  const [id, setId] = useState<(typeof TROUBLESHOOTING_LABS)[number]['id']>('dns-servfail');
  const scenario = TROUBLESHOOTING_LABS.find((item) => item.id === id) ?? TROUBLESHOOTING_LABS[0];
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Network troubleshooting scenarios</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">Generated educational traces. These are not real packet captures.</p>
      <Field label="Scenario" htmlFor="net-ts-lab">
        <select id="net-ts-lab" className={selectClass} value={id} onChange={(event) => setId(event.target.value as typeof id)}>
          {TROUBLESHOOTING_LABS.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
      </Field>
      <p className="mt-2 text-xs"><strong>Symptoms:</strong> {scenario.symptoms}</p>
      <pre className="mt-2 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{scenario.evidence}</pre>
      <p className="mt-2 text-xs"><strong>Commands:</strong> {scenario.commands.join('; ')}</p>
      <p className="mt-1 text-xs"><strong>Observations:</strong> {scenario.observations}</p>
      <p className="mt-1 text-xs"><strong>Root cause:</strong> {scenario.rootCause}</p>
      <p className="mt-1 text-xs"><strong>Correction:</strong> {scenario.correction}</p>
      <p className="mt-1 text-xs"><strong>Prevention:</strong> {scenario.prevention}</p>
    </section>
  );
}

export function CapacitySection() {
  const [rps, setRps] = useState(100);
  const estimate = estimateCapacity({ requestBytes: 500, responseBytes: 1500, requestsPerSecond: rps, linkMbps: 10 });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Network capacity estimator</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">{PROTOCOL_LAB_LABEL}</p>
      <Field label="Requests per second" htmlFor="net-cap-rps">
        <Input id="net-cap-rps" type="number" value={rps} onChange={(event) => setRps(Number(event.target.value))} />
      </Field>
      {estimate.valid ? (
        <p className="mt-2 text-xs">
          Offered load {estimate.bitsPerSecond} bits per second. Utilization {(estimate.utilization * 100).toFixed(1)} percent of a 10 Mbps teaching link.
          One request and response transfer estimate {estimate.transferMs.toFixed(2)} ms. {estimate.notes.join(' ')}
        </p>
      ) : <p className="mt-2 text-xs text-[var(--status-danger)]">{estimate.error}</p>}
      <p className="mt-2 text-xs text-[var(--text-secondary)]">
        Cloud and Kubernetes networking stay on the cloud route. This estimator does not create a VPC, cluster, or provider load balancer.
      </p>
    </section>
  );
}
