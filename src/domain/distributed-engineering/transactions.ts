import { runSaga, runTwoPc, type SagaStep } from '@/domain/ds-sim-engines';

export type ParticipantState = 'working' | 'prepared' | 'committed' | 'aborted' | 'in_doubt';

export interface TwoPcMachine {
  coordinator: 'idle' | 'preparing' | 'committing' | 'aborting' | 'crashed';
  participants: Record<string, ParticipantState>;
  history: string[];
}

export function createTwoPc(names: string[]): TwoPcMachine {
  return {
    coordinator: 'idle',
    participants: Object.fromEntries(names.map((name) => [name, 'working'])),
    history: ['Coordinator idle. Participants working.'],
  };
}

export function prepareTwoPc(machine: TwoPcMachine, votes: Record<string, 'YES' | 'NO'>): TwoPcMachine {
  machine.coordinator = 'preparing';
  for (const [name, vote] of Object.entries(votes)) {
    machine.participants[name] = vote === 'YES' ? 'prepared' : 'aborted';
  }
  machine.history.push('Prepare phase finished. YES voters hold locks in prepared state.');
  return machine;
}

export function crashCoordinator(machine: TwoPcMachine): TwoPcMachine {
  machine.coordinator = 'crashed';
  for (const [name, state] of Object.entries(machine.participants)) {
    if (state === 'prepared') machine.participants[name] = 'in_doubt';
  }
  machine.history.push('Coordinator crashed. Prepared participants are in doubt and keep locks.');
  return machine;
}

export function finishTwoPc(machine: TwoPcMachine): TwoPcMachine {
  if (machine.coordinator === 'crashed') {
    machine.history.push('Outcome remains uncertain until the coordinator recovers. Rollback is not automatic.');
    return machine;
  }
  const aborted = Object.values(machine.participants).some((state) => state === 'aborted');
  machine.coordinator = aborted ? 'aborting' : 'committing';
  for (const name of Object.keys(machine.participants)) {
    if (machine.participants[name] === 'prepared' || machine.participants[name] === 'working') {
      machine.participants[name] = aborted ? 'aborted' : 'committed';
    }
  }
  machine.history.push(aborted ? 'Coordinator aborted the transaction.' : 'Coordinator committed the transaction.');
  return machine;
}

export function summarizeTwoPc(votes: Record<string, 'YES' | 'NO'>, crash: boolean) {
  return runTwoPc(votes, crash);
}

export function summarizeSaga(failAt: SagaStep | null, mode: 'orchestration' | 'choreography' = 'orchestration') {
  return runSaga(mode, failAt);
}

export interface OutboxRecord {
  id: string;
  payload: string;
  published: boolean;
}

export function publishOutbox(records: OutboxRecord[], id: string): OutboxRecord[] {
  return records.map((record) => (record.id === id ? { ...record, published: true } : record));
}

export function applyInbox(seen: Set<string>, id: string): { applied: boolean; seen: Set<string> } {
  if (seen.has(id)) return { applied: false, seen };
  const next = new Set(seen);
  next.add(id);
  return { applied: true, seen: next };
}
