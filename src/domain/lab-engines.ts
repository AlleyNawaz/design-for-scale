/**
 * Pure, deterministic simulation helpers for foundational CS, OS, DSA,
 * networking, backend resilience, and distributed-systems labs.
 */

export interface NumberRepresentation {
  decimal: number;
  unsignedByte: number;
  binary8: string;
  hex: string;
  twosComplementNote: string;
  overflowed: boolean;
}

export function convertInt8(value: number): NumberRepresentation {
  const truncated = Math.trunc(Number.isFinite(value) ? value : 0);
  const clamped = Math.max(-128, Math.min(127, truncated));
  const unsignedByte = clamped < 0 ? 256 + clamped : clamped;
  const binary8 = unsignedByte.toString(2).padStart(8, '0');
  const hex = `0x${unsignedByte.toString(16).toUpperCase().padStart(2, '0')}`;
  return {
    decimal: clamped,
    unsignedByte,
    binary8,
    hex,
    overflowed: truncated !== clamped,
    twosComplementNote:
      clamped < 0
        ? `Negative value: invert bits of ${Math.abs(clamped)} and add 1 (MSB=1).`
        : 'Non-negative value: MSB=0, direct base-2 representation.',
  };
}

export interface ScheduledProcess {
  id: string;
  arrival: number;
  burst: number;
}

export interface GanttSlice {
  processId: string;
  start: number;
  end: number;
}

export interface ScheduleResult {
  slices: GanttSlice[];
  avgWaiting: number;
  avgTurnaround: number;
}

export function scheduleProcesses(
  procs: ScheduledProcess[],
  algorithm: 'fcfs' | 'sjf' | 'rr',
  quantum = 2,
): ScheduleResult {
  const items = procs.map((p) => ({ ...p, remaining: p.burst, finish: 0 }));
  const slices: GanttSlice[] = [];
  let time = 0;

  if (algorithm === 'fcfs') {
    const sorted = [...items].sort((a, b) => a.arrival - b.arrival);
    for (const p of sorted) {
      if (time < p.arrival) time = p.arrival;
      slices.push({ processId: p.id, start: time, end: time + p.burst });
      time += p.burst;
      p.finish = time;
    }
  } else if (algorithm === 'sjf') {
    const done = new Set<string>();
    while (done.size < items.length) {
      const ready = items
        .filter((p) => !done.has(p.id) && p.arrival <= time)
        .sort((a, b) => a.burst - b.burst || a.arrival - b.arrival);
      if (ready.length === 0) {
        const nextArrival = Math.min(
          ...items.filter((p) => !done.has(p.id)).map((p) => p.arrival),
        );
        time = nextArrival;
        continue;
      }
      const p = ready[0];
      slices.push({ processId: p.id, start: time, end: time + p.burst });
      time += p.burst;
      p.finish = time;
      done.add(p.id);
    }
  } else {
    const q = Math.max(1, Math.trunc(quantum));
    const sorted = [...items].sort((a, b) => a.arrival - b.arrival);
    const queue: typeof items = [];
    let idx = 0;
    while (idx < sorted.length || queue.length > 0) {
      if (queue.length === 0 && idx < sorted.length && time < sorted[idx].arrival) {
        time = sorted[idx].arrival;
      }
      while (idx < sorted.length && sorted[idx].arrival <= time) {
        queue.push(sorted[idx]);
        idx += 1;
      }
      const p = queue.shift();
      if (!p) break;
      const run = Math.min(q, p.remaining);
      slices.push({ processId: p.id, start: time, end: time + run });
      time += run;
      p.remaining -= run;
      while (idx < sorted.length && sorted[idx].arrival <= time) {
        queue.push(sorted[idx]);
        idx += 1;
      }
      if (p.remaining > 0) queue.push(p);
      else p.finish = time;
    }
  }

  let totalWait = 0;
  let totalTurn = 0;
  for (const p of items) {
    const turnaround = p.finish - p.arrival;
    totalTurn += turnaround;
    totalWait += turnaround - p.burst;
  }

  return {
    slices,
    avgWaiting: items.length ? Number((totalWait / items.length).toFixed(2)) : 0,
    avgTurnaround: items.length ? Number((totalTurn / items.length).toFixed(2)) : 0,
  };
}

export interface CidrResult {
  valid: boolean;
  error?: string;
  ip: string;
  prefix: number;
  mask: string;
  network: string;
  broadcast: string;
  firstUsable: string;
  lastUsable: string;
  totalAddresses: number;
  usableHosts: number;
}

function intToIp(n: number): string {
  return [
    (n >>> 24) & 255,
    (n >>> 16) & 255,
    (n >>> 8) & 255,
    n & 255,
  ].join('.');
}

export function calculateCidr(input: string): CidrResult {
  const match = input.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
  if (!match) {
    return {
      valid: false,
      error: 'Use IPv4 CIDR notation such as 10.0.12.4/24',
      ip: input,
      prefix: 0,
      mask: '-',
      network: '-',
      broadcast: '-',
      firstUsable: '-',
      lastUsable: '-',
      totalAddresses: 0,
      usableHosts: 0,
    };
  }
  const octets = match.slice(1, 5).map(Number);
  const prefix = Number(match[5]);
  if (octets.some((o) => o < 0 || o > 255) || prefix < 0 || prefix > 32) {
    return {
      valid: false,
      error: 'Octets must be 0–255 and prefix must be /0–/32.',
      ip: input,
      prefix,
      mask: '-',
      network: '-',
      broadcast: '-',
      firstUsable: '-',
      lastUsable: '-',
      totalAddresses: 0,
      usableHosts: 0,
    };
  }
  const ipInt = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const netInt = (ipInt & maskInt) >>> 0;
  const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;
  const totalAddresses = Math.pow(2, 32 - prefix);
  const usableHosts = prefix === 32 ? 1 : prefix === 31 ? 2 : Math.max(0, totalAddresses - 2);
  const firstUsable = prefix >= 31 ? intToIp(netInt) : intToIp((netInt + 1) >>> 0);
  const lastUsable = prefix >= 31 ? intToIp(bcastInt) : intToIp((bcastInt - 1) >>> 0);

  return {
    valid: true,
    ip: octets.join('.'),
    prefix,
    mask: intToIp(maskInt),
    network: intToIp(netInt),
    broadcast: intToIp(bcastInt),
    firstUsable,
    lastUsable,
    totalAddresses,
    usableHosts,
  };
}

export function fnv1aHash(str: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function simulateConsistentHashRemap(
  keys: string[],
  nodesBefore: string[],
  nodesAfter: string[],
  virtualNodes: number,
): {
  consistentRemapPct: number;
  moduloRemapPct: number;
  countsAfter: Record<string, number>;
} {
  const buildRing = (nodes: string[]) => {
    const ring: Array<{ angle: number; node: string }> = [];
    const v = Math.max(1, virtualNodes);
    for (const node of nodes) {
      for (let i = 0; i < v; i++) {
        ring.push({ angle: fnv1aHash(`${node}#${i}`), node });
      }
    }
    return ring.sort((a, b) => a.angle - b.angle);
  };

  const assign = (ring: Array<{ angle: number; node: string }>, key: string): string => {
    if (ring.length === 0) return 'none';
    const h = fnv1aHash(key);
    const hit = ring.find((entry) => entry.angle >= h);
    return (hit ?? ring[0]).node;
  };

  const ringBefore = buildRing(nodesBefore);
  const ringAfter = buildRing(nodesAfter);

  let consistentMoved = 0;
  let moduloMoved = 0;
  const countsAfter: Record<string, number> = Object.fromEntries(nodesAfter.map((n) => [n, 0]));

  for (const key of keys) {
    const c1 = assign(ringBefore, key);
    const c2 = assign(ringAfter, key);
    if (c1 !== c2) consistentMoved += 1;
    countsAfter[c2] = (countsAfter[c2] ?? 0) + 1;

    const h = fnv1aHash(key);
    const m1 = nodesBefore[h % Math.max(1, nodesBefore.length)] ?? 'none';
    const m2 = nodesAfter[h % Math.max(1, nodesAfter.length)] ?? 'none';
    if (m1 !== m2) moduloMoved += 1;
  }

  const denom = Math.max(1, keys.length);
  return {
    consistentRemapPct: Number(((consistentMoved / denom) * 100).toFixed(1)),
    moduloRemapPct: Number(((moduloMoved / denom) * 100).toFixed(1)),
    countsAfter,
  };
}
