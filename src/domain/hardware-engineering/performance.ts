/** Performance calculators. Results are formulas, not measured benchmarks. */

export interface CalcResult {
  ok: boolean;
  error: string | null;
  value: number | null;
  steps: string[];
  label: string;
}

const LABEL = 'Calculated educational result. This is not a measured benchmark.';

export function cpuTime(instructionCount: number, cpi: number, clockHz: number): CalcResult {
  if (![instructionCount, cpi, clockHz].every((value) => Number.isFinite(value) && value > 0)) {
    return { ok: false, error: 'Instruction count, CPI, and clock frequency must be positive.', value: null, steps: [], label: LABEL };
  }
  const cycles = instructionCount * cpi;
  const seconds = cycles / clockHz;
  return {
    ok: true,
    error: null,
    value: seconds,
    steps: [
      `Cycles = instruction count x CPI = ${instructionCount} x ${cpi} = ${cycles}`,
      `Clock period = 1 / ${clockHz} seconds`,
      `CPU time = cycles / frequency = ${seconds} seconds`,
    ],
    label: LABEL,
  };
}

export function cpiFromTime(seconds: number, instructionCount: number, clockHz: number): CalcResult {
  if (![seconds, instructionCount, clockHz].every((value) => Number.isFinite(value) && value > 0)) {
    return { ok: false, error: 'Time, instruction count, and frequency must be positive.', value: null, steps: [], label: LABEL };
  }
  const cpi = (seconds * clockHz) / instructionCount;
  return {
    ok: true,
    error: null,
    value: cpi,
    steps: [`CPI = (CPU time x frequency) / instruction count = ${cpi}`],
    label: LABEL,
  };
}

export function ipcFromCpi(cpi: number): CalcResult {
  if (!Number.isFinite(cpi) || cpi <= 0) {
    return { ok: false, error: 'CPI must be positive.', value: null, steps: [], label: LABEL };
  }
  return { ok: true, error: null, value: 1 / cpi, steps: [`IPC = 1 / CPI = ${1 / cpi}`], label: LABEL };
}

export function speedup(oldTime: number, newTime: number): CalcResult {
  if (![oldTime, newTime].every((value) => Number.isFinite(value) && value > 0)) {
    return { ok: false, error: 'Both times must be positive.', value: null, steps: [], label: LABEL };
  }
  return { ok: true, error: null, value: oldTime / newTime, steps: [`Speedup = old time / new time = ${oldTime / newTime}`], label: LABEL };
}

export function amdahl(parallelFraction: number, parallelSpeedup: number): CalcResult {
  if (!Number.isFinite(parallelFraction) || parallelFraction < 0 || parallelFraction > 1) {
    return { ok: false, error: 'Parallel fraction must be between 0 and 1.', value: null, steps: [], label: LABEL };
  }
  if (!Number.isFinite(parallelSpeedup) || parallelSpeedup <= 0) {
    return { ok: false, error: 'Parallel speedup must be positive.', value: null, steps: [], label: LABEL };
  }
  const serial = 1 - parallelFraction;
  const value = 1 / (serial + parallelFraction / parallelSpeedup);
  return {
    ok: true,
    error: null,
    value,
    steps: [
      `Serial fraction = 1 - ${parallelFraction} = ${serial}`,
      `Amdahl speedup = 1 / (${serial} + ${parallelFraction} / ${parallelSpeedup}) = ${value}`,
    ],
    label: LABEL,
  };
}

export function throughput(operations: number, seconds: number): CalcResult {
  if (![operations, seconds].every((value) => Number.isFinite(value) && value > 0)) {
    return { ok: false, error: 'Operations and time must be positive.', value: null, steps: [], label: LABEL };
  }
  return { ok: true, error: null, value: operations / seconds, steps: [`Throughput = operations / time = ${operations / seconds}`], label: LABEL };
}

export function memoryBandwidth(bytes: number, seconds: number): CalcResult {
  if (![bytes, seconds].every((value) => Number.isFinite(value) && value > 0)) {
    return { ok: false, error: 'Bytes and time must be positive.', value: null, steps: [], label: LABEL };
  }
  return {
    ok: true,
    error: null,
    value: bytes / seconds,
    steps: [`Bandwidth = bytes / time = ${bytes / seconds} bytes per second`, 'Bandwidth is a rate. Latency is the wait for one access.'],
    label: LABEL,
  };
}
