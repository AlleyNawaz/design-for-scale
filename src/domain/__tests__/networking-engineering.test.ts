import { describe, expect, it } from 'vitest';
import { calculateCidr } from '../lab-engines';
import {
  addressInSubnet,
  applyNat,
  buildHttpExchange,
  calculateSubnet,
  classifyIpv4,
  divideSubnet,
  ipv4FromBinary,
  longestPrefixMatch,
  parseIpv4,
  parseIpv6,
  prefixToMask,
  simulateDnsResolution,
  simulatePacketJourney,
  tcpHandshake,
  transitionTcp,
} from '../networking-engineering';
import {
  emptyNetworkingEngineeringProgress,
  loadNetworkingEngineeringProgress,
  masteryFromNetworkingEngineering,
  saveNetworkingEngineeringProgress,
} from '../networking-engineering/progress';

describe('Step 44 networking engines', () => {
  it('parses IPv4, converts binary, and rejects invalid octets', () => {
    const parsed = parseIpv4('192.0.2.10');
    expect(parsed.valid).toBe(true);
    expect(parsed.binary).toBe('11000000.00000000.00000010.00001010');
    expect(ipv4FromBinary(parsed.binary).address).toBe('192.0.2.10');
    expect(parseIpv4('192.0.2.256').valid).toBe(false);
    expect(parseIpv4('192.0.2').valid).toBe(false);
    expect(ipv4FromBinary('11000000.00000000.00000010').valid).toBe(false);
  });

  it('calculates CIDR masks, network, broadcast, and special prefixes', () => {
    const subnet = calculateSubnet('192.0.2.10/26');
    expect(subnet.valid).toBe(true);
    expect(subnet.mask).toBe('255.255.255.192');
    expect(subnet.network).toBe('192.0.2.0');
    expect(subnet.broadcast).toBe('192.0.2.63');
    expect(subnet.firstUsable).toBe('192.0.2.1');
    expect(subnet.lastUsable).toBe('192.0.2.62');
    expect(subnet.usableHosts).toBe(62);
    expect(calculateCidr('192.0.2.10/26').network).toBe(subnet.network);
    expect(prefixToMask(26)).toBe('255.255.255.192');
    expect(prefixToMask(33)).toBeNull();

    const slash31 = calculateSubnet('192.0.2.0/31');
    expect(slash31.usableHosts).toBe(2);
    expect(slash31.firstUsable).toBe('192.0.2.0');
    expect(slash31.lastUsable).toBe('192.0.2.1');

    const slash32 = calculateSubnet('192.0.2.10/32');
    expect(slash32.usableHosts).toBe(1);
    expect(slash32.network).toBe('192.0.2.10');
    expect(calculateSubnet('10.0.0.1/33').valid).toBe(false);
  });

  it('divides subnets and classifies special IPv4 addresses', () => {
    const divided = divideSubnet('10.0.0.0/24', 26);
    expect(divided.valid).toBe(true);
    expect(divided.subnetCount).toBe(4);
    expect(divided.subnets.map((item) => item.cidr)).toEqual([
      '10.0.0.0/26',
      '10.0.0.64/26',
      '10.0.0.128/26',
      '10.0.0.192/26',
    ]);
    expect(divideSubnet('10.0.0.0/24', 23).valid).toBe(false);
    expect(addressInSubnet('10.0.0.70', '10.0.0.64/26').inside).toBe(true);
    expect(addressInSubnet('10.0.0.10', '10.0.0.64/26').inside).toBe(false);
    expect(classifyIpv4('10.1.2.3').scope).toBe('private');
    expect(classifyIpv4('127.0.0.1').scope).toBe('loopback');
    expect(classifyIpv4('169.254.10.20').scope).toBe('link-local');
    expect(classifyIpv4('192.0.2.10').scope).toBe('public unicast');
  });

  it('parses and compresses IPv6 addresses', () => {
    const parsed = parseIpv6('2001:db8::1');
    expect(parsed.valid).toBe(true);
    expect(parsed.expanded).toBe('2001:0db8:0000:0000:0000:0000:0000:0001');
    expect(parsed.compressed).toBe('2001:db8::1');
    expect(parsed.kind).toBe('global unicast');
    expect(parseIpv6('fe80::1').kind).toBe('link-local');
    expect(parseIpv6('fd12:3456:789a::1').kind).toBe('unique local');
    expect(parseIpv6('::1').kind).toBe('loopback');
    expect(parseIpv6('2001:db8:::1').valid).toBe(false);
    expect(parseIpv6('gggg::1').valid).toBe(false);
  });

  it('selects the longest matching route and reports a missing route', () => {
    const routes = [
      { prefix: '10.0.0.0/8', nextHop: '10.0.0.1', iface: 'eth1', metric: 20 },
      { prefix: '10.1.0.0/16', nextHop: '10.1.0.1', iface: 'eth2', metric: 10 },
      { prefix: '0.0.0.0/0', nextHop: '192.0.2.1', iface: 'eth0', metric: 50 },
    ];
    const decision = longestPrefixMatch('10.1.2.3', routes);
    expect(decision.matched?.prefix).toBe('10.1.0.0/16');
    expect(longestPrefixMatch('203.0.113.9', routes).matched?.prefix).toBe('0.0.0.0/0');
    expect(longestPrefixMatch('203.0.113.9', routes.slice(0, 2)).matched).toBeNull();
    expect(longestPrefixMatch('not-an-ip', routes).valid).toBe(false);
  });

  it('rewrites NAT mappings and leaves unmatched traffic unchanged', () => {
    const mappings = [{
      protocol: 'tcp' as const,
      insideLocal: '192.0.2.10',
      insideLocalPort: 49152,
      insideGlobal: '198.51.100.8',
      insideGlobalPort: 40001,
    }];
    const outbound = applyNat(mappings, { src: '192.0.2.10', srcPort: 49152, dst: '203.0.113.40', dstPort: 443, protocol: 'tcp' }, 'outbound');
    expect(outbound.rewritten).toContain('198.51.100.8:40001');
    const inbound = applyNat(mappings, { src: '203.0.113.40', srcPort: 443, dst: '198.51.100.8', dstPort: 40001, protocol: 'tcp' }, 'inbound');
    expect(inbound.rewritten).toContain('192.0.2.10:49152');
    const missing = applyNat(mappings, { src: '203.0.113.40', srcPort: 443, dst: '198.51.100.8', dstPort: 40002, protocol: 'tcp' }, 'inbound');
    expect(missing.mapping).toBeNull();
    expect(applyNat(mappings, { src: 'bad', srcPort: 1, dst: '203.0.113.40', dstPort: 443, protocol: 'tcp' }, 'outbound').valid).toBe(false);
  });

  it('simulates packet journeys and labeled failure scenarios', () => {
    const ok = simulatePacketJourney('none');
    expect(ok.ok).toBe(true);
    expect(ok.hops.length).toBeGreaterThan(5);
    expect(ok.label).toMatch(/Educational simulation/);
    expect(simulatePacketJourney('dns-failure').ok).toBe(false);
    expect(simulatePacketJourney('missing-route').summary).toMatch(/no route/i);
    expect(simulatePacketJourney('firewall-reject').summary).toMatch(/firewall/i);
    expect(simulatePacketJourney('expired-certificate').summary).toMatch(/certificate/i);
    expect(simulatePacketJourney('mtu-mismatch').summary).toMatch(/MTU/);
  });

  it('resolves teaching DNS from cache or the zone and does not claim a live lookup', () => {
    const cached = simulateDnsResolution({
      name: 'api.example.test',
      cacheEnabled: true,
      cache: [{ name: 'api.example.test', type: 'A', value: '203.0.113.40', ttl: 40 }],
    });
    expect(cached.fromCache).toBe(true);
    expect(cached.answer).toBe('A 203.0.113.40');
    expect(cached.label).toMatch(/No query left this browser/);

    const cold = simulateDnsResolution({ name: 'api.example.test', cacheEnabled: false, cache: [] });
    expect(cold.fromCache).toBe(false);
    expect(cold.steps.some((step) => /root server/.test(step))).toBe(true);
    expect(cold.answer).toBe('A 203.0.113.40');

    const missing = simulateDnsResolution({ name: 'missing.example.test', cacheEnabled: false, cache: [] });
    expect(missing.answer).toBe('NXDOMAIN');
    expect(simulateDnsResolution({ name: 'bad host', cacheEnabled: false, cache: [] }).ok).toBe(false);
  });

  it('constructs HTTP messages and rejects invalid requests', () => {
    const built = buildHttpExchange({
      version: 'HTTP/1.1',
      method: 'GET',
      path: '/health',
      host: 'api.example.test',
      headers: { Accept: 'application/json' },
      body: '',
    });
    expect(built.valid).toBe(true);
    expect(built.request).toContain('GET /health HTTP/1.1');
    expect(built.response).toContain('200 OK');
    expect(built.notes.join(' ')).toMatch(/does not open a network connection/);
    expect(buildHttpExchange({ version: 'HTTP/3', method: 'GET', path: '/health', host: 'api.example.test', headers: {}, body: '' }).notes.join(' ')).toMatch(/not a faster TCP/);
    expect(buildHttpExchange({ version: 'HTTP/1.1', method: 'TRACE', path: '/health', host: 'api.example.test', headers: {}, body: '' }).valid).toBe(false);
    expect(buildHttpExchange({ version: 'HTTP/1.1', method: 'GET', path: 'health', host: 'api.example.test', headers: {}, body: '' }).valid).toBe(false);
  });

  it('advances TCP states and rejects illegal events', () => {
    expect(tcpHandshake()).toEqual(['CLOSED', 'SYN_SENT', 'ESTABLISHED']);
    expect(transitionTcp('ESTABLISHED', 'loss').next).toBe('ESTABLISHED');
    expect(transitionTcp('ESTABLISHED', 'active-close').next).toBe('FIN_WAIT_1');
    expect(transitionTcp('CLOSED', 'recv-fin').ok).toBe(false);
  });

  it('persists networking progress and scores evidence without treating it as certification', () => {
    const empty = emptyNetworkingEngineeringProgress();
    expect(masteryFromNetworkingEngineering(empty).label).toBe('started');
    saveNetworkingEngineeringProgress({
      ...empty,
      completedLabIds: ['addressing', 'routing', 'packet', 'dns'],
      subnetAttempts: 4,
      subnetCorrect: 4,
      packetTraced: true,
      dnsTraced: true,
      httpBuilt: true,
      troubleshootingCompleted: true,
    });
    const loaded = loadNetworkingEngineeringProgress();
    expect(loaded.completedLabIds).toHaveLength(4);
    expect(masteryFromNetworkingEngineering(loaded).label).toBe('applied');
  });
});
