import { LANGUAGE_SIMULATION_LABEL } from './ast';

export type ConcurrencyMode = 'race' | 'lock' | 'atomic' | 'message' | 'async';

export interface ConcurrencyStep {
  tick: number;
  actor: string;
  action: string;
  counter: number;
  note: string;
}

export interface ConcurrencyRun {
  label: string;
  mode: ConcurrencyMode;
  steps: ConcurrencyStep[];
  finalCounter: number;
  explanation: string;
}

export function simulateConcurrency(mode: ConcurrencyMode): ConcurrencyRun {
  const label = `${LANGUAGE_SIMULATION_LABEL} This schedule is deterministic teaching interleaving, not a real thread runtime.`;
  if (mode === 'race') {
    return {
      label,
      mode,
      finalCounter: 1,
      explanation: 'Both tasks read 0 before either write. The second write stores 1 and the lost update remains.',
      steps: [
        { tick: 1, actor: 'T1', action: 'read counter', counter: 0, note: 'T1 sees 0.' },
        { tick: 2, actor: 'T2', action: 'read counter', counter: 0, note: 'T2 also sees 0.' },
        { tick: 3, actor: 'T1', action: 'write 1', counter: 1, note: 'T1 stores 1.' },
        { tick: 4, actor: 'T2', action: 'write 1', counter: 1, note: 'T2 stores 1 again. One increment is lost.' },
      ],
    };
  }
  if (mode === 'lock') {
    return {
      label,
      mode,
      finalCounter: 2,
      explanation: 'The lock makes the read, add, and write one critical section. T2 waits until T1 unlocks.',
      steps: [
        { tick: 1, actor: 'T1', action: 'acquire lock', counter: 0, note: 'T1 enters the critical section.' },
        { tick: 2, actor: 'T2', action: 'wait for lock', counter: 0, note: 'T2 cannot read yet.' },
        { tick: 3, actor: 'T1', action: 'read, add, write 1', counter: 1, note: 'T1 finishes the increment.' },
        { tick: 4, actor: 'T1', action: 'release lock', counter: 1, note: 'The lock is free.' },
        { tick: 5, actor: 'T2', action: 'acquire lock', counter: 1, note: 'T2 enters next.' },
        { tick: 6, actor: 'T2', action: 'read, add, write 2', counter: 2, note: 'Both increments are kept.' },
      ],
    };
  }
  if (mode === 'atomic') {
    return {
      label,
      mode,
      finalCounter: 2,
      explanation: 'Each increment is one atomic step in this teaching model. There is no separate read and write for another task to split.',
      steps: [
        { tick: 1, actor: 'T1', action: 'atomic increment', counter: 1, note: 'The counter becomes 1 in one step.' },
        { tick: 2, actor: 'T2', action: 'atomic increment', counter: 2, note: 'The counter becomes 2 in one step.' },
      ],
    };
  }
  if (mode === 'message') {
    return {
      label,
      mode,
      finalCounter: 2,
      explanation: 'Tasks send increment messages. One owner applies them in mailbox order, so the shared counter is not written by both tasks.',
      steps: [
        { tick: 1, actor: 'T1', action: 'send increment', counter: 0, note: 'Message M1 is queued.' },
        { tick: 2, actor: 'T2', action: 'send increment', counter: 0, note: 'Message M2 is queued.' },
        { tick: 3, actor: 'owner', action: 'apply M1', counter: 1, note: 'The owner writes 1.' },
        { tick: 4, actor: 'owner', action: 'apply M2', counter: 2, note: 'The owner writes 2.' },
      ],
    };
  }
  return {
    label,
    mode: 'async',
    finalCounter: 2,
    explanation: 'The event loop runs one task until it yields. This teaching order is A start, B run, A resume. A real runtime may choose another ready task.',
    steps: [
      { tick: 1, actor: 'A', action: 'start and yield', counter: 0, note: 'A schedules a continuation.' },
      { tick: 2, actor: 'B', action: 'increment', counter: 1, note: 'B runs while A is waiting.' },
      { tick: 3, actor: 'A', action: 'resume and increment', counter: 2, note: 'A finishes after the yield.' },
    ],
  };
}
