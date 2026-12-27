import { describe, expect, it } from 'vitest';
import {
  TEACHING_SWITCH_FRAMES,
  TEACHING_SWITCH_PORTS,
  buildTeachingRoutes,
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
} from '../networking-engineering/protocol-labs';

describe('Step 49 networking protocol labs', () => {
  it('allocates VLSM blocks from the largest need and rejects overflow', () => {
    const plan = planVlsm('192.0.2.0/24', [
      { name: 'users', hosts: 100 },
      { name: 'voice', hosts: 50 },
      { name: 'mgmt', hosts: 20 },
    ]);
    expect(plan.valid).toBe(true);
    expect(plan.allocations.map((item) => item.cidr)).toEqual([
      '192.0.2.0/25',
      '192.0.2.128/26',
      '192.0.2.192/27',
    ]);
    expect(plan.allocations[0]?.usableHosts).toBe(126);
    expect(planVlsm('192.0.2.0/28', [{ name: 'too-big', hosts: 40 }]).valid).toBe(false);
  });

  it('calculates IPv6 prefixes without treating the last address as broadcast', () => {
    const prefix = calculateIpv6Prefix('2001:db8:1::abcd/64');
    expect(prefix.valid).toBe(true);
    expect(prefix.network).toBe('2001:db8:1::/64');
    expect(prefix.first).toBe('2001:db8:1::');
    expect(prefix.last).toBe('2001:db8:1:0:ffff:ffff:ffff:ffff');
    expect(prefix.addressCount).toBe((2n ** 64n).toString());
    expect(prefix.notes.join(' ')).toMatch(/no broadcast/i);
    expect(calculateIpv6Prefix('2001:db8::1/129').valid).toBe(false);
    expect(calculateIpv6Prefix('fe80::1/64').kind).toBe('link-local');
  });

  it('separates transmission delay from propagation delay', () => {
    const delay = calculateDelay({
      bytes: 1500,
      bandwidthBps: 10_000_000,
      distanceKm: 1000,
      propagationKmPerSec: 200_000,
      processingMs: 1,
      queueMs: 2,
    });
    expect(delay.valid).toBe(true);
    expect(delay.transmissionMs).toBeCloseTo(1.2);
    expect(delay.propagationMs).toBeCloseTo(5);
    expect(delay.oneWayMs).toBeCloseTo(9.2);
    expect(delay.rttMs).toBeCloseTo(18.4);
    expect(delay.notes.join(' ')).toMatch(/high bandwidth/i);
    expect(calculateDelay({ bytes: 1, bandwidthBps: 0, distanceKm: 1, propagationKmPerSec: 1, processingMs: 0, queueMs: 0 }).valid).toBe(false);
  });

  it('shows encapsulation from HTTP data to a frame', () => {
    const packed = encapsulateHttp('health');
    expect(packed.valid).toBe(true);
    expect(packed.layers.map((layer) => layer.pdu)).toEqual([
      'HTTP data',
      'TCP segment',
      'IP packet',
      'Ethernet frame',
      'Bits',
    ]);
    expect(encapsulateHttp('').valid).toBe(false);
  });

  it('learns MAC addresses, floods unknown unicast, and keeps VLANs separate', () => {
    const result = simulateSwitch(TEACHING_SWITCH_PORTS, TEACHING_SWITCH_FRAMES);
    expect(result.valid).toBe(true);
    const firstFlood = result.events.find((event) => event.frame === 1 && event.action === 'flood');
    expect(firstFlood?.egress).toEqual(['fa0/2', 'fa0/4']);
    expect(firstFlood?.egress).not.toContain('fa0/3');
    const known = result.events.find((event) => event.frame === 2 && event.action === 'forward');
    expect(known?.egress).toEqual(['fa0/1']);
    const otherVlan = result.events.find((event) => event.frame === 3 && event.action === 'flood');
    expect(otherVlan?.egress).not.toContain('fa0/3');
    expect(result.table.some((entry) => entry.mac === '02:00:00:00:00:0a' && entry.vlan === 10)).toBe(true);
  });

  it('traces a multi-router path, reconverges after a failure, and detects a static loop', () => {
    const healthy = traceTeachingRoute('198.51.100.20');
    expect(healthy.delivered).toBe(true);
    expect(healthy.hops.map((hop) => hop.router)).toEqual(['r1', 'r2', 'r3']);
    expect(buildTeachingRoutes()['r1']?.some((route) => route.prefix === '198.51.100.0/24' && route.nextHop === 'r2')).toBe(true);

    const failed = traceTeachingRoute('198.51.100.20', ['r2-r3']);
    expect(failed.delivered).toBe(true);
    expect(failed.hops.map((hop) => hop.router)).toEqual(['r1', 'r3']);

    const missing = traceTeachingRoute('203.0.113.9');
    expect(missing.delivered).toBe(false);

    const loop = detectStaticLoop('198.51.100.20');
    expect(loop.loop).toBe(true);
    expect(traceTeachingRoute('not-an-ip').valid).toBe(false);
  });

  it('steps TCP acknowledgments, loss, retransmission, and the send window', () => {
    let session = createTcpSession();
    session = stepTcpSession(session, 'handshake');
    expect(session.clientState).toBe('ESTABLISHED');
    expect(session.messages.map((message) => message.flags)).toEqual(['SYN', 'SYN,ACK', 'ACK']);

    session = stepTcpSession(session, 'send');
    session = stepTcpSession(session, 'lose');
    session = stepTcpSession(session, 'ack');
    expect(session.unacked).toBe(100);
    expect(session.messages.at(-1)?.note).toMatch(/does not cover/);
    session = stepTcpSession(session, 'retransmit');
    session = stepTcpSession(session, 'ack');
    expect(session.unacked).toBe(0);
    expect(session.clientSeq).toBe(1101);

    session = stepTcpSession(session, 'send');
    session = stepTcpSession(session, 'send');
    session = stepTcpSession(session, 'send');
    expect(session.messages.at(-1)?.flags).toBe('WAIT');

    session = stepTcpSession(session, 'close');
    expect(session.clientState).toBe('TIME_WAIT');
    expect(session.serverState).toBe('CLOSED');
  });

  it('runs a deterministic congestion queue and drops when the queue overflows', () => {
    const run = simulateCongestion({ ticks: 8, queueLimit: 6, linkRate: 4, startCwnd: 1, startSsthresh: 8 });
    expect(run.valid).toBe(true);
    expect(run.ticks).toHaveLength(8);
    expect(run.ticks.some((tick) => tick.drops > 0)).toBe(true);
    expect(run.ticks.some((tick) => tick.phase === 'loss recovery')).toBe(true);
    expect(simulateCongestion({ ticks: 40, queueLimit: 6, linkRate: 4 }).valid).toBe(false);
  });

  it('answers teaching DNS record types, cache hits, stale records, and SERVFAIL', () => {
    const mx = queryTeachingDns({ name: 'example.test', type: 'MX', cacheEnabled: false, cachedTtl: 0, stale: false, fail: false });
    expect(mx.ok).toBe(true);
    expect(mx.answer).toContain('mail.example.test');
    const cached = queryTeachingDns({ name: 'api.example.test', type: 'A', cacheEnabled: true, cachedTtl: 20, stale: false, fail: false });
    expect(cached.fromCache).toBe(true);
    const stale = queryTeachingDns({ name: 'api.example.test', type: 'A', cacheEnabled: true, cachedTtl: 0, stale: true, fail: false });
    expect(stale.stale).toBe(true);
    expect(stale.steps.join(' ')).toMatch(/Another resolver/);
    const failed = queryTeachingDns({ name: 'api.example.test', type: 'A', cacheEnabled: false, cachedTtl: 0, stale: false, fail: true });
    expect(failed.answer).toBe('SERVFAIL');
    expect(queryTeachingDns({ name: 'missing.example.test', type: 'A', cacheEnabled: false, cachedTtl: 0, stale: false, fail: false }).answer).toBe('NXDOMAIN');
  });

  it('parses an HTTP request and rejects a malformed request line', () => {
    const parsed = inspectHttpRequest('GET /health HTTP/1.1\nHost: api.example.test\nConnection: keep-alive\n');
    expect(parsed.valid).toBe(true);
    expect(parsed.method).toBe('GET');
    expect(parsed.notes.join(' ')).toMatch(/safe method/);
    expect(inspectHttpRequest('GET health').valid).toBe(false);
  });

  it('fails TLS validation for expiry and hostname mismatch without showing keys', () => {
    const ok = simulateTlsHandshake({ version: 'TLS 1.3', expired: false, hostnameMismatch: false, mutual: true });
    expect(ok.ok).toBe(true);
    expect(ok.steps.join(' ')).toMatch(/Mutual TLS/);
    expect(ok.label).toMatch(/No private key/);
    expect(simulateTlsHandshake({ version: 'TLS 1.2', expired: true, hostnameMismatch: false, mutual: false }).ok).toBe(false);
    expect(simulateTlsHandshake({ version: 'TLS 1.3', expired: false, hostnameMismatch: true, mutual: false }).steps.join(' ')).toMatch(/requested name/);
  });

  it('skips unhealthy and draining backends and can report an empty pool', () => {
    const balanced = simulateLoadBalance({
      algorithm: 'round-robin',
      requests: 4,
      backends: [
        { id: 'a', weight: 1, healthy: true, draining: false, connections: 0 },
        { id: 'b', weight: 1, healthy: false, draining: false, connections: 0 },
        { id: 'c', weight: 1, healthy: true, draining: true, connections: 0 },
        { id: 'd', weight: 1, healthy: true, draining: false, connections: 0 },
      ],
    });
    expect(balanced.decisions.map((item) => item.backend)).toEqual(['a', 'd', 'a', 'd']);
    const empty = simulateLoadBalance({
      algorithm: 'least-connections',
      requests: 1,
      backends: [{ id: 'a', weight: 1, healthy: false, draining: false, connections: 0 }],
    });
    expect(empty.decisions[0]?.backend).toBeNull();
  });

  it('serves a CDN hit from the edge and bypasses cache for private content', () => {
    const hit = simulateCdnJourney({ region: 'near', cache: 'hit', edgeDown: false });
    expect(hit.servedBy).toBe('edge-near');
    expect(hit.steps.join(' ')).toMatch(/origin is not contacted/);
    const bypass = simulateCdnJourney({ region: 'near', cache: 'bypass', edgeDown: false });
    expect(bypass.servedBy).toBe('origin');
    const failover = simulateCdnJourney({ region: 'near', cache: 'miss', edgeDown: true });
    expect(failover.steps.join(' ')).toMatch(/TTL/);
    expect(hit.label).toMatch(/not a real CDN/);
  });

  it('labels socket, capacity, and troubleshooting models as local teaching tools', () => {
    expect(simulateSocketLifecycle('tcp').steps.join(' ')).toMatch(/does not call the host kernel/);
    expect(simulateSocketLifecycle('udp').steps.join(' ')).toMatch(/Message boundaries/);
    const capacity = estimateCapacity({ requestBytes: 500, responseBytes: 1500, requestsPerSecond: 100, linkMbps: 10 });
    expect(capacity.valid).toBe(true);
    expect(capacity.bitsPerSecond).toBe(1_600_000);
    expect(capacity.notes.join(' ')).toMatch(/not a measured throughput/);
  });
});
