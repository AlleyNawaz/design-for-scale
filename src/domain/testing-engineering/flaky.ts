import { mulberry32 } from './model';

export type FlakeCause = 'timing' | 'shared_state' | 'race' | 'randomness' | 'selector' | 'external';

export interface FlakeRun {
  cause: FlakeCause;
  fixed: boolean;
  seed: number;
  attempt: number;
}

let sharedCounter = 0;

export function resetFlakySharedState(): void {
  sharedCounter = 0;
}

export function runFlakyScenario(run: FlakeRun): { passed: boolean; reason: string } {
  if (run.cause === 'timing') {
    if (run.fixed) return { passed: true, reason: 'The test waited for the ready flag instead of a fixed sleep.' };
    return { passed: run.attempt % 2 === 0, reason: 'A fixed sleep sometimes ends before the widget is ready.' };
  }
  if (run.cause === 'shared_state') {
    if (run.fixed) {
      return { passed: true, reason: 'Each test created its own counter.' };
    }
    sharedCounter += 1;
    return { passed: sharedCounter === 1, reason: 'A leftover counter from an earlier test changed the result.' };
  }
  if (run.cause === 'race') {
    if (run.fixed) return { passed: true, reason: 'The test waited for both writes before asserting.' };
    return { passed: run.attempt !== 1, reason: 'Two updates raced and the assertion observed the stale value.' };
  }
  if (run.cause === 'randomness') {
    if (run.fixed) {
      const random = mulberry32(run.seed);
      return { passed: random() >= 0, reason: `The generator used seed ${run.seed} and stayed reproducible.` };
    }
    return { passed: run.attempt % 3 !== 0, reason: 'An unseeded random value sometimes crossed the assertion threshold.' };
  }
  if (run.cause === 'selector') {
    if (run.fixed) return { passed: true, reason: 'The test selected the control by accessible name.' };
    return { passed: run.attempt !== 2, reason: 'A positional selector pointed at a different button after the layout changed.' };
  }
  if (run.fixed) return { passed: true, reason: 'The external dependency was replaced with a controlled fake.' };
  return { passed: run.attempt !== 1, reason: 'The live dependency failed on one attempt and the test had no timeout contract.' };
}

export function diagnoseFlake(cause: FlakeCause): string {
  if (cause === 'timing') return 'Replace sleeps with a wait for the observable ready state.';
  if (cause === 'shared_state') return 'Isolate fixtures so one test cannot leave data for the next test.';
  if (cause === 'race') return 'Wait for the concurrent work to finish before asserting.';
  if (cause === 'randomness') return 'Inject a seed and record it in the failure output.';
  if (cause === 'selector') return 'Prefer role and label selectors over position.';
  return 'Control the external dependency and give the call a bounded timeout.';
}
