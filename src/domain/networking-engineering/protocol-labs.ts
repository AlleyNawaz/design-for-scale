import { calculateCidr } from '@/domain/lab-engines';
import {
  intToIpv4,
  longestPrefixMatch,
  parseIpv4,
  parseIpv6,
  type RouteEntry,
} from './engines';

export const PROTOCOL_LAB_LABEL =
  'Educational model. This lab does not send packets, query live DNS, capture traffic, or run host network commands.';

export interface VlsmNeed {
  name: string;
  hosts: number;
}

export interface VlsmAllocation {
  name: string;
  hostsRequested: number;
  prefix: number;
  cidr: string;
  network: string;
  broadcast: string;
  firstUsable: string;
  lastUsable: string;
  usableHosts: number;
}

export interface VlsmPlan {
  valid: boolean;
  parent: string;
  allocations: VlsmAllocation[];
  unused: string[];
  error?: string;
}

export interface Ipv6PrefixResult {
  valid: boolean;
  input: string;
  address: string;
  prefix: number;
  network: string;
  first: string;
  last: string;
  addressCount: string;
  kind: string;
  notes: string[];
  error?: string;
}

export interface DelayInput {
  bytes: number;
  bandwidthBps: number;
  distanceKm: number;
  propagationKmPerSec: number;
  processingMs: number;
  queueMs: number;
}

export interface DelayResult {
  valid: boolean;
  transmissionMs: number;
  propagationMs: number;
  processingMs: number;
  queueMs: number;
  oneWayMs: number;
  rttMs: number;
  bandwidthDelayProductBits: number;
  notes: string[];
  error?: string;
}

export interface EncapsulationLayer {
  layer: string;
  pdu: string;
  header: string;
  payload: string;
}

export interface SwitchPort {
  id: string;
  mode: 'access' | 'trunk';
  vlan: number;
  allowedVlans?: number[];
}

export interface SwitchFrame {
  ingress: string;
  srcMac: string;
  dstMac: string;
  vlan?: number;
}

export interface SwitchEvent {
  frame: number;
  action: 'learn' | 'forward' | 'flood' | 'drop';
  detail: string;
  egress: string[];
}

export interface MacTableEntry {
  mac: string;
  vlan: number;
  port: string;
}

const MAC_RE = /^[0-9a-f]{2}(:[0-9a-f]{2}){5}$/;
const BROADCAST_MAC = 'ff:ff:ff:ff:ff:ff';

function usableHostsForPrefix(prefix: number): number {
  if (prefix === 32) return 1;
  if (prefix === 31) return 2;
  return 2 ** (32 - prefix) - 2;
}

function prefixForHosts(hosts: number): number | null {
  if (!Number.isInteger(hosts) || hosts < 1) return null;
  for (let prefix = 32; prefix >= 0; prefix -= 1) {
    if (usableHostsForPrefix(prefix) >= hosts) return prefix;
  }
  return null;
}

export function planVlsm(parentCidr: string, needs: VlsmNeed[]): VlsmPlan {
  const parent = calculateCidr(parentCidr);
  if (!parent.valid) {
    return { valid: false, parent: parentCidr, allocations: [], unused: [], error: parent.error };
  }
  if (needs.length === 0 || needs.length > 16) {
    return { valid: false, parent: parentCidr, allocations: [], unused: [], error: 'Provide between 1 and 16 subnet requests.' };
  }
  const prepared = needs.map((need) => ({
    name: need.name.trim(),
    hosts: need.hosts,
    prefix: prefixForHosts(need.hosts),
  }));
  if (prepared.some((need) => !need.name || need.prefix === null)) {
    return { valid: false, parent: parentCidr, allocations: [], unused: [], error: 'Each request needs a name and a positive host count.' };
  }
  prepared.sort((a, b) => (b.prefix === a.prefix ? a.name.localeCompare(b.name) : (a.prefix ?? 32) - (b.prefix ?? 32)));
  const parentNet = parseIpv4(parent.network).integer;
  const parentSize = 2 ** (32 - parent.prefix);
  const parentEnd = parentNet + parentSize;
  let cursor = parentNet;
  const allocations: VlsmAllocation[] = [];
  for (const need of prepared) {
    const prefix = need.prefix ?? 32;
    if (prefix < parent.prefix) {
      return { valid: false, parent: parentCidr, allocations: [], unused: [], error: `${need.name} needs a larger block than ${parent.network}/${parent.prefix}.` };
    }
    const size = 2 ** (32 - prefix);
    const aligned = Math.ceil(cursor / size) * size;
    if (aligned + size > parentEnd) {
      return { valid: false, parent: parentCidr, allocations: [], unused: [], error: `${need.name} does not fit in the remaining parent space.` };
    }
    const cidr = `${intToIpv4(aligned)}/${prefix}`;
    const info = calculateCidr(cidr);
    allocations.push({
      name: need.name,
      hostsRequested: need.hosts,
      prefix,
      cidr,
      network: info.network,
      broadcast: info.broadcast,
      firstUsable: info.firstUsable,
      lastUsable: info.lastUsable,
      usableHosts: info.usableHosts,
    });
    cursor = aligned + size;
  }
  const unused: string[] = [];
  if (cursor < parentEnd) unused.push(`${intToIpv4(cursor)} through ${intToIpv4(parentEnd - 1)} remains unallocated.`);
  return { valid: true, parent: `${parent.network}/${parent.prefix}`, allocations, unused };
}

function ipv6GroupsToBigInt(expanded: string): bigint {
  return expanded.split(':').reduce((value, group) => (value << 16n) + BigInt(Number.parseInt(group, 16)), 0n);
}

function bigIntToIpv6(value: bigint): string {
  const groups: string[] = [];
  let rest = value;
  for (let i = 0; i < 8; i += 1) {
    groups.unshift((rest & 0xffffn).toString(16).padStart(4, '0'));
    rest >>= 16n;
  }
  return groups.join(':');
}

export function calculateIpv6Prefix(input: string): Ipv6PrefixResult {
  const trimmed = input.trim();
  const slash = trimmed.lastIndexOf('/');
  if (slash < 0) {
    return { valid: false, input: trimmed, address: '', prefix: 0, network: '', first: '', last: '', addressCount: '0', kind: 'invalid', notes: [], error: 'Use IPv6 prefix notation such as 2001:db8:1::10/64.' };
  }
  const addressText = trimmed.slice(0, slash);
  const prefix = Number(trimmed.slice(slash + 1));
  const parsed = parseIpv6(addressText);
  if (!parsed.valid) {
    return { valid: false, input: trimmed, address: addressText, prefix, network: '', first: '', last: '', addressCount: '0', kind: 'invalid', notes: [], error: parsed.error };
  }
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 128) {
    return { valid: false, input: trimmed, address: parsed.compressed, prefix, network: '', first: '', last: '', addressCount: '0', kind: parsed.kind, notes: [], error: 'The IPv6 prefix length must be an integer from 0 to 128.' };
  }
  const address = ipv6GroupsToBigInt(parsed.expanded);
  const hostBits = 128n - BigInt(prefix);
  const mask = prefix === 0 ? 0n : ((1n << 128n) - 1n) ^ ((1n << hostBits) - 1n);
  const network = address & mask;
  const last = network | ((1n << hostBits) - 1n);
  const count = 1n << hostBits;
  return {
    valid: true,
    input: trimmed,
    address: parsed.compressed,
    prefix,
    network: `${parseIpv6(bigIntToIpv6(network)).compressed}/${prefix}`,
    first: parseIpv6(bigIntToIpv6(network)).compressed,
    last: parseIpv6(bigIntToIpv6(last)).compressed,
    addressCount: count.toString(),
    kind: parsed.kind,
    notes: [
      'IPv6 has no broadcast address. The last address is the end of the prefix, not an IPv4-style broadcast.',
      'A /64 is the usual interface prefix. This planner does not run SLAAC or Neighbor Discovery.',
      parsed.kind === 'link-local' ? 'Link-local addresses stay on one link and are not forwarded by routers.' : 'Classification uses the teaching ranges already used by the address parser.',
    ],
  };
}

export function calculateDelay(input: DelayInput): DelayResult {
  const values = [input.bytes, input.bandwidthBps, input.distanceKm, input.propagationKmPerSec, input.processingMs, input.queueMs];
  if (values.some((value) => !Number.isFinite(value) || value < 0) || input.bandwidthBps === 0 || input.propagationKmPerSec === 0) {
    return { valid: false, transmissionMs: 0, propagationMs: 0, processingMs: 0, queueMs: 0, oneWayMs: 0, rttMs: 0, bandwidthDelayProductBits: 0, notes: [], error: 'Bytes, distance, processing, and queueing must be zero or greater. Bandwidth and propagation speed must be greater than zero.' };
  }
  const transmissionMs = (input.bytes * 8 * 1000) / input.bandwidthBps;
  const propagationMs = (input.distanceKm / input.propagationKmPerSec) * 1000;
  const oneWayMs = transmissionMs + propagationMs + input.processingMs + input.queueMs;
  const rttMs = oneWayMs * 2;
  const bandwidthDelayProductBits = input.bandwidthBps * (rttMs / 1000);
  return {
    valid: true,
    transmissionMs,
    propagationMs,
    processingMs: input.processingMs,
    queueMs: input.queueMs,
    oneWayMs,
    rttMs,
    bandwidthDelayProductBits,
    notes: [
      'Transmission delay is packet size divided by link bandwidth.',
      'Propagation delay is distance divided by signal speed. A high bandwidth link can still have a large propagation delay.',
      'This estimate uses the supplied numbers. It is not a measured path.',
    ],
  };
}

export function encapsulateHttp(payload: string): { valid: boolean; layers: EncapsulationLayer[]; error?: string; label: string } {
  const text = payload.trim();
  if (!text || text.length > 200) {
    return { valid: false, layers: [], error: 'Enter application data between 1 and 200 characters.', label: PROTOCOL_LAB_LABEL };
  }
  return {
    valid: true,
    label: PROTOCOL_LAB_LABEL,
    layers: [
      { layer: 'Application', pdu: 'HTTP data', header: 'GET /health HTTP/1.1', payload: text },
      { layer: 'Transport', pdu: 'TCP segment', header: 'src port 49152, dst port 443, seq 1001', payload: 'HTTP data' },
      { layer: 'Network', pdu: 'IP packet', header: 'src 192.0.2.10, dst 203.0.113.40, TTL 64', payload: 'TCP segment' },
      { layer: 'Data link', pdu: 'Ethernet frame', header: 'src 02:00:00:00:00:10, dst 02:00:00:00:00:01', payload: 'IP packet' },
      { layer: 'Physical', pdu: 'Bits', header: 'link signal', payload: 'Ethernet frame' },
    ],
  };
}

export const TEACHING_SWITCH_PORTS: SwitchPort[] = [
  { id: 'fa0/1', mode: 'access', vlan: 10 },
  { id: 'fa0/2', mode: 'access', vlan: 10 },
  { id: 'fa0/3', mode: 'access', vlan: 20 },
  { id: 'fa0/4', mode: 'trunk', vlan: 1, allowedVlans: [10, 20] },
];

export const TEACHING_SWITCH_FRAMES: SwitchFrame[] = [
  { ingress: 'fa0/1', srcMac: '02:00:00:00:00:0a', dstMac: '02:00:00:00:00:0b' },
  { ingress: 'fa0/2', srcMac: '02:00:00:00:00:0b', dstMac: '02:00:00:00:00:0a' },
  { ingress: 'fa0/1', srcMac: '02:00:00:00:00:0a', dstMac: '02:00:00:00:00:0c' },
  { ingress: 'fa0/1', srcMac: '02:00:00:00:00:0a', dstMac: BROADCAST_MAC },
];

function portAllows(port: SwitchPort, vlan: number): boolean {
  if (port.mode === 'access') return port.vlan === vlan;
  return (port.allowedVlans ?? []).includes(vlan);
}

export function simulateSwitch(ports: SwitchPort[], frames: SwitchFrame[]): { valid: boolean; table: MacTableEntry[]; events: SwitchEvent[]; error?: string; label: string } {
  if (ports.length === 0 || ports.length > 16 || frames.length === 0 || frames.length > 32) {
    return { valid: false, table: [], events: [], error: 'Use 1 to 16 ports and 1 to 32 frames.', label: PROTOCOL_LAB_LABEL };
  }
  const table: MacTableEntry[] = [];
  const events: SwitchEvent[] = [];
  frames.forEach((frame, index) => {
    const src = frame.srcMac.trim().toLowerCase();
    const dst = frame.dstMac.trim().toLowerCase();
    const ingress = ports.find((port) => port.id === frame.ingress);
    if (!ingress || !MAC_RE.test(src) || !MAC_RE.test(dst)) {
      events.push({ frame: index + 1, action: 'drop', detail: 'The frame has an unknown ingress port or an invalid MAC address.', egress: [] });
      return;
    }
    const vlan = ingress.mode === 'access' ? ingress.vlan : frame.vlan;
    if (!vlan || !portAllows(ingress, vlan)) {
      events.push({ frame: index + 1, action: 'drop', detail: 'The ingress port does not carry this VLAN.', egress: [] });
      return;
    }
    const existing = table.find((entry) => entry.mac === src && entry.vlan === vlan);
    if (!existing) {
      table.push({ mac: src, vlan, port: ingress.id });
      events.push({ frame: index + 1, action: 'learn', detail: `Learned ${src} on ${ingress.id} in VLAN ${vlan}.`, egress: [] });
    } else if (existing.port !== ingress.id) {
      existing.port = ingress.id;
      events.push({ frame: index + 1, action: 'learn', detail: `Moved ${src} to ${ingress.id} in VLAN ${vlan}.`, egress: [] });
    }
    if (dst === BROADCAST_MAC) {
      const egress = ports.filter((port) => port.id !== ingress.id && portAllows(port, vlan)).map((port) => port.id);
      events.push({ frame: index + 1, action: 'flood', detail: `Broadcast in VLAN ${vlan} floods ports in that VLAN only.`, egress });
      return;
    }
    const known = table.find((entry) => entry.mac === dst && entry.vlan === vlan);
    if (known && known.port !== ingress.id) {
      events.push({ frame: index + 1, action: 'forward', detail: `Known destination ${dst} is forwarded only to ${known.port}.`, egress: [known.port] });
      return;
    }
    if (known && known.port === ingress.id) {
      events.push({ frame: index + 1, action: 'drop', detail: 'The destination is already on the ingress port.', egress: [] });
      return;
    }
    const egress = ports.filter((port) => port.id !== ingress.id && portAllows(port, vlan)).map((port) => port.id);
    events.push({ frame: index + 1, action: 'flood', detail: `Unknown unicast ${dst} is flooded inside VLAN ${vlan}. Other VLANs do not receive it.`, egress });
  });
  return { valid: true, table, events, label: PROTOCOL_LAB_LABEL };
}

export interface RouteLink {
  id: string;
  a: string;
  b: string;
  cost: number;
}

export interface RouteLan {
  router: string;
  prefix: string;
}

export const TEACHING_ROUTERS = ['r1', 'r2', 'r3'] as const;
export const TEACHING_LINKS: RouteLink[] = [
  { id: 'r1-r2', a: 'r1', b: 'r2', cost: 1 },
  { id: 'r2-r3', a: 'r2', b: 'r3', cost: 1 },
  { id: 'r1-r3', a: 'r1', b: 'r3', cost: 5 },
];
export const TEACHING_LANS: RouteLan[] = [
  { router: 'r1', prefix: '192.0.2.0/24' },
  { router: 'r3', prefix: '198.51.100.0/24' },
];

function neighbors(router: string, links: RouteLink[]): Array<{ peer: string; cost: number; link: string }> {
  return links.flatMap((link) => {
    if (link.a === router) return [{ peer: link.b, cost: link.cost, link: link.id }];
    if (link.b === router) return [{ peer: link.a, cost: link.cost, link: link.id }];
    return [];
  });
}

function shortestPaths(start: string, routers: readonly string[], links: RouteLink[]): Map<string, { cost: number; nextHop: string }> {
  const dist = new Map<string, number>(routers.map((router) => [router, Number.POSITIVE_INFINITY]));
  const next = new Map<string, string>();
  dist.set(start, 0);
  const pending = new Set(routers);
  while (pending.size > 0) {
    let current: string | null = null;
    let best = Number.POSITIVE_INFINITY;
    for (const router of pending) {
      const value = dist.get(router) ?? Number.POSITIVE_INFINITY;
      if (value < best) {
        best = value;
        current = router;
      }
    }
    if (!current || best === Number.POSITIVE_INFINITY) break;
    pending.delete(current);
    for (const edge of neighbors(current, links)) {
      const candidate = best + edge.cost;
      if (candidate < (dist.get(edge.peer) ?? Number.POSITIVE_INFINITY)) {
        dist.set(edge.peer, candidate);
        next.set(edge.peer, current === start ? edge.peer : (next.get(current) ?? edge.peer));
      }
    }
  }
  const result = new Map<string, { cost: number; nextHop: string }>();
  for (const router of routers) {
    if (router === start) continue;
    const cost = dist.get(router) ?? Number.POSITIVE_INFINITY;
    const hop = next.get(router);
    if (hop && Number.isFinite(cost)) result.set(router, { cost, nextHop: hop });
  }
  return result;
}

export function buildTeachingRoutes(failedLinkIds: string[] = []): Record<string, RouteEntry[]> {
  const links = TEACHING_LINKS.filter((link) => !failedLinkIds.includes(link.id));
  const tables: Record<string, RouteEntry[]> = {};
  for (const router of TEACHING_ROUTERS) {
    const paths = shortestPaths(router, TEACHING_ROUTERS, links);
    const routes: RouteEntry[] = [];
    for (const lan of TEACHING_LANS) {
      if (lan.router === router) {
        routes.push({ prefix: lan.prefix, nextHop: 'connected', iface: 'lan', metric: 0 });
        continue;
      }
      const path = paths.get(lan.router);
      if (path) routes.push({ prefix: lan.prefix, nextHop: path.nextHop, iface: path.nextHop, metric: path.cost });
    }
    tables[router] = routes;
  }
  return tables;
}

export interface RouteHop {
  router: string;
  ttl: number;
  matched: string;
  nextHop: string;
  decision: string;
}

export function traceTeachingRoute(destination: string, failedLinkIds: string[] = [], ttl = 8): {
  valid: boolean;
  delivered: boolean;
  loop: boolean;
  hops: RouteHop[];
  summary: string;
  label: string;
  error?: string;
} {
  const dest = parseIpv4(destination);
  if (!dest.valid) {
    return { valid: false, delivered: false, loop: false, hops: [], summary: '', label: PROTOCOL_LAB_LABEL, error: dest.error };
  }
  if (!Number.isInteger(ttl) || ttl < 1 || ttl > 16) {
    return { valid: false, delivered: false, loop: false, hops: [], summary: '', label: PROTOCOL_LAB_LABEL, error: 'TTL must be an integer from 1 to 16 in this lab.' };
  }
  const tables = buildTeachingRoutes(failedLinkIds);
  const hops: RouteHop[] = [];
  const seen = new Set<string>();
  let router = 'r1';
  let remaining = ttl;
  while (remaining > 0) {
    if (seen.has(router)) {
      return { valid: true, delivered: false, loop: true, hops, summary: `A loop returned to ${router} before delivery.`, label: PROTOCOL_LAB_LABEL };
    }
    seen.add(router);
    const decision = longestPrefixMatch(dest.address, tables[router] ?? []);
    if (!decision.matched) {
      hops.push({ router, ttl: remaining, matched: 'none', nextHop: 'none', decision: decision.reason });
      return { valid: true, delivered: false, loop: false, hops, summary: `${router} has no route for ${dest.address}.`, label: PROTOCOL_LAB_LABEL };
    }
    hops.push({
      router,
      ttl: remaining,
      matched: decision.matched.prefix,
      nextHop: decision.matched.nextHop,
      decision: decision.reason,
    });
    if (decision.matched.nextHop === 'connected') {
      return { valid: true, delivered: true, loop: false, hops, summary: `${router} delivered ${dest.address} on a connected prefix.`, label: PROTOCOL_LAB_LABEL };
    }
    router = decision.matched.nextHop;
    remaining -= 1;
  }
  return { valid: true, delivered: false, loop: seen.size < hops.length || hops.length >= ttl, hops, summary: 'TTL expired before delivery.', label: PROTOCOL_LAB_LABEL };
}

export function detectStaticLoop(destination: string): { loop: boolean; hops: string[]; summary: string } {
  const tables: Record<string, RouteEntry[]> = {
    r1: [{ prefix: '0.0.0.0/0', nextHop: 'r2', iface: 'r2', metric: 1 }],
    r2: [{ prefix: '0.0.0.0/0', nextHop: 'r1', iface: 'r1', metric: 1 }],
  };
  const hops: string[] = [];
  let router = 'r1';
  for (let ttl = 4; ttl > 0; ttl -= 1) {
    hops.push(router);
    const decision = longestPrefixMatch(destination, tables[router] ?? []);
    if (!decision.matched) return { loop: false, hops, summary: 'No route.' };
    router = decision.matched.nextHop;
    if (hops.includes(router)) {
      hops.push(router);
      return { loop: true, hops, summary: 'The default routes point at each other. TTL eventually expires.' };
    }
  }
  return { loop: false, hops, summary: 'No loop observed in the hop limit.' };
}

export interface TcpMessage {
  step: number;
  from: 'client' | 'server' | 'network';
  flags: string;
  seq: number;
  ack: number;
  length: number;
  note: string;
}

export interface TcpSession {
  clientState: string;
  serverState: string;
  clientSeq: number;
  serverSeq: number;
  clientAck: number;
  serverAck: number;
  window: number;
  unacked: number;
  lost: boolean;
  messages: TcpMessage[];
  label: string;
}

export function createTcpSession(): TcpSession {
  return {
    clientState: 'CLOSED',
    serverState: 'LISTEN',
    clientSeq: 1000,
    serverSeq: 5000,
    clientAck: 0,
    serverAck: 0,
    window: 200,
    unacked: 0,
    lost: false,
    messages: [],
    label: PROTOCOL_LAB_LABEL,
  };
}

function pushMessage(session: TcpSession, message: Omit<TcpMessage, 'step'>): void {
  session.messages.push({ ...message, step: session.messages.length + 1 });
}

export function stepTcpSession(session: TcpSession, action: 'handshake' | 'send' | 'lose' | 'ack' | 'retransmit' | 'close'): TcpSession {
  const next: TcpSession = { ...session, messages: [...session.messages] };
  if (action === 'handshake') {
    if (next.clientState !== 'CLOSED') return next;
    pushMessage(next, { from: 'client', flags: 'SYN', seq: next.clientSeq, ack: 0, length: 0, note: 'Client chooses ISN 1000 and sends SYN.' });
    next.clientState = 'SYN_SENT';
    pushMessage(next, { from: 'server', flags: 'SYN,ACK', seq: next.serverSeq, ack: next.clientSeq + 1, length: 0, note: 'Server chooses ISN 5000 and acknowledges the client SYN.' });
    next.serverState = 'SYN_RECEIVED';
    next.clientAck = next.serverSeq + 1;
    pushMessage(next, { from: 'client', flags: 'ACK', seq: next.clientSeq + 1, ack: next.serverSeq + 1, length: 0, note: 'Client acknowledges the server SYN. Both sides are ESTABLISHED.' });
    next.clientSeq += 1;
    next.serverSeq += 1;
    next.clientState = 'ESTABLISHED';
    next.serverState = 'ESTABLISHED';
    return next;
  }
  if (next.clientState !== 'ESTABLISHED' && action !== 'close') return next;
  if (action === 'send') {
    if (next.unacked + 100 > next.window) {
      pushMessage(next, { from: 'client', flags: 'WAIT', seq: next.clientSeq, ack: next.clientAck, length: 0, note: 'The send window has no room for another 100-byte segment.' });
      return next;
    }
    pushMessage(next, { from: 'client', flags: 'PSH,ACK', seq: next.clientSeq, ack: next.clientAck, length: 100, note: 'Client sends 100 bytes.' });
    next.unacked += 100;
    next.lost = false;
    return next;
  }
  if (action === 'lose') {
    if (next.unacked === 0) return next;
    next.lost = true;
    pushMessage(next, { from: 'network', flags: 'DROP', seq: next.clientSeq, ack: next.clientAck, length: 100, note: 'The segment is lost. The server does not advance its ACK.' });
    return next;
  }
  if (action === 'ack') {
    if (next.unacked === 0 || next.lost) {
      pushMessage(next, { from: 'server', flags: 'ACK', seq: next.serverSeq, ack: next.serverAck || next.clientSeq, length: 0, note: next.lost ? 'No new data arrived, so the ACK does not cover the lost segment.' : 'There is no unacknowledged data.' });
      return next;
    }
    next.serverAck = next.clientSeq + next.unacked;
    next.clientSeq += next.unacked;
    next.unacked = 0;
    pushMessage(next, { from: 'server', flags: 'ACK', seq: next.serverSeq, ack: next.serverAck, length: 0, note: 'Server acknowledges the received bytes. The client may send more data within the window.' });
    return next;
  }
  if (action === 'retransmit') {
    if (!next.lost || next.unacked === 0) return next;
    next.lost = false;
    pushMessage(next, { from: 'client', flags: 'PSH,ACK', seq: next.clientSeq, ack: next.clientAck, length: 100, note: 'Client retransmits the same sequence numbers after loss.' });
    return next;
  }
  if (action === 'close' && next.clientState === 'ESTABLISHED') {
    pushMessage(next, { from: 'client', flags: 'FIN,ACK', seq: next.clientSeq, ack: next.clientAck, length: 0, note: 'Client starts an orderly close.' });
    next.clientState = 'FIN_WAIT_1';
    pushMessage(next, { from: 'server', flags: 'ACK', seq: next.serverSeq, ack: next.clientSeq + 1, length: 0, note: 'Server acknowledges the FIN and may still send data.' });
    next.clientState = 'FIN_WAIT_2';
    next.serverState = 'CLOSE_WAIT';
    pushMessage(next, { from: 'server', flags: 'FIN,ACK', seq: next.serverSeq, ack: next.clientSeq + 1, length: 0, note: 'Server sends its FIN.' });
    next.serverState = 'LAST_ACK';
    pushMessage(next, { from: 'client', flags: 'ACK', seq: next.clientSeq + 1, ack: next.serverSeq + 1, length: 0, note: 'Client acknowledges the server FIN and enters TIME_WAIT in this model.' });
    next.clientState = 'TIME_WAIT';
    next.serverState = 'CLOSED';
    return next;
  }
  return next;
}

export interface CongestionTick {
  tick: number;
  cwnd: number;
  ssthresh: number;
  queue: number;
  delivered: number;
  drops: number;
  phase: string;
}

export function simulateCongestion(input: {
  ticks: number;
  queueLimit: number;
  linkRate: number;
  startCwnd?: number;
  startSsthresh?: number;
}): { valid: boolean; ticks: CongestionTick[]; error?: string; label: string } {
  if (![input.ticks, input.queueLimit, input.linkRate].every((value) => Number.isInteger(value) && value > 0) || input.ticks > 24 || input.queueLimit > 40 || input.linkRate > 20) {
    return { valid: false, ticks: [], error: 'Use 1 to 24 ticks, a queue limit from 1 to 40, and a link rate from 1 to 20.', label: PROTOCOL_LAB_LABEL };
  }
  let cwnd = input.startCwnd ?? 1;
  let ssthresh = input.startSsthresh ?? 8;
  let queue = 0;
  const ticks: CongestionTick[] = [];
  for (let tick = 1; tick <= input.ticks; tick += 1) {
    queue += cwnd;
    const delivered = Math.min(queue, input.linkRate);
    queue -= delivered;
    let drops = 0;
    let phase = cwnd < ssthresh ? 'slow start' : 'congestion avoidance';
    if (queue > input.queueLimit) {
      drops = queue - input.queueLimit;
      queue = input.queueLimit;
      ssthresh = Math.max(1, Math.floor(cwnd / 2));
      cwnd = 1;
      phase = 'loss recovery';
    } else if (cwnd < ssthresh) {
      cwnd *= 2;
    } else {
      cwnd += 1;
    }
    ticks.push({ tick, cwnd, ssthresh, queue, delivered, drops, phase });
  }
  return { valid: true, ticks, label: PROTOCOL_LAB_LABEL };
}

export type DnsRecordType = 'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT' | 'NS' | 'SOA' | 'PTR' | 'SRV' | 'NXDOMAIN';

export interface DnsZoneRecord {
  name: string;
  type: DnsRecordType;
  value: string;
  ttl: number;
}

export const TEACHING_DNS_ZONE: DnsZoneRecord[] = [
  { name: 'api.example.test', type: 'A', value: '203.0.113.40', ttl: 60 },
  { name: 'www.example.test', type: 'CNAME', value: 'edge.example.test', ttl: 120 },
  { name: 'edge.example.test', type: 'A', value: '203.0.113.80', ttl: 30 },
  { name: 'ipv6.example.test', type: 'AAAA', value: '2001:db8::40', ttl: 60 },
  { name: 'example.test', type: 'MX', value: '10 mail.example.test', ttl: 300 },
  { name: 'example.test', type: 'TXT', value: 'v=teaching1', ttl: 300 },
  { name: 'example.test', type: 'NS', value: 'ns1.example.test', ttl: 300 },
  { name: 'example.test', type: 'SOA', value: 'ns1.example.test hostmaster.example.test 1', ttl: 300 },
  { name: '40.113.0.203.in-addr.arpa', type: 'PTR', value: 'api.example.test', ttl: 60 },
  { name: '_https._tcp.example.test', type: 'SRV', value: '0 1 443 api.example.test', ttl: 60 },
];

export function queryTeachingDns(input: {
  name: string;
  type: DnsRecordType;
  cacheEnabled: boolean;
  cachedTtl: number;
  stale: boolean;
  fail: boolean;
}): { ok: boolean; answer: string; steps: string[]; fromCache: boolean; stale: boolean; label: string } {
  const name = input.name.trim().toLowerCase();
  const label = 'Educational DNS model. Caches are per resolver, not one global cache.';
  if (input.fail) {
    return { ok: false, answer: 'SERVFAIL', steps: ['The teaching resolver returns SERVFAIL.', 'This is not the same as NXDOMAIN.'], fromCache: false, stale: false, label };
  }
  if (input.cacheEnabled && input.cachedTtl > 0) {
    return { ok: true, answer: `${input.type} cached`, steps: [`Local cache hit with TTL ${input.cachedTtl}.`, 'Root, TLD, and authoritative servers were not asked in this model.'], fromCache: true, stale: false, label };
  }
  if (input.cacheEnabled && input.stale && input.cachedTtl <= 0) {
    return { ok: true, answer: `${input.type} stale`, steps: ['The cached TTL has expired.', 'This resolver still shows the stale record because the lab enabled stale display.', 'Another resolver with a fresh cache can already show a different answer.'], fromCache: true, stale: true, label };
  }
  const record = TEACHING_DNS_ZONE.find((item) => item.name === name && item.type === input.type);
  const steps = [
    `Cache miss for ${name} ${input.type}.`,
    'The stub resolver asks one recursive resolver. Other resolvers keep their own caches.',
    'The recursive resolver follows root, TLD, and authoritative referrals for the teaching zone.',
  ];
  if (!record) {
    steps.push('The authoritative server returns NXDOMAIN for this name and type.');
    return { ok: false, answer: 'NXDOMAIN', steps, fromCache: false, stale: false, label };
  }
  steps.push(`Authoritative answer ${record.type} ${record.value} with TTL ${record.ttl}.`);
  return { ok: true, answer: `${record.type} ${record.value}`, steps, fromCache: false, stale: false, label };
}

export function inspectHttpRequest(raw: string): { valid: boolean; method: string; path: string; version: string; headers: Record<string, string>; notes: string[]; error?: string } {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const requestLine = lines[0]?.trim() ?? '';
  const match = requestLine.match(/^(GET|HEAD|POST|PUT|PATCH|DELETE) (\S+) (HTTP\/1\.[01])$/);
  if (!match) {
    return { valid: false, method: '', path: '', version: '', headers: {}, notes: [], error: 'Use an HTTP/1.x request line such as GET /health HTTP/1.1.' };
  }
  const headers: Record<string, string> = {};
  for (const line of lines.slice(1)) {
    if (!line.trim()) break;
    const split = line.indexOf(':');
    if (split < 1) return { valid: false, method: match[1], path: match[2], version: match[3], headers, notes: [], error: 'Each header needs a name and a colon.' };
    headers[line.slice(0, split).trim().toLowerCase()] = line.slice(split + 1).trim();
  }
  const notes = [
    'This inspector parses a teaching request. It does not send the request.',
    match[1] === 'GET' || match[1] === 'HEAD' ? `${match[1]} is a safe method.` : `${match[1]} is not a safe method.`,
    match[1] === 'GET' || match[1] === 'HEAD' || match[1] === 'PUT' || match[1] === 'DELETE' ? `${match[1]} is idempotent in HTTP semantics.` : `${match[1]} is not defined as idempotent.`,
    headers.connection === 'keep-alive' || match[3] === 'HTTP/1.1' ? 'HTTP/1.1 defaults to persistent connections unless Connection: close is set.' : 'Connection reuse depends on the version and headers.',
    headers['if-none-match'] ? 'A conditional request can return 304 when the validator still matches.' : 'No conditional validator was supplied.',
  ];
  return { valid: true, method: match[1], path: match[2], version: match[3], headers, notes };
}

export function simulateTlsHandshake(input: {
  version: 'TLS 1.2' | 'TLS 1.3';
  expired: boolean;
  hostnameMismatch: boolean;
  mutual: boolean;
}): { ok: boolean; steps: string[]; label: string } {
  const label = 'Educational TLS visualization. No private key is shown and no real handshake is performed.';
  const steps = [
    `Client sends ClientHello with SNI api.example.test and offers ${input.version}.`,
    'Server selects the protocol and cipher parameters.',
  ];
  if (input.version === 'TLS 1.2') {
    steps.push('TLS 1.2 then exchanges certificate, server key exchange or RSA material, and a separate Finished flight. This teaching list is not a packet capture.');
  } else {
    steps.push('TLS 1.3 encrypts the certificate after the key share, so the handshake has fewer cleartext flights than TLS 1.2.');
  }
  steps.push('Server presents a certificate chain for api.example.test.');
  if (input.expired) {
    steps.push('Certificate validation fails because notAfter is in the past.');
    return { ok: false, steps, label };
  }
  if (input.hostnameMismatch) {
    steps.push('Certificate validation fails because the requested name is not in the certificate.');
    return { ok: false, steps, label };
  }
  steps.push('Client checks trust anchor, name, and dates. Revocation checking depends on client configuration.');
  if (input.mutual) steps.push('Mutual TLS also asks the client for a certificate. The server validates that client identity.');
  steps.push('Both sides derive traffic keys. Application data is then encrypted.');
  steps.push(input.version === 'TLS 1.3' ? 'TLS 1.3 can offer forward secrecy with ephemeral key exchange and optional 0-RTT resumption, which has replay limits.' : 'TLS 1.2 can provide forward secrecy when an ephemeral key exchange is negotiated.');
  return { ok: true, steps, label };
}

export interface Backend {
  id: string;
  weight: number;
  healthy: boolean;
  draining: boolean;
  connections: number;
}

export function simulateLoadBalance(input: {
  algorithm: 'round-robin' | 'least-connections' | 'weighted';
  backends: Backend[];
  requests: number;
}): { valid: boolean; decisions: Array<{ request: number; backend: string | null; reason: string }>; error?: string; label: string } {
  if (input.backends.length === 0 || input.backends.length > 8 || !Number.isInteger(input.requests) || input.requests < 1 || input.requests > 20) {
    return { valid: false, decisions: [], error: 'Use 1 to 8 backends and 1 to 20 requests.', label: PROTOCOL_LAB_LABEL };
  }
  const backends = input.backends.map((backend) => ({ ...backend }));
  const decisions: Array<{ request: number; backend: string | null; reason: string }> = [];
  let cursor = 0;
  for (let request = 1; request <= input.requests; request += 1) {
    const eligible = backends.filter((backend) => backend.healthy && !backend.draining);
    if (eligible.length === 0) {
      decisions.push({ request, backend: null, reason: 'No healthy backend is accepting new requests.' });
      continue;
    }
    let chosen = eligible[0];
    if (input.algorithm === 'round-robin') {
      chosen = eligible[cursor % eligible.length];
      cursor += 1;
    } else if (input.algorithm === 'least-connections') {
      chosen = [...eligible].sort((a, b) => a.connections - b.connections || a.id.localeCompare(b.id))[0];
    } else {
      const total = eligible.reduce((sum, backend) => sum + Math.max(1, backend.weight), 0);
      let slot = (request - 1) % total;
      chosen = eligible[0];
      for (const backend of eligible) {
        slot -= Math.max(1, backend.weight);
        if (slot < 0) {
          chosen = backend;
          break;
        }
      }
    }
    chosen.connections += 1;
    decisions.push({ request, backend: chosen.id, reason: `${input.algorithm} selected ${chosen.id}. Draining and unhealthy backends were skipped.` });
  }
  return { valid: true, decisions, label: PROTOCOL_LAB_LABEL };
}

export function simulateCdnJourney(input: { region: 'near' | 'far'; cache: 'hit' | 'miss' | 'bypass'; edgeDown: boolean }): {
  steps: string[];
  servedBy: string;
  label: string;
} {
  const label = 'Educational CDN model. This is not a real CDN provider and it does not fetch a URL.';
  const steps = ['Client asks DNS for www.example.test.', 'The teaching DNS answer selects an edge for the client region.'];
  if (input.edgeDown) {
    steps.push('The selected edge fails its health check.', 'Steering chooses the remaining edge. A cached DNS answer can delay that change until TTL expires.');
  }
  const edge = input.region === 'near' && !input.edgeDown ? 'edge-near' : 'edge-far';
  steps.push(`Request arrives at ${edge}.`);
  if (input.cache === 'bypass') {
    steps.push('The cache key is marked private, so the edge forwards to the origin shield.');
    steps.push('Origin returns the response. The edge does not store a shared copy.');
    return { steps, servedBy: 'origin', label };
  }
  if (input.cache === 'hit') {
    steps.push('Cache lookup hits on host and path. The origin is not contacted.');
    return { steps, servedBy: edge, label };
  }
  steps.push('Cache lookup misses.', 'Edge asks the origin shield, then the origin.', 'The response is stored with the teaching TTL and returned to the client.');
  return { steps, servedBy: 'origin', label };
}

export function simulateSocketLifecycle(protocol: 'tcp' | 'udp'): { steps: string[]; label: string } {
  const label = 'Educational socket lifecycle. The browser does not open a host socket in this lab.';
  if (protocol === 'udp') {
    return {
      label,
      steps: [
        'socket creates a UDP endpoint.',
        'bind attaches a local address and port.',
        'sendto writes one datagram. Message boundaries stay intact.',
        'recvfrom reads one datagram or reports that none is ready.',
        'close releases the endpoint. There is no TCP handshake.',
      ],
    };
  }
  return {
    label,
    steps: [
      'Server calls socket, bind, and listen.',
      'Client calls socket and connect. The TCP handshake happens underneath.',
      'Server accept returns a connected socket for that client.',
      'send and recv move a byte stream. A read can return fewer bytes than requested.',
      'A non-blocking socket reports that it would block instead of waiting forever.',
      'epoll or another readiness API can watch many sockets. This lab does not call the host kernel.',
      'shutdown and close end the connection. A reset is an abortive close.',
    ],
  };
}

export const TROUBLESHOOTING_LABS = [
  {
    id: 'dns-servfail',
    title: 'DNS SERVFAIL',
    symptoms: 'The browser says the host could not be found.',
    evidence: 'teaching dig api.example.test\nstatus: SERVFAIL\nANSWER: 0',
    commands: ['dig api.example.test', 'Compare NXDOMAIN with SERVFAIL'],
    observations: 'The name did not resolve. SERVFAIL means the resolver failed. NXDOMAIN means the name does not exist.',
    rootCause: 'The teaching resolver could not complete recursion.',
    correction: 'Check resolver reachability and authoritative data. Do not change the application port first.',
    prevention: 'Monitor resolver health and keep a documented secondary resolver.',
  },
  {
    id: 'tcp-timeout',
    title: 'TCP timeout',
    symptoms: 'The client waits and then fails.',
    evidence: 'teaching curl https://203.0.113.40\nfailed: timed out',
    commands: ['curl with a timeout', 'Check whether a firewall drops rather than rejects'],
    observations: 'No RST arrived. Packets may have been dropped, or the return path failed.',
    rootCause: 'The teaching path discarded the handshake.',
    correction: 'Inspect routing, security policy, and the return path.',
    prevention: 'Alert on handshake failures separately from application errors.',
  },
  {
    id: 'tcp-refused',
    title: 'Connection refused',
    symptoms: 'The client fails immediately.',
    evidence: 'teaching connect 203.0.113.40:443\nconnection refused',
    commands: ['ss or a teaching connect check'],
    observations: 'A host answered with RST. The path is up.',
    rootCause: 'Nothing accepted TCP/443, or a middlebox rejected the port.',
    correction: 'Check the listener and the local policy on the destination.',
    prevention: 'Keep service health checks on the application port, not only ping.',
  },
  {
    id: 'tls-expired',
    title: 'Expired certificate',
    symptoms: 'HTTPS fails after TCP connects.',
    evidence: 'teaching certificate check\nverify error: certificate has expired',
    commands: ['Inspect certificate dates and names'],
    observations: 'Name resolution and TCP worked. Certificate validation failed.',
    rootCause: 'The teaching certificate notAfter date is in the past.',
    correction: 'Replace the certificate and confirm the chain and hostname.',
    prevention: 'Alert before expiry and automate renewal.',
  },
  {
    id: 'mtu-blackhole',
    title: 'MTU black hole',
    symptoms: 'Small requests work and large uploads stall.',
    evidence: 'teaching path check\npmtu 1400\nlarge packet dropped with DF set',
    commands: ['Compare small and large requests', 'Inspect whether ICMP Packet Too Big is filtered'],
    observations: 'The next hop MTU is smaller than the sender assumes.',
    rootCause: 'Path MTU discovery failed because the needed ICMP message was filtered.',
    correction: 'Allow the ICMP messages path MTU discovery needs, or clamp MSS where that is the documented control.',
    prevention: 'Test large packets after any tunnel or MTU change.',
  },
  {
    id: 'pool-exhaustion',
    title: 'Connection pool exhaustion',
    symptoms: 'New requests wait even though the server is up.',
    evidence: 'teaching pool\nactive 50\nidle 0\nwaiters 12',
    commands: ['Inspect pool metrics', 'Compare client timeout with server accept queue'],
    observations: 'The network path works. Clients are waiting for a free connection.',
    rootCause: 'The pool reached its limit and requests queued.',
    correction: 'Find slow queries or leaked connections before raising the pool blindly.',
    prevention: 'Bound pool size, set timeouts, and shed load when waiters grow.',
  },
] as const;

export function estimateCapacity(input: {
  requestBytes: number;
  responseBytes: number;
  requestsPerSecond: number;
  linkMbps: number;
}): { valid: boolean; bitsPerSecond: number; utilization: number; transferMs: number; notes: string[]; error?: string } {
  if (![input.requestBytes, input.responseBytes, input.requestsPerSecond, input.linkMbps].every((value) => Number.isFinite(value) && value > 0)) {
    return { valid: false, bitsPerSecond: 0, utilization: 0, transferMs: 0, notes: [], error: 'Sizes, request rate, and link capacity must be greater than zero.' };
  }
  const bitsPerSecond = (input.requestBytes + input.responseBytes) * 8 * input.requestsPerSecond;
  const utilization = bitsPerSecond / (input.linkMbps * 1_000_000);
  const transferMs = ((input.requestBytes + input.responseBytes) * 8 * 1000) / (input.linkMbps * 1_000_000);
  return {
    valid: true,
    bitsPerSecond,
    utilization,
    transferMs,
    notes: [
      'This estimate counts request and response bytes only. It ignores headers beyond the supplied sizes, TLS overhead, and retransmissions.',
      'Utilization above 1 means the offered load exceeds the named link capacity in this model.',
      'The result is a theoretical estimate, not a measured throughput.',
    ],
  };
}
