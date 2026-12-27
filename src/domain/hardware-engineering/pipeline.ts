/** Deterministic five-stage pipeline with optional forwarding. */

export type PipeStage = 'IF' | 'ID' | 'EX' | 'MEM' | 'WB';

export interface PipeInstr {
  id: string;
  text: string;
  dest?: string;
  src: string[];
  branch?: boolean;
  taken?: boolean;
}

export interface InFlight {
  instrId: string;
  stage: PipeStage;
}

export interface PipelineState {
  cycle: number;
  forwarding: boolean;
  predictTaken: boolean;
  nextFetch: number;
  inFlight: InFlight[];
  completed: string[];
  stalledCycles: number;
  flushed: number;
  utilization: number;
  note: string;
  history: string[];
  program: PipeInstr[];
}

export const DEFAULT_PIPELINE_PROGRAM: PipeInstr[] = [
  { id: 'I1', text: 'ADD R1, R2, R3', dest: 'R1', src: ['R2', 'R3'] },
  { id: 'I2', text: 'ADD R4, R1, R5', dest: 'R4', src: ['R1', 'R5'] },
  { id: 'I3', text: 'SUB R6, R4, R7', dest: 'R6', src: ['R4', 'R7'] },
  { id: 'I4', text: 'BEQ R6, R0, 2', src: ['R6', 'R0'], branch: true, taken: true },
  { id: 'I5', text: 'ADD R8, R8, R1', dest: 'R8', src: ['R8', 'R1'] },
];

const NEXT: Record<PipeStage, PipeStage | 'DONE'> = {
  IF: 'ID',
  ID: 'EX',
  EX: 'MEM',
  MEM: 'WB',
  WB: 'DONE',
};

export function createPipeline(forwarding = false, predictTaken = false): PipelineState {
  return {
    cycle: 0,
    forwarding,
    predictTaken,
    nextFetch: 0,
    inFlight: [],
    completed: [],
    stalledCycles: 0,
    flushed: 0,
    utilization: 0,
    note: 'Press step to move instructions through IF, ID, EX, MEM, and WB.',
    history: ['Pipeline reset.'],
    program: DEFAULT_PIPELINE_PROGRAM,
  };
}

function findInstr(program: PipeInstr[], id: string): PipeInstr | undefined {
  return program.find((item) => item.id === id);
}

function rawHazard(state: PipelineState, candidate: PipeInstr): PipeInstr | null {
  for (const slot of state.inFlight) {
    const producer = findInstr(state.program, slot.instrId);
    if (!producer?.dest || !candidate.src.includes(producer.dest)) continue;
    if (!state.forwarding) return producer;
    if (slot.stage === 'IF' || slot.stage === 'ID') return producer;
  }
  return null;
}

export function stepPipeline(state: PipelineState): PipelineState {
  const next: PipelineState = {
    ...state,
    cycle: state.cycle + 1,
    inFlight: state.inFlight.map((slot) => ({ ...slot })),
    completed: [...state.completed],
    history: [...state.history],
  };

  const advanced: InFlight[] = [];
  let resolvedBranch: PipeInstr | null = null;
  for (const slot of next.inFlight) {
    const dest = NEXT[slot.stage];
    if (dest === 'DONE') {
      if (!next.completed.includes(slot.instrId)) next.completed.push(slot.instrId);
      continue;
    }
    advanced.push({ instrId: slot.instrId, stage: dest });
    const instr = findInstr(next.program, slot.instrId);
    if (instr?.branch && dest === 'EX') resolvedBranch = instr;
  }
  next.inFlight = advanced;

  let stalled = false;
  if (next.nextFetch < next.program.length) {
    const candidate = next.program[next.nextFetch];
    const hazard = rawHazard(next, candidate);
    if (hazard) {
      stalled = true;
      next.stalledCycles += 1;
      next.note = `Data hazard: ${candidate.id} needs ${hazard.dest} from ${hazard.id}. ${
        next.forwarding ? 'Forwarding cannot supply a value that is still in IF or ID.' : 'Without forwarding the consumer waits until the producer writes back.'
      }`;
    } else {
      next.inFlight.push({ instrId: candidate.id, stage: 'IF' });
      next.nextFetch += 1;
    }
  }

  if (resolvedBranch) {
    const actualTaken = Boolean(resolvedBranch.taken);
    if (actualTaken !== next.predictTaken) {
      const flushedIds = next.inFlight.filter((slot) => slot.stage === 'IF' || slot.stage === 'ID').map((slot) => slot.instrId);
      next.inFlight = next.inFlight.filter((slot) => slot.stage !== 'IF' && slot.stage !== 'ID');
      next.flushed += flushedIds.length;
      next.nextFetch = Math.min(next.program.length, next.program.findIndex((item) => item.id === resolvedBranch!.id) + 1);
      next.note = `Control hazard: ${resolvedBranch.id} was predicted ${next.predictTaken ? 'taken' : 'not taken'} and resolved ${
        actualTaken ? 'taken' : 'not taken'
      }. Younger fetches were flushed.`;
    }
  }

  if (!stalled && !next.note.startsWith('Control') && !next.note.startsWith('Data')) {
    next.note = `Cycle ${next.cycle}: instructions advanced one stage. A pipeline raises throughput. One instruction still occupies five stages.`;
  }
  next.utilization = Number((next.inFlight.length / 5).toFixed(2));
  next.history.push(
    `Cycle ${next.cycle}: ${next.inFlight.map((slot) => `${slot.instrId}:${slot.stage}`).join(' ') || 'idle'}`,
  );
  return next;
}

export function runPipeline(state: PipelineState, cycles: number): PipelineState {
  let current = state;
  for (let i = 0; i < cycles; i += 1) current = stepPipeline(current);
  return current;
}
