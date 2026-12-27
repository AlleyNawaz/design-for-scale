/** Simplified MESI teaching model. Two to four cores, one shared line. */

export type MesiState = 'M' | 'E' | 'S' | 'I';

export interface CoherenceEvent {
  core: number;
  op: 'read' | 'write';
  states: MesiState[];
  message: string;
}

export interface CoherenceResult {
  ok: boolean;
  error: string | null;
  assumptions: string[];
  events: CoherenceEvent[];
  states: MesiState[];
}

export const MESI_ASSUMPTIONS = [
  'One shared cache line is modeled.',
  'A read miss uses BusRd. A write miss uses BusRdX.',
  'A write to a Shared line uses BusUpgr and invalidates other copies.',
  'This is a teaching protocol, not a vendor coherence implementation.',
] as const;

export function createMesi(coreCount: number): MesiState[] {
  return Array.from({ length: coreCount }, () => 'I' as MesiState);
}

export function stepMesi(states: MesiState[], core: number, op: 'read' | 'write'): { states: MesiState[]; message: string; error: string | null } {
  if (core < 0 || core >= states.length) {
    return { states, message: '', error: 'Select a valid core.' };
  }
  const next = [...states];
  const current = next[core];

  if (op === 'read') {
    if (current === 'M' || current === 'E' || current === 'S') {
      return { states: next, message: `Core ${core} read hit in ${current}. No bus request.`, error: null };
    }
    const owner = next.findIndex((state) => state === 'M');
    if (owner >= 0) {
      next[owner] = 'S';
      next[core] = 'S';
      return { states: next, message: `Core ${core} BusRd. Core ${owner} writes back the Modified line and both copies become Shared.`, error: null };
    }
    const shared = next.some((state) => state === 'E' || state === 'S');
    if (shared) {
      next.forEach((state, index) => {
        if (state === 'E') next[index] = 'S';
      });
      next[core] = 'S';
      return { states: next, message: `Core ${core} BusRd. Existing Exclusive copies become Shared.`, error: null };
    }
    next[core] = 'E';
    return { states: next, message: `Core ${core} BusRd. No other cache holds the line, so the new copy is Exclusive.`, error: null };
  }

  if (current === 'M') {
    return { states: next, message: `Core ${core} write hit in Modified. No bus request.`, error: null };
  }
  if (current === 'E') {
    next[core] = 'M';
    return { states: next, message: `Core ${core} write hit in Exclusive. Silent upgrade to Modified.`, error: null };
  }
  next.forEach((state, index) => {
    if (index !== core && state !== 'I') next[index] = 'I';
  });
  next[core] = 'M';
  const message =
    current === 'S'
      ? `Core ${core} BusUpgr. Other Shared copies are invalidated. Core ${core} becomes Modified.`
      : `Core ${core} BusRdX. Other copies are invalidated. Core ${core} becomes Modified.`;
  return { states: next, message, error: null };
}

export function simulateMesi(coreCount: number, ops: Array<{ core: number; op: 'read' | 'write' }>): CoherenceResult {
  if (coreCount < 2 || coreCount > 4) {
    return { ok: false, error: 'Use 2 to 4 cores.', assumptions: [...MESI_ASSUMPTIONS], events: [], states: [] };
  }
  if (ops.length === 0 || ops.length > 16) {
    return { ok: false, error: 'Provide 1 to 16 operations.', assumptions: [...MESI_ASSUMPTIONS], events: [], states: createMesi(coreCount) };
  }
  let states = createMesi(coreCount);
  const events: CoherenceEvent[] = [];
  for (const item of ops) {
    const result = stepMesi(states, item.core, item.op);
    if (result.error) {
      return { ok: false, error: result.error, assumptions: [...MESI_ASSUMPTIONS], events, states };
    }
    states = result.states;
    events.push({ core: item.core, op: item.op, states: [...states], message: result.message });
  }
  return { ok: true, error: null, assumptions: [...MESI_ASSUMPTIONS], events, states };
}

export const DEFAULT_MESI_OPS: Array<{ core: number; op: 'read' | 'write' }> = [
  { core: 0, op: 'read' },
  { core: 1, op: 'read' },
  { core: 0, op: 'write' },
  { core: 1, op: 'read' },
];
