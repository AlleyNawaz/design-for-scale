import {
  compareVectorClocks,
  lamportReceive,
  lamportTick,
  vectorReceive,
  vectorTick,
  type CausalRelation,
  type VectorClock,
} from '@/domain/ds-sim-engines';

export interface PhysicalClock {
  id: string;
  wallMs: number;
  driftPpm: number;
}

export interface ClockEvent {
  id: string;
  nodeId: string;
  kind: 'local' | 'send' | 'receive';
  lamport: number;
  vector: VectorClock;
  physicalMs: number;
  peer?: string;
}

export interface ClockTrace {
  nodes: string[];
  physical: PhysicalClock[];
  lamport: Record<string, number>;
  vector: Record<string, VectorClock>;
  events: ClockEvent[];
  pending: Array<{ from: string; to: string; lamport: number; vector: VectorClock }>;
}

export function createClockTrace(nodes = ['A', 'B', 'C']): ClockTrace {
  const lamport: Record<string, number> = {};
  const vector: Record<string, VectorClock> = {};
  for (const node of nodes) {
    lamport[node] = 0;
    vector[node] = Object.fromEntries(nodes.map((id) => [id, 0]));
  }
  return {
    nodes,
    physical: nodes.map((id, index) => ({ id, wallMs: 1000, driftPpm: index === 0 ? 0 : index === 1 ? 20000 : -15000 })),
    lamport,
    vector,
    events: [],
    pending: [],
  };
}

function record(trace: ClockTrace, nodeId: string, kind: ClockEvent['kind'], peer?: string): ClockEvent {
  const physical = trace.physical.find((clock) => clock.id === nodeId)!;
  const event: ClockEvent = {
    id: `e${trace.events.length + 1}`,
    nodeId,
    kind,
    lamport: trace.lamport[nodeId],
    vector: { ...trace.vector[nodeId] },
    physicalMs: physical.wallMs,
    peer,
  };
  trace.events.push(event);
  return event;
}

export function tickPhysical(trace: ClockTrace, elapsedMs: number): ClockTrace {
  for (const clock of trace.physical) {
    const drift = Math.round((elapsedMs * clock.driftPpm) / 1_000_000);
    clock.wallMs += elapsedMs + drift;
  }
  return trace;
}

export function clockSkewMs(trace: ClockTrace): number {
  const values = trace.physical.map((clock) => clock.wallMs);
  return Math.max(...values) - Math.min(...values);
}

export function localClockEvent(trace: ClockTrace, nodeId: string): ClockEvent {
  trace.lamport[nodeId] = lamportTick(trace.lamport[nodeId]);
  trace.vector[nodeId] = vectorTick(trace.vector[nodeId], nodeId);
  return record(trace, nodeId, 'local');
}

export function sendClockMessage(trace: ClockTrace, from: string, to: string): ClockEvent {
  const event = localClockEvent(trace, from);
  event.kind = 'send';
  event.peer = to;
  trace.pending.push({
    from,
    to,
    lamport: event.lamport,
    vector: { ...event.vector },
  });
  return event;
}

export function receiveClockMessage(trace: ClockTrace, to: string): ClockEvent | null {
  const index = trace.pending.findIndex((message) => message.to === to);
  if (index < 0) return null;
  const message = trace.pending.splice(index, 1)[0];
  trace.lamport[to] = lamportReceive(trace.lamport[to], message.lamport);
  trace.vector[to] = vectorReceive(trace.vector[to], message.vector, to);
  const event = record(trace, to, 'receive', message.from);
  return event;
}

export function hybridLogicalClock(physicalMs: number, logical: number): { physicalMs: number; logical: number } {
  return { physicalMs, logical };
}

export function relateClockEvents(a: ClockEvent, b: ClockEvent): CausalRelation {
  return compareVectorClocks(a.vector, b.vector);
}

export function happensBefore(a: ClockEvent, b: ClockEvent): boolean {
  return relateClockEvents(a, b) === 'before';
}

export function concurrentEvents(a: ClockEvent, b: ClockEvent): boolean {
  return relateClockEvents(a, b) === 'concurrent';
}
