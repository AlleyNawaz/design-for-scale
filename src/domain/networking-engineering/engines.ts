import { calculateCidr, type CidrResult } from '@/domain/lab-engines';

export const SIMULATION_LABEL =
  'Educational simulation. This page does not send packets, query live DNS, capture traffic, or probe external hosts.';

export interface Ipv4Parse {
  valid: boolean;
  address: string;
  octets: [number, number, number, number];
  integer: number;
  binary: string;
  error?: string;
}

export interface Ipv6Parse {
  valid: boolean;
  input: string;
  expanded: string;
  compressed: string;
  kind: string;
  error?: string;
}

export interface AddressClass {
  address: string;
  valid: boolean;
  scope: string;
  notes: string[];
}

export interface SubnetDivision {
  valid: boolean;
  parent: string;
  newPrefix: number;
  subnetCount: number;
  subnets: Array<{ cidr: string; network: string; broadcast: string; firstUsable: string; lastUsable: string; usableHosts: number }>;
  error?: string;
}

export interface RouteEntry {
  prefix: string;
  nextHop: string;
  iface: string;
  metric: number;
}

export interface RouteDecision {
  valid: boolean;
  destination: string;
  matched: RouteEntry | null;
  reason: string;
  candidates: RouteEntry[];
  error?: string;
}

export interface NatMapping {
  protocol: 'tcp' | 'udp';
  insideLocal: string;
  insideLocalPort: number;
  insideGlobal: string;
  insideGlobalPort: number;
}

export interface NatResult {
  valid: boolean;
  direction: 'outbound' | 'inbound';
  original: string;
  rewritten: string;
  mapping: NatMapping | null;
  notes: string[];
  error?: string;
}

export type PacketFailure =
  | 'none'
  | 'missing-route'
  | 'incorrect-subnet'
  | 'dns-failure'
  | 'blocked-port'
  | 'firewall-reject'
  | 'packet-loss'
  | 'mtu-mismatch'
  | 'unavailable-destination'
  | 'expired-certificate';

export interface PacketHop {
  step: number;
  device: string;
  action: string;
  src: string;
  dst: string;
  protocol: string;
  ports: string;
  headers: string;
  decision: string;
}

export interface PacketJourney {
  ok: boolean;
  failure: PacketFailure;
  label: string;
  hops: PacketHop[];
  responseHops: PacketHop[];
  summary: string;
}

export interface DnsCacheEntry {
  name: string;
  type: 'A' | 'AAAA' | 'CNAME' | 'NXDOMAIN';
  value: string;
  ttl: number;
}

export interface DnsResolution {
  ok: boolean;
  name: string;
  fromCache: boolean;
  steps: string[];
  answer: string;
  remainingTtl: number;
  label: string;
}

export interface HttpBuildInput {
  version: 'HTTP/1.1' | 'HTTP/2' | 'HTTP/3';
  method: string;
  path: string;
  host: string;
  headers: Record<string, string>;
  body: string;
}

export interface HttpBuildResult {
  valid: boolean;
  request: string;
  response: string;
  notes: string[];
  error?: string;
}

export type TcpState =
  | 'CLOSED'
  | 'LISTEN'
  | 'SYN_SENT'
  | 'SYN_RECEIVED'
  | 'ESTABLISHED'
  | 'FIN_WAIT_1'
  | 'FIN_WAIT_2'
  | 'CLOSE_WAIT'
  | 'LAST_ACK'
  | 'TIME_WAIT'
  | 'CLOSING';

export interface TcpTransition {
  from: TcpState;
  event: string;
  to: TcpState;
  note: string;
}

const IPV4_RE = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

export function parseIpv4(input: string): Ipv4Parse {
  const trimmed = input.trim();
  const match = trimmed.match(IPV4_RE);
  if (!match) {
    return { valid: false, address: trimmed, octets: [0, 0, 0, 0], integer: 0, binary: '', error: 'Enter a dotted IPv4 address such as 192.0.2.10.' };
  }
  const octets = match.slice(1, 5).map(Number) as [number, number, number, number];
  if (octets.some((octet) => octet < 0 || octet > 255 || !Number.isInteger(octet))) {
    return { valid: false, address: trimmed, octets, integer: 0, binary: '', error: 'Each IPv4 octet must be an integer from 0 to 255.' };
  }
  const integer = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  return {
    valid: true,
    address: octets.join('.'),
    octets,
    integer,
    binary: octets.map((octet) => octet.toString(2).padStart(8, '0')).join('.'),
  };
}

export function ipv4FromBinary(binary: string): Ipv4Parse {
  const parts = binary.trim().split('.');
  if (parts.length !== 4 || parts.some((part) => !/^[01]{8}$/.test(part))) {
    return { valid: false, address: binary, octets: [0, 0, 0, 0], integer: 0, binary, error: 'Binary IPv4 needs four 8-bit groups, such as 11000000.00000000.00000010.00001010.' };
  }
  return parseIpv4(parts.map((part) => String(Number.parseInt(part, 2))).join('.'));
}

export function intToIpv4(value: number): string {
  const n = value >>> 0;
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

export function classifyIpv4(input: string): AddressClass {
  const parsed = parseIpv4(input);
  if (!parsed.valid) return { address: input, valid: false, scope: 'invalid', notes: [parsed.error ?? 'Invalid address.'] };
  const [a, b] = parsed.octets;
  const notes: string[] = [];
  let scope = 'public unicast';
  if (a === 127) {
    scope = 'loopback';
    notes.push('127.0.0.0/8 stays on the local host.');
  } else if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) {
    scope = 'private';
    notes.push('RFC 1918 private space is not routed on the public internet.');
  } else if (a === 169 && b === 254) {
    scope = 'link-local';
    notes.push('169.254.0.0/16 is IPv4 link-local and is not forwarded by routers.');
  } else if (a >= 224 && a <= 239) {
    scope = 'multicast';
    notes.push('224.0.0.0/4 is IPv4 multicast.');
  } else if (parsed.address === '255.255.255.255') {
    scope = 'limited broadcast';
    notes.push('255.255.255.255 is the limited broadcast address.');
  } else if (a === 0) {
    scope = 'this network';
    notes.push('0.0.0.0/8 is used for unspecified or this-network addresses.');
  } else if (a === 100 && b >= 64 && b <= 127) {
    scope = 'shared address space';
    notes.push('100.64.0.0/10 is used for carrier-grade NAT shared space.');
  } else if (a >= 240) {
    scope = 'reserved';
    notes.push('240.0.0.0/4 is reserved.');
  } else {
    notes.push('This address is treated as ordinary public unicast unless a more specific registry says otherwise.');
  }
  return { address: parsed.address, valid: true, scope, notes };
}

export function calculateSubnet(input: string): CidrResult {
  return calculateCidr(input);
}

export function prefixToMask(prefix: number): string | null {
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  return intToIpv4(mask);
}

export function divideSubnet(parentCidr: string, newPrefix: number): SubnetDivision {
  const parent = calculateCidr(parentCidr);
  if (!parent.valid) {
    return { valid: false, parent: parentCidr, newPrefix, subnetCount: 0, subnets: [], error: parent.error };
  }
  if (!Number.isInteger(newPrefix) || newPrefix < parent.prefix || newPrefix > 32) {
    return { valid: false, parent: parentCidr, newPrefix, subnetCount: 0, subnets: [], error: 'The new prefix must be an integer from the parent prefix through /32.' };
  }
  const bits = newPrefix - parent.prefix;
  if (bits > 8) {
    return { valid: false, parent: parentCidr, newPrefix, subnetCount: 0, subnets: [], error: 'This teaching lab divides at most 8 extra prefix bits at once.' };
  }
  const subnetCount = 2 ** bits;
  const parentNet = parseIpv4(parent.network).integer;
  const size = 2 ** (32 - newPrefix);
  const subnets = Array.from({ length: subnetCount }, (_, index) => {
    const networkInt = (parentNet + index * size) >>> 0;
    const cidr = `${intToIpv4(networkInt)}/${newPrefix}`;
    const info = calculateCidr(cidr);
    return {
      cidr,
      network: info.network,
      broadcast: info.broadcast,
      firstUsable: info.firstUsable,
      lastUsable: info.lastUsable,
      usableHosts: info.usableHosts,
    };
  });
  return { valid: true, parent: `${parent.network}/${parent.prefix}`, newPrefix, subnetCount, subnets };
}

export function addressInSubnet(address: string, cidr: string): { valid: boolean; inside: boolean; error?: string } {
  const parsed = parseIpv4(address);
  const subnet = calculateCidr(cidr.includes('/') ? cidr : `${cidr}/32`);
  if (!parsed.valid) return { valid: false, inside: false, error: parsed.error };
  if (!subnet.valid) return { valid: false, inside: false, error: subnet.error };
  const mask = subnet.prefix === 0 ? 0 : (0xffffffff << (32 - subnet.prefix)) >>> 0;
  const network = parseIpv4(subnet.network).integer;
  return { valid: true, inside: ((parsed.integer & mask) >>> 0) === network };
}

function expandIpv6Groups(input: string): string[] | null {
  const raw = input.trim().toLowerCase();
  if (!raw || raw.includes(':::') || (raw.match(/::/g) ?? []).length > 1) return null;
  if (!/^[0-9a-f:]+$/.test(raw)) return null;
  const halves = raw.split('::');
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  if ([...left, ...right].some((group) => group.length === 0 || group.length > 4 || !/^[0-9a-f]{1,4}$/.test(group))) return null;
  if (halves.length === 1 && left.length !== 8) return null;
  if (halves.length === 2 && left.length + right.length > 7) return null;
  const fill = 8 - left.length - right.length;
  const groups = halves.length === 1 ? left : [...left, ...Array.from({ length: fill }, () => '0'), ...right];
  if (groups.length !== 8) return null;
  return groups.map((group) => group.padStart(4, '0'));
}

export function compressIpv6(expandedGroups: string[]): string {
  const groups = expandedGroups.map((group) => group.replace(/^0+/, '') || '0');
  let bestStart = -1;
  let bestLen = 0;
  let runStart = -1;
  for (let i = 0; i <= groups.length; i += 1) {
    if (i < groups.length && groups[i] === '0') {
      if (runStart < 0) runStart = i;
    } else if (runStart >= 0) {
      const len = i - runStart;
      if (len > bestLen) {
        bestStart = runStart;
        bestLen = len;
      }
      runStart = -1;
    }
  }
  if (bestLen < 2) return groups.join(':');
  const left = groups.slice(0, bestStart).join(':');
  const right = groups.slice(bestStart + bestLen).join(':');
  if (!left && !right) return '::';
  if (!left) return `::${right}`;
  if (!right) return `${left}::`;
  return `${left}::${right}`;
}

export function classifyIpv6(expanded: string): string {
  if (expanded === '0000:0000:0000:0000:0000:0000:0000:0001') return 'loopback';
  if (expanded === '0000:0000:0000:0000:0000:0000:0000:0000') return 'unspecified';
  const first = Number.parseInt(expanded.slice(0, 4), 16);
  if ((first & 0xffc0) === 0xfe80) return 'link-local';
  if ((first & 0xfe00) === 0xfc00) return 'unique local';
  if ((first & 0xff00) === 0xff00) return 'multicast';
  if ((first & 0xe000) === 0x2000) return 'global unicast';
  return 'other or reserved';
}

export function parseIpv6(input: string): Ipv6Parse {
  const groups = expandIpv6Groups(input);
  if (!groups) {
    return { valid: false, input, expanded: '', compressed: '', kind: 'invalid', error: 'Enter a valid IPv6 address, such as 2001:db8::1.' };
  }
  const expanded = groups.join(':');
  return { valid: true, input, expanded, compressed: compressIpv6(groups), kind: classifyIpv6(expanded) };
}

function parsePrefix(prefix: string): { network: number; length: number } | null {
  const result = calculateCidr(prefix);
  if (!result.valid) return null;
  return { network: parseIpv4(result.network).integer, length: result.prefix };
}

export function longestPrefixMatch(destination: string, routes: RouteEntry[]): RouteDecision {
  const dest = parseIpv4(destination);
  if (!dest.valid) {
    return { valid: false, destination, matched: null, reason: dest.error ?? 'Invalid destination.', candidates: [], error: dest.error };
  }
  const candidates: Array<RouteEntry & { length: number }> = [];
  for (const route of routes) {
    const parsed = parsePrefix(route.prefix);
    if (!parsed) {
      return { valid: false, destination, matched: null, reason: `Invalid route prefix ${route.prefix}.`, candidates: [], error: `Invalid route prefix ${route.prefix}.` };
    }
    const mask = parsed.length === 0 ? 0 : (0xffffffff << (32 - parsed.length)) >>> 0;
    if (((dest.integer & mask) >>> 0) === parsed.network) {
      candidates.push({ ...route, length: parsed.length });
    }
  }
  if (candidates.length === 0) {
    return { valid: true, destination: dest.address, matched: null, reason: 'No matching route. The packet is dropped unless a default route exists.', candidates: [] };
  }
  candidates.sort((a, b) => b.length - a.length || a.metric - b.metric || a.prefix.localeCompare(b.prefix));
  const matched = candidates[0];
  return {
    valid: true,
    destination: dest.address,
    matched: { prefix: matched.prefix, nextHop: matched.nextHop, iface: matched.iface, metric: matched.metric },
    reason: `Longest prefix match selected ${matched.prefix} with metric ${matched.metric}.`,
    candidates: candidates.map(({ prefix, nextHop, iface, metric }) => ({ prefix, nextHop, iface, metric })),
  };
}

export function applyNat(
  mappings: NatMapping[],
  packet: { src: string; srcPort: number; dst: string; dstPort: number; protocol: 'tcp' | 'udp' },
  direction: 'outbound' | 'inbound',
): NatResult {
  if (!parseIpv4(packet.src).valid || !parseIpv4(packet.dst).valid) {
    return { valid: false, direction, original: '', rewritten: '', mapping: null, notes: [], error: 'NAT lab addresses must be IPv4.' };
  }
  if (packet.srcPort < 1 || packet.srcPort > 65535 || packet.dstPort < 1 || packet.dstPort > 65535) {
    return { valid: false, direction, original: '', rewritten: '', mapping: null, notes: [], error: 'Ports must be from 1 to 65535.' };
  }
  const original = `${packet.protocol} ${packet.src}:${packet.srcPort} -> ${packet.dst}:${packet.dstPort}`;
  if (direction === 'outbound') {
    const mapping = mappings.find((item) => item.protocol === packet.protocol && item.insideLocal === packet.src && item.insideLocalPort === packet.srcPort)
      ?? mappings.find((item) => item.protocol === packet.protocol && item.insideLocal === packet.src);
    if (!mapping) {
      return { valid: true, direction, original, rewritten: original, mapping: null, notes: ['No NAT mapping matched. The packet leaves unchanged in this teaching table.'] };
    }
    const rewritten = `${packet.protocol} ${mapping.insideGlobal}:${mapping.insideGlobalPort} -> ${packet.dst}:${packet.dstPort}`;
    return {
      valid: true,
      direction,
      original,
      rewritten,
      mapping,
      notes: [
        'Source NAT rewrites the inside local address and port to the inside global address and port.',
        'The destination address is unchanged on this outbound example.',
      ],
    };
  }
  const mapping = mappings.find((item) => item.protocol === packet.protocol && item.insideGlobal === packet.dst && item.insideGlobalPort === packet.dstPort);
  if (!mapping) {
    return { valid: true, direction, original, rewritten: original, mapping: null, notes: ['No reverse mapping matched. Inbound traffic without a mapping is dropped by a typical PAT device.'] };
  }
  const rewritten = `${packet.protocol} ${packet.src}:${packet.srcPort} -> ${mapping.insideLocal}:${mapping.insideLocalPort}`;
  return {
    valid: true,
    direction,
    original,
    rewritten,
    mapping,
    notes: ['Destination NAT or PAT reverse mapping restores the inside local address and port.', 'The remote source address stays the same in this example.'],
  };
}

function hop(step: number, device: string, action: string, src: string, dst: string, protocol: string, ports: string, headers: string, decision: string): PacketHop {
  return { step, device, action, src, dst, protocol, ports, headers, decision };
}

export function simulatePacketJourney(failure: PacketFailure = 'none'): PacketJourney {
  const label = SIMULATION_LABEL;
  if (failure === 'dns-failure') {
    return {
      ok: false,
      failure,
      label,
      hops: [hop(1, 'Client', 'Ask the stub resolver for api.example.test', '192.0.2.10', '192.0.2.53', 'DNS', '53000 -> 53', 'QNAME api.example.test A', 'Resolver returns SERVFAIL in this scenario.')],
      responseHops: [],
      summary: 'DNS failed, so the client never learned a destination address and did not open TCP.',
    };
  }
  if (failure === 'incorrect-subnet') {
    return {
      ok: false,
      failure,
      label,
      hops: [hop(1, 'Client', 'Compare destination with local prefix', '192.0.2.10/24', '198.51.100.20', 'IPv4', 'n/a', 'Mask 255.255.255.0', 'The client wrongly treats a remote address as on-link and ARPs for it. No neighbor answers.')],
      responseHops: [],
      summary: 'An incorrect subnet mask made a remote host look local. The frame never reached the default gateway.',
    };
  }
  if (failure === 'missing-route') {
    return {
      ok: false,
      failure,
      label,
      hops: [
        hop(1, 'Client', 'Send to default gateway', '192.0.2.10', '203.0.113.40', 'TCP', '49152 -> 443', 'TTL 64', 'Local route says the destination is remote.'),
        hop(2, 'Router', 'Look up 203.0.113.40', '192.0.2.10', '203.0.113.40', 'TCP', '49152 -> 443', 'TTL 63', 'No matching route and no default route. ICMP destination unreachable is generated.'),
      ],
      responseHops: [],
      summary: 'The router had no route for the destination prefix.',
    };
  }

  const hops: PacketHop[] = [
    hop(1, 'Client', 'Resolve name, then send', '192.0.2.10', '203.0.113.40', 'TCP', '49152 -> 443', 'SYN seq=100', 'DNS cache or resolver returned 203.0.113.40. Destination is off-link, so the next hop is the gateway.'),
    hop(2, 'Local switch', 'Forward the Ethernet frame', '02:00:00:00:00:10', '02:00:00:00:00:01', 'Ethernet', 'n/a', 'VLAN 10 access port', 'The switch learned the gateway MAC and forwarded the frame. It did not change IP addresses.'),
    hop(3, 'Router', 'Decrement TTL and choose a route', '192.0.2.10', '203.0.113.40', 'TCP', '49152 -> 443', 'TTL 63', 'Longest prefix match selected 203.0.113.0/24 via the firewall interface.'),
    hop(4, 'Firewall', 'Evaluate the 5-tuple', '192.0.2.10', '203.0.113.40', 'TCP', '49152 -> 443', 'state NEW', failure === 'firewall-reject' || failure === 'blocked-port' ? 'Policy denies TCP/443 from this source.' : 'Policy allows established and new TCP/443 to the service prefix.'),
  ];

  if (failure === 'firewall-reject' || failure === 'blocked-port') {
    return { ok: false, failure, label, hops, responseHops: [], summary: 'The firewall rejected the connection before NAT or the load balancer.' };
  }

  hops.push(
    hop(5, 'NAT gateway', 'Rewrite source address and port', '198.51.100.8', '203.0.113.40', 'TCP', '40001 -> 443', 'PAT mapping 192.0.2.10:49152', 'Source NAT replaced the private client tuple with a public mapping.'),
    hop(6, 'Load balancer', 'Choose a healthy backend', '198.51.100.8', '203.0.113.50', 'TCP', '40001 -> 443', 'pool web', failure === 'unavailable-destination' ? 'All backends failed health checks.' : 'Least-connection selection chose 203.0.113.50.'),
  );

  if (failure === 'unavailable-destination') {
    return { ok: false, failure, label, hops, responseHops: [], summary: 'The load balancer had no healthy destination.' };
  }
  if (failure === 'mtu-mismatch') {
    hops.push(hop(7, 'Path MTU', 'Drop an oversized packet', '198.51.100.8', '203.0.113.50', 'TCP', '40001 -> 443', 'DF set, 1500 byte packet, next hop MTU 1400', 'The packet needed fragmentation but DF was set. ICMP fragmentation needed was filtered, creating a black hole.'));
    return { ok: false, failure, label, hops, responseHops: [], summary: 'An MTU mismatch with filtered ICMP stopped the large packet.' };
  }
  if (failure === 'packet-loss') {
    hops.push(hop(7, 'Application server', 'Wait for a lost segment', '198.51.100.8', '203.0.113.50', 'TCP', '40001 -> 443', 'seq gap', 'The SYN arrived, then a data segment was lost. TCP retransmitted after the timeout in this model.'));
    return { ok: false, failure, label, hops, responseHops: [], summary: 'Packet loss delayed delivery. TCP recovery is shown as a teaching sequence, not a live capture.' };
  }
  if (failure === 'expired-certificate') {
    hops.push(
      hop(7, 'Application server', 'Accept TCP and start TLS', '198.51.100.8', '203.0.113.50', 'TLS', '40001 -> 443', 'ClientHello SNI api.example.test', 'The certificate notAfter date is in the past.'),
    );
    return { ok: false, failure, label, hops, responseHops: [], summary: 'TCP succeeded. TLS failed because the certificate was expired.' };
  }

  hops.push(
    hop(7, 'Reverse proxy', 'Terminate TLS and forward HTTP', '198.51.100.8', '203.0.113.50', 'HTTP', '40001 -> 8080', 'Host api.example.test', 'TLS ended at the proxy. The proxy opened a backend connection.'),
    hop(8, 'Application server', 'Handle the request', '203.0.113.50', '203.0.113.60', 'TCP', '51000 -> 5432', 'query', 'The application read application data and queried the database on a private path.'),
    hop(9, 'Database server', 'Return rows', '203.0.113.60', '203.0.113.50', 'TCP', '5432 -> 51000', 'response', 'The database answered on the private network.'),
  );

  const responseHops: PacketHop[] = [
    hop(10, 'Application server', 'Send the HTTP response', '203.0.113.50', '198.51.100.8', 'HTTP', '8080 -> 40001', '200 OK', 'The reverse path starts at the application.'),
    hop(11, 'NAT gateway', 'Reverse the PAT mapping', '203.0.113.40', '192.0.2.10', 'TCP', '443 -> 49152', 'mapping restored', 'The public tuple is translated back to the client tuple.'),
    hop(12, 'Client', 'Receive the response', '203.0.113.40', '192.0.2.10', 'TCP', '443 -> 49152', 'payload', 'The client application reads the bytes. This journey is a labeled model.'),
  ];

  return { ok: true, failure: 'none', label, hops, responseHops, summary: 'The packet crossed switch, router, firewall, NAT, load balancer, and proxy, then returned through reverse NAT.' };
}

const ZONE: Record<string, DnsCacheEntry> = {
  'api.example.test': { name: 'api.example.test', type: 'A', value: '203.0.113.40', ttl: 60 },
  'www.example.test': { name: 'www.example.test', type: 'CNAME', value: 'edge.example.test', ttl: 120 },
  'edge.example.test': { name: 'edge.example.test', type: 'A', value: '203.0.113.80', ttl: 30 },
  'ipv6.example.test': { name: 'ipv6.example.test', type: 'AAAA', value: '2001:db8::40', ttl: 60 },
};

export function simulateDnsResolution(input: {
  name: string;
  cache: DnsCacheEntry[];
  cacheEnabled: boolean;
  nowTtlFloor?: number;
}): DnsResolution {
  const name = input.name.trim().toLowerCase();
  const label = 'Educational DNS model. No query left this browser.';
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(name)) {
    return { ok: false, name, fromCache: false, steps: ['The name is not a valid teaching hostname.'], answer: 'FORMERR', remainingTtl: 0, label };
  }
  const cached = input.cacheEnabled ? input.cache.find((entry) => entry.name === name && entry.ttl > (input.nowTtlFloor ?? 0)) : undefined;
  if (cached) {
    return {
      ok: cached.type !== 'NXDOMAIN',
      name,
      fromCache: true,
      steps: [`Local cache hit for ${name}. Remaining TTL ${cached.ttl} seconds.`, 'No root, TLD, or authoritative query was needed in this model.'],
      answer: `${cached.type} ${cached.value}`,
      remainingTtl: cached.ttl,
      label,
    };
  }
  const steps = [
    `Cache miss for ${name}.`,
    'Stub resolver asks the recursive resolver.',
    'Recursive resolver asks a root server and receives a referral to the TLD servers.',
    'Recursive resolver asks a TLD server and receives a referral to the authoritative servers for example.test.',
    'Authoritative server answers from the teaching zone.',
  ];
  const record = ZONE[name];
  if (!record) {
    steps.push('Authoritative server returns NXDOMAIN. Negative caching may store that result for the zone minimum.');
    return { ok: false, name, fromCache: false, steps, answer: 'NXDOMAIN', remainingTtl: 30, label };
  }
  if (record.type === 'CNAME') {
    const target = ZONE[record.value];
    steps.push(`Authoritative answer is CNAME ${record.value}.`, `Resolver continues and receives A ${target?.value ?? 'missing'}.`, `Result cached with TTL ${Math.min(record.ttl, target?.ttl ?? record.ttl)}.`);
    return { ok: Boolean(target), name, fromCache: false, steps, answer: target ? `CNAME ${record.value}; A ${target.value}` : 'CNAME without address', remainingTtl: Math.min(record.ttl, target?.ttl ?? record.ttl), label };
  }
  steps.push(`Authoritative answer ${record.type} ${record.value} with TTL ${record.ttl}.`, 'Resolver caches the answer and returns it to the client.');
  return { ok: true, name, fromCache: false, steps, answer: `${record.type} ${record.value}`, remainingTtl: record.ttl, label };
}

export function buildHttpExchange(input: HttpBuildInput): HttpBuildResult {
  const method = input.method.trim().toUpperCase();
  const allowed = new Set(['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE']);
  if (!allowed.has(method)) {
    return { valid: false, request: '', response: '', notes: [], error: 'Use GET, HEAD, POST, PUT, PATCH, or DELETE in this lab.' };
  }
  if (!input.path.startsWith('/')) {
    return { valid: false, request: '', response: '', notes: [], error: 'Path must start with /.' };
  }
  if (!input.host.trim()) {
    return { valid: false, request: '', response: '', notes: [], error: 'Host is required.' };
  }
  const headerLines = Object.entries(input.headers)
    .filter(([key]) => key.trim())
    .map(([key, value]) => `${key}: ${value}`);
  const notes = [
    'This lab constructs example messages. It does not open a network connection.',
    input.version === 'HTTP/1.1'
      ? 'HTTP/1.1 shows a textual request line, headers, and an optional body on one connection.'
      : input.version === 'HTTP/2'
        ? 'HTTP/2 keeps the same method and header ideas, then frames them as binary streams on one TLS connection. The text below is a teaching rendering, not wire bytes.'
        : 'HTTP/3 carries HTTP semantics over QUIC, which runs on UDP. This is not a faster TCP implementation. The text below is a teaching rendering.',
  ];
  const request = [
    `${method} ${input.path} ${input.version}`,
    `Host: ${input.host}`,
    ...headerLines,
    '',
    input.body,
  ].join('\n');
  const status = method === 'POST' ? '201 Created' : method === 'DELETE' ? '204 No Content' : '200 OK';
  const responseBody = method === 'HEAD' || method === 'DELETE' ? '' : '{"ok":true,"source":"teaching-origin"}';
  const response = [
    `${input.version} ${status}`,
    'Content-Type: application/json',
    method === 'POST' ? 'Location: /items/42' : 'Cache-Control: max-age=30',
    '',
    responseBody,
  ].join('\n');
  return { valid: true, request, response, notes };
}

const TCP_TABLE: TcpTransition[] = [
  { from: 'CLOSED', event: 'passive-open', to: 'LISTEN', note: 'The server waits for a SYN.' },
  { from: 'CLOSED', event: 'active-open', to: 'SYN_SENT', note: 'The client sends SYN and chooses an initial sequence number.' },
  { from: 'LISTEN', event: 'recv-syn', to: 'SYN_RECEIVED', note: 'The server replies with SYN-ACK.' },
  { from: 'SYN_SENT', event: 'recv-syn-ack', to: 'ESTABLISHED', note: 'The client sends ACK. The connection can carry data.' },
  { from: 'SYN_RECEIVED', event: 'recv-ack', to: 'ESTABLISHED', note: 'The handshake is complete.' },
  { from: 'ESTABLISHED', event: 'active-close', to: 'FIN_WAIT_1', note: 'The closer sends FIN.' },
  { from: 'ESTABLISHED', event: 'recv-fin', to: 'CLOSE_WAIT', note: 'The peer closed. The local application may still send.' },
  { from: 'FIN_WAIT_1', event: 'recv-ack', to: 'FIN_WAIT_2', note: 'The FIN was acknowledged. The closer still waits for the peer FIN.' },
  { from: 'FIN_WAIT_1', event: 'recv-fin', to: 'CLOSING', note: 'Both sides closed at the same time.' },
  { from: 'FIN_WAIT_2', event: 'recv-fin', to: 'TIME_WAIT', note: 'The closer acknowledges the peer FIN and waits 2 MSL.' },
  { from: 'CLOSE_WAIT', event: 'active-close', to: 'LAST_ACK', note: 'The remaining side sends its FIN.' },
  { from: 'LAST_ACK', event: 'recv-ack', to: 'CLOSED', note: 'The final ACK arrived.' },
  { from: 'CLOSING', event: 'recv-ack', to: 'TIME_WAIT', note: 'Simultaneous close reaches TIME_WAIT.' },
  { from: 'TIME_WAIT', event: 'timeout', to: 'CLOSED', note: 'TIME_WAIT expired. The tuple can be reused.' },
  { from: 'ESTABLISHED', event: 'loss', to: 'ESTABLISHED', note: 'A lost segment stays in ESTABLISHED. TCP retransmits after duplicate ACKs or a timeout.' },
  { from: 'SYN_SENT', event: 'timeout', to: 'SYN_SENT', note: 'The SYN is retransmitted. The state stays SYN_SENT until success or a final timeout.' },
];

export function transitionTcp(state: TcpState, event: string): { ok: boolean; next: TcpState; note: string } {
  const row = TCP_TABLE.find((item) => item.from === state && item.event === event);
  if (!row) return { ok: false, next: state, note: `Event ${event} is not valid in ${state}.` };
  return { ok: true, next: row.to, note: row.note };
}

export function tcpHandshake(): TcpState[] {
  const events = ['active-open', 'recv-syn-ack'];
  let state: TcpState = 'CLOSED';
  const path: TcpState[] = [state];
  for (const event of events) {
    const result = transitionTcp(state, event);
    state = result.next;
    path.push(state);
  }
  return path;
}

export const TROUBLESHOOTING_SCENARIOS = [
  {
    id: 'dns-fail',
    title: 'DNS resolution failure',
    symptom: 'The browser reports that the host could not be found.',
    output: 'teaching dig api.example.test\nstatus: SERVFAIL\nANSWER: 0',
    interpretation: 'The name did not resolve. Check resolver reachability, zone data, and whether the failure is NXDOMAIN or SERVFAIL.',
  },
  {
    id: 'timeout',
    title: 'Connection timeout',
    symptom: 'The client waits and then fails.',
    output: 'teaching curl https://203.0.113.40\nfailed: timed out',
    interpretation: 'A timeout often means packets were dropped, a firewall discarded them, or the return path failed. Connection refused is different: a host answered with RST.',
  },
  {
    id: 'refused',
    title: 'Connection refused',
    symptom: 'The client fails immediately.',
    output: 'teaching nc -vz 203.0.113.40 443\nconnection refused',
    interpretation: 'A host or middlebox answered and rejected the port. The path is up. The listener or policy is the next check.',
  },
  {
    id: 'tls-expired',
    title: 'TLS certificate error',
    symptom: 'HTTPS fails after TCP connects.',
    output: 'teaching openssl s_client\nverify error: certificate has expired',
    interpretation: 'Name resolution and TCP worked. Certificate dates, chain, and hostname still need to validate.',
  },
  {
    id: 'mtu',
    title: 'MTU mismatch',
    symptom: 'Small requests work and large uploads stall.',
    output: 'teaching tracepath\npmtu 1400\nlarge packet dropped with DF set',
    interpretation: 'Path MTU is smaller than the sender assumes. Filtered ICMP can hide the needed fragmentation message.',
  },
] as const;

export const TOOL_GUIDE = [
  { tool: 'ping', purpose: 'Send ICMP echo requests and measure reachability and RTT.', limit: 'A successful ping does not prove that TCP/443 works. This app does not run ping.' },
  { tool: 'traceroute', purpose: 'Show hops by increasing TTL and reading ICMP time exceeded.', limit: 'Some hops filter ICMP. This app does not run traceroute.' },
  { tool: 'dig', purpose: 'Query DNS records and show flags, TTL, and status.', limit: 'The troubleshooting lab shows controlled example output only.' },
  { tool: 'curl', purpose: 'Speak HTTP and show status, headers, and timing.', limit: 'The HTTP lab constructs messages and does not call a URL.' },
  { tool: 'ss', purpose: 'List local sockets and TCP states.', limit: 'Output is host-local. The examples here are synthetic.' },
  { tool: 'tcpdump', purpose: 'Capture packets on an interface the engineer is allowed to inspect.', limit: 'This product never captures live traffic.' },
] as const;
