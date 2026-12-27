/**
 * Deterministic educational operating-system models.
 * These functions do not inspect or control the host operating system.
 */

export const OS_SIMULATION_LABEL =
  'Educational simulation. This model does not inspect or control the host operating system.';

export interface OsError {
  ok: false;
  error: string;
}

function fail(error: string): OsError {
  return { ok: false, error };
}

function isNonNegInt(value: number): boolean {
  return Number.isInteger(value) && value >= 0;
}

function isPosInt(value: number): boolean {
  return Number.isInteger(value) && value > 0;
}

function round2(value: number): number {
  return Number(value.toFixed(2));
}

/* -------------------------------------------------------------------------- */
/* Process and thread state                                                    */
/* -------------------------------------------------------------------------- */

export type ProcessState = 'new' | 'ready' | 'running' | 'waiting' | 'stopped' | 'zombie' | 'terminated';
export type ThreadState = 'ready' | 'running' | 'waiting' | 'terminated';

export interface SimThread {
  tid: string;
  state: ThreadState;
  stackLabel: string;
}

export interface SimProcess {
  pid: string;
  parentPid: string | null;
  state: ProcessState;
  exitCode: number | null;
  waited: boolean;
  memory: Record<string, string>;
  fds: string[];
  threads: SimThread[];
  children: string[];
}

export interface ProcessTable {
  nextPid: number;
  nextTid: number;
  runningPid: string | null;
  processes: SimProcess[];
  log: string[];
}

export function createProcessTable(): ProcessTable {
  return {
    nextPid: 1,
    nextTid: 1,
    runningPid: null,
    processes: [],
    log: ['Empty educational process table. No host process was created.'],
  };
}

function cloneTable(table: ProcessTable): ProcessTable {
  return {
    nextPid: table.nextPid,
    nextTid: table.nextTid,
    runningPid: table.runningPid,
    processes: table.processes.map((proc) => ({
      ...proc,
      memory: { ...proc.memory },
      fds: [...proc.fds],
      threads: proc.threads.map((thread) => ({ ...thread })),
      children: [...proc.children],
    })),
    log: [...table.log],
  };
}

function findProcess(table: ProcessTable, pid: string): SimProcess | undefined {
  return table.processes.find((proc) => proc.pid === pid);
}

export function createSimProcess(
  table: ProcessTable,
  parentPid: string | null = null,
): { ok: true; table: ProcessTable; pid: string } | OsError {
  if (table.processes.length >= 16) return fail('The teaching table holds at most 16 processes.');
  if (parentPid) {
    const parent = findProcess(table, parentPid);
    if (!parent || parent.state === 'terminated' || parent.state === 'zombie') {
      return fail('Parent process is missing or already finished.');
    }
  }
  const next = cloneTable(table);
  const pid = `P${next.nextPid}`;
  const tid = `T${next.nextTid}`;
  next.nextPid += 1;
  next.nextTid += 1;
  const proc: SimProcess = {
    pid,
    parentPid,
    state: 'ready',
    exitCode: null,
    waited: false,
    memory: { heap: 'private' },
    fds: ['stdin', 'stdout', 'stderr'],
    threads: [{ tid, state: 'ready', stackLabel: `${pid}-stack` }],
    children: [],
  };
  next.processes.push(proc);
  if (parentPid) {
    const parent = findProcess(next, parentPid);
    parent?.children.push(pid);
  }
  next.log.push(`${pid} created${parentPid ? ` as a child of ${parentPid}` : ''}. State is ready.`);
  return { ok: true, table: next, pid };
}

export function createSimThread(
  table: ProcessTable,
  pid: string,
): { ok: true; table: ProcessTable; tid: string } | OsError {
  const proc = findProcess(table, pid);
  if (!proc) return fail('Unknown process.');
  if (proc.state === 'terminated' || proc.state === 'zombie') return fail('Cannot add a thread to a finished process.');
  if (proc.threads.length >= 8) return fail('The teaching process holds at most 8 threads.');
  const next = cloneTable(table);
  const target = findProcess(next, pid)!;
  const tid = `T${next.nextTid}`;
  next.nextTid += 1;
  target.threads.push({ tid, state: 'ready', stackLabel: `${pid}-${tid}-stack` });
  next.log.push(`${tid} created in ${pid}. It shares the process heap and file descriptors, and keeps its own stack.`);
  return { ok: true, table: next, tid };
}

export function dispatchProcess(
  table: ProcessTable,
  pid: string,
): { ok: true; table: ProcessTable } | OsError {
  const proc = findProcess(table, pid);
  if (!proc) return fail('Unknown process.');
  if (proc.state !== 'ready') return fail(`${pid} is ${proc.state} and cannot be dispatched.`);
  const next = cloneTable(table);
  if (next.runningPid && next.runningPid !== pid) {
    const current = findProcess(next, next.runningPid);
    if (current && current.state === 'running') {
      current.state = 'ready';
      current.threads.forEach((thread) => {
        if (thread.state === 'running') thread.state = 'ready';
      });
      next.log.push(`${current.pid} saved its registers and moved from running to ready.`);
    }
  }
  const target = findProcess(next, pid)!;
  target.state = 'running';
  const thread = target.threads.find((item) => item.state === 'ready') ?? target.threads[0];
  if (thread && thread.state !== 'terminated') thread.state = 'running';
  next.runningPid = pid;
  next.log.push(`${pid} is running. This is a teaching context switch, not a host scheduler.`);
  return { ok: true, table: next };
}

export function blockProcess(table: ProcessTable, pid: string): { ok: true; table: ProcessTable } | OsError {
  const proc = findProcess(table, pid);
  if (!proc) return fail('Unknown process.');
  if (proc.state !== 'running') return fail('Only a running process can block on an educational wait.');
  const next = cloneTable(table);
  const target = findProcess(next, pid)!;
  target.state = 'waiting';
  target.threads.forEach((thread) => {
    if (thread.state === 'running') thread.state = 'waiting';
  });
  next.runningPid = null;
  next.log.push(`${pid} moved from running to waiting.`);
  return { ok: true, table: next };
}

export function wakeProcess(table: ProcessTable, pid: string): { ok: true; table: ProcessTable } | OsError {
  const proc = findProcess(table, pid);
  if (!proc) return fail('Unknown process.');
  if (proc.state !== 'waiting' && proc.state !== 'stopped') return fail(`${pid} is not waiting or stopped.`);
  const next = cloneTable(table);
  const target = findProcess(next, pid)!;
  target.state = 'ready';
  target.threads.forEach((thread) => {
    if (thread.state === 'waiting') thread.state = 'ready';
  });
  next.log.push(`${pid} moved to ready.`);
  return { ok: true, table: next };
}

export function sendSimSignal(
  table: ProcessTable,
  pid: string,
  signal: 'SIGSTOP' | 'SIGCONT' | 'SIGTERM',
): { ok: true; table: ProcessTable } | OsError {
  const proc = findProcess(table, pid);
  if (!proc) return fail('Unknown process.');
  if (proc.state === 'terminated' || proc.state === 'zombie') return fail('Finished processes ignore these teaching signals.');
  if (signal === 'SIGSTOP') {
    if (proc.state === 'stopped') return fail(`${pid} is already stopped.`);
    const next = cloneTable(table);
    const target = findProcess(next, pid)!;
    target.state = 'stopped';
    if (next.runningPid === pid) next.runningPid = null;
    next.log.push(`${pid} received simulated SIGSTOP and is stopped.`);
    return { ok: true, table: next };
  }
  if (signal === 'SIGCONT') return wakeProcess(table, pid);
  return exitProcess(table, pid, 143);
}

export function exitProcess(
  table: ProcessTable,
  pid: string,
  exitCode = 0,
): { ok: true; table: ProcessTable } | OsError {
  const proc = findProcess(table, pid);
  if (!proc) return fail('Unknown process.');
  if (proc.state === 'terminated' || proc.state === 'zombie') return fail(`${pid} already finished.`);
  if (!Number.isInteger(exitCode)) return fail('Exit code must be an integer.');
  const next = cloneTable(table);
  const target = findProcess(next, pid)!;
  target.exitCode = exitCode;
  target.threads.forEach((thread) => {
    thread.state = 'terminated';
  });
  if (next.runningPid === pid) next.runningPid = null;
  for (const childId of target.children) {
    const child = findProcess(next, childId);
    if (child && child.state !== 'terminated') child.parentPid = null;
  }
  if (target.parentPid) {
    target.state = 'zombie';
    next.log.push(`${pid} exited with ${exitCode} and is a zombie until its parent waits.`);
  } else {
    target.state = 'terminated';
    next.log.push(`${pid} exited with ${exitCode} and has no parent to wait, so the teaching table reaps it.`);
  }
  return { ok: true, table: next };
}

export function waitForChild(
  table: ProcessTable,
  parentPid: string,
  childPid: string,
): { ok: true; table: ProcessTable; exitCode: number } | OsError {
  const parent = findProcess(table, parentPid);
  const child = findProcess(table, childPid);
  if (!parent || !child) return fail('Unknown parent or child.');
  if (child.parentPid !== parentPid) return fail(`${childPid} is not a child of ${parentPid}.`);
  if (child.state !== 'zombie') return fail(`${childPid} has not exited yet.`);
  const next = cloneTable(table);
  const finished = findProcess(next, childPid)!;
  finished.state = 'terminated';
  finished.waited = true;
  next.log.push(`${parentPid} waited for ${childPid} and collected exit code ${finished.exitCode}. The zombie slot is released.`);
  return { ok: true, table: next, exitCode: finished.exitCode ?? 0 };
}

export function writeSharedMemory(
  table: ProcessTable,
  pid: string,
  key: string,
  value: string,
): { ok: true; table: ProcessTable } | OsError {
  const proc = findProcess(table, pid);
  if (!proc) return fail('Unknown process.');
  if (proc.state === 'terminated' || proc.state === 'zombie') return fail('Finished processes cannot write memory.');
  if (!/^[a-z][a-z0-9_]{0,20}$/.test(key)) return fail('Memory keys must be short lowercase identifiers.');
  const next = cloneTable(table);
  findProcess(next, pid)!.memory[key] = value.slice(0, 40);
  next.log.push(`${pid} wrote ${key}. Sibling threads see this heap value. Other processes do not.`);
  return { ok: true, table: next };
}

/* -------------------------------------------------------------------------- */
/* CPU scheduling                                                              */
/* -------------------------------------------------------------------------- */

export type SchedAlgorithm = 'fcfs' | 'sjf' | 'srtf' | 'rr' | 'priority' | 'mlq';

export interface SchedJob {
  id: string;
  arrival: number;
  burst: number;
  priority?: number;
  queue?: 'interactive' | 'batch';
}

export interface SchedSlice {
  processId: string;
  start: number;
  end: number;
}

export interface SchedMetrics {
  id: string;
  arrival: number;
  burst: number;
  priority: number;
  start: number;
  finish: number;
  waiting: number;
  turnaround: number;
  response: number;
}

export interface SchedOutcome {
  ok: true;
  algorithm: SchedAlgorithm;
  assumptions: string[];
  slices: SchedSlice[];
  processes: SchedMetrics[];
  avgWaiting: number;
  avgTurnaround: number;
  avgResponse: number;
  cpuUtilization: number;
}

const MAX_JOBS = 24;

function validateJobs(jobs: SchedJob[], algorithm: SchedAlgorithm, quantum: number): string | null {
  if (!Array.isArray(jobs) || jobs.length === 0) return 'Add at least one process.';
  if (jobs.length > MAX_JOBS) return `At most ${MAX_JOBS} processes are allowed.`;
  const ids = new Set<string>();
  for (const job of jobs) {
    if (!job.id || ids.has(job.id)) return 'Each process needs a unique id.';
    ids.add(job.id);
    if (!isNonNegInt(job.arrival)) return `${job.id}: arrival must be a non-negative integer.`;
    if (!isPosInt(job.burst)) return `${job.id}: burst must be a positive integer.`;
    if (job.priority !== undefined && !isNonNegInt(job.priority)) return `${job.id}: priority must be a non-negative integer.`;
    if (job.queue && job.queue !== 'interactive' && job.queue !== 'batch') return `${job.id}: queue must be interactive or batch.`;
  }
  if (algorithm === 'rr' && !isPosInt(quantum)) return 'Round Robin quantum must be a positive integer.';
  return null;
}

function byArrivalId(a: { arrival: number; id: string }, b: { arrival: number; id: string }): number {
  return a.arrival - b.arrival || a.id.localeCompare(b.id);
}

export function scheduleWorkload(
  jobs: SchedJob[],
  algorithm: SchedAlgorithm,
  quantum = 2,
): SchedOutcome | OsError {
  const problem = validateJobs(jobs, algorithm, quantum);
  if (problem) return fail(problem);

  const assumptions = [
    'Arrival and burst values are integer teaching ticks, not measured CPU times.',
    'Waiting time is turnaround minus burst. Response time is first start minus arrival.',
    'Idle gaps after the first arrival count against CPU utilization.',
    'A lower priority number means higher priority.',
    'This schedule is an educational model, not the Linux scheduler.',
  ];
  if (algorithm === 'sjf') assumptions.push('SJF here is non-preemptive and uses the known burst.');
  if (algorithm === 'srtf') assumptions.push('SRTF preempts only when a ready process has strictly less remaining time.');
  if (algorithm === 'rr') assumptions.push('Processes that arrive during a quantum join the queue before the preempted process is appended.');
  if (algorithm === 'priority') assumptions.push('Priority scheduling here is non-preemptive.');
  if (algorithm === 'mlq') {
    assumptions.push('Multilevel queue: interactive processes use Round Robin with quantum 2 and always run before batch FCFS.');
    assumptions.push('A running batch process is preempted when an interactive process arrives.');
  }

  type Live = SchedJob & { remaining: number; start: number | null; finish: number | null; priority: number };
  const live: Live[] = jobs.map((job) => ({
    ...job,
    remaining: job.burst,
    start: null,
    finish: null,
    priority: job.priority ?? 0,
    queue: job.queue ?? 'batch',
  }));

  const slices: SchedSlice[] = [];
  const markStart = (job: Live, time: number) => {
    if (job.start === null) job.start = time;
  };

  const runNonPreemptive = (pick: (ready: Live[]) => Live) => {
    let time = 0;
    let done = 0;
    while (done < live.length) {
      const ready = live.filter((job) => job.finish === null && job.arrival <= time);
      if (ready.length === 0) {
        time = Math.min(...live.filter((job) => job.finish === null).map((job) => job.arrival));
        continue;
      }
      const job = pick(ready);
      markStart(job, time);
      slices.push({ processId: job.id, start: time, end: time + job.burst });
      time += job.burst;
      job.remaining = 0;
      job.finish = time;
      done += 1;
    }
  };

  if (algorithm === 'fcfs') {
    runNonPreemptive((ready) => [...ready].sort(byArrivalId)[0]);
  } else if (algorithm === 'sjf') {
    runNonPreemptive((ready) => [...ready].sort((a, b) => a.burst - b.burst || byArrivalId(a, b))[0]);
  } else if (algorithm === 'priority') {
    runNonPreemptive((ready) => [...ready].sort((a, b) => a.priority - b.priority || byArrivalId(a, b))[0]);
  } else if (algorithm === 'srtf') {
    let time = Math.min(...live.map((job) => job.arrival));
    while (live.some((job) => job.finish === null)) {
      const ready = live.filter((job) => job.finish === null && job.arrival <= time && job.remaining > 0);
      if (ready.length === 0) {
        time = Math.min(...live.filter((job) => job.finish === null).map((job) => job.arrival));
        continue;
      }
      ready.sort((a, b) => a.remaining - b.remaining || byArrivalId(a, b));
      const job = ready[0];
      markStart(job, time);
      const future = live
        .filter((other) => other.finish === null && other.arrival > time)
        .map((other) => other.arrival);
      const nextArrival = future.length ? Math.min(...future) : Number.POSITIVE_INFINITY;
      const run = Math.min(job.remaining, nextArrival - time);
      slices.push({ processId: job.id, start: time, end: time + run });
      time += run;
      job.remaining -= run;
      if (job.remaining === 0) job.finish = time;
    }
  } else if (algorithm === 'rr') {
    const ordered = [...live].sort(byArrivalId);
    const queue: Live[] = [];
    let time = 0;
    let idx = 0;
    const enqueueArrived = () => {
      while (idx < ordered.length && ordered[idx].arrival <= time) {
        queue.push(ordered[idx]);
        idx += 1;
      }
    };
    while (idx < ordered.length || queue.length > 0) {
      if (queue.length === 0 && idx < ordered.length && time < ordered[idx].arrival) time = ordered[idx].arrival;
      enqueueArrived();
      const job = queue.shift();
      if (!job) break;
      markStart(job, time);
      const run = Math.min(quantum, job.remaining);
      slices.push({ processId: job.id, start: time, end: time + run });
      time += run;
      job.remaining -= run;
      enqueueArrived();
      if (job.remaining > 0) queue.push(job);
      else job.finish = time;
    }
  } else {
    let time = Math.min(...live.map((job) => job.arrival));
    const interactive: Live[] = [];
    const batch: Live[] = [];
    const seen = new Set<string>();
    const admit = () => {
      for (const job of [...live].sort(byArrivalId)) {
        if (!seen.has(job.id) && job.arrival <= time && job.finish === null) {
          seen.add(job.id);
          if (job.queue === 'interactive') interactive.push(job);
          else batch.push(job);
        }
      }
    };
    while (live.some((job) => job.finish === null)) {
      admit();
      if (interactive.length === 0 && batch.length === 0) {
        time = Math.min(...live.filter((job) => job.finish === null && !seen.has(job.id)).map((job) => job.arrival));
        continue;
      }
      if (interactive.length > 0) {
        const job = interactive.shift()!;
        markStart(job, time);
        const run = Math.min(2, job.remaining);
        const futureInteractive = live
          .filter((other) => other.finish === null && other.queue === 'interactive' && other.arrival > time)
          .map((other) => other.arrival);
        const nextInteractive = futureInteractive.length ? Math.min(...futureInteractive) : Number.POSITIVE_INFINITY;
        const slice = Math.min(run, nextInteractive - time);
        slices.push({ processId: job.id, start: time, end: time + slice });
        time += slice;
        job.remaining -= slice;
        admit();
        if (job.remaining > 0) interactive.push(job);
        else job.finish = time;
      } else {
        const job = batch[0];
        markStart(job, time);
        const futureInteractive = live
          .filter((other) => other.finish === null && other.queue === 'interactive' && other.arrival > time)
          .map((other) => other.arrival);
        const nextInteractive = futureInteractive.length ? Math.min(...futureInteractive) : Number.POSITIVE_INFINITY;
        const slice = Math.min(job.remaining, nextInteractive - time);
        slices.push({ processId: job.id, start: time, end: time + slice });
        time += slice;
        job.remaining -= slice;
        admit();
        if (job.remaining === 0) {
          job.finish = time;
          batch.shift();
        }
      }
    }
  }

  const merged: SchedSlice[] = [];
  for (const slice of slices) {
    const last = merged[merged.length - 1];
    if (last && last.processId === slice.processId && last.end === slice.start) last.end = slice.end;
    else merged.push({ ...slice });
  }

  const processes: SchedMetrics[] = live
    .slice()
    .sort(byArrivalId)
    .map((job) => {
      const start = job.start ?? job.arrival;
      const finish = job.finish ?? start;
      const turnaround = finish - job.arrival;
      return {
        id: job.id,
        arrival: job.arrival,
        burst: job.burst,
        priority: job.priority,
        start,
        finish,
        waiting: turnaround - job.burst,
        turnaround,
        response: start - job.arrival,
      };
    });

  const first = Math.min(...live.map((job) => job.arrival));
  const last = Math.max(...processes.map((job) => job.finish));
  const busy = live.reduce((sum, job) => sum + job.burst, 0);
  const span = Math.max(1, last - first);
  const count = processes.length;

  return {
    ok: true,
    algorithm,
    assumptions,
    slices: merged,
    processes,
    avgWaiting: round2(processes.reduce((sum, job) => sum + job.waiting, 0) / count),
    avgTurnaround: round2(processes.reduce((sum, job) => sum + job.turnaround, 0) / count),
    avgResponse: round2(processes.reduce((sum, job) => sum + job.response, 0) / count),
    cpuUtilization: round2(busy / span),
  };
}

/* -------------------------------------------------------------------------- */
/* Virtual memory                                                              */
/* -------------------------------------------------------------------------- */

export interface PageTableEntry {
  vpn: number;
  frame: number | null;
  present: boolean;
  writable: boolean;
}

export interface TranslationResult {
  ok: true;
  virtualAddress: number;
  pageSize: number;
  vpn: number;
  offset: number;
  frame: number;
  physicalAddress: number;
  steps: string[];
}

function isPowerOfTwo(value: number): boolean {
  return isPosInt(value) && (value & (value - 1)) === 0;
}

export function translateAddress(
  virtualAddress: number,
  pageSize: number,
  pageTable: PageTableEntry[],
): TranslationResult | OsError {
  if (!isPowerOfTwo(pageSize) || pageSize < 2) return fail('Page size must be a power of two and at least 2.');
  if (!isNonNegInt(virtualAddress)) return fail('Virtual address must be a non-negative integer.');
  const vpn = Math.floor(virtualAddress / pageSize);
  const offset = virtualAddress % pageSize;
  const entry = pageTable.find((item) => item.vpn === vpn);
  const steps = [
    `Split virtual address ${virtualAddress} with page size ${pageSize}.`,
    `VPN = floor(${virtualAddress} / ${pageSize}) = ${vpn}.`,
    `Offset = ${virtualAddress} mod ${pageSize} = ${offset}.`,
  ];
  if (!entry) return fail(`No page-table entry for VPN ${vpn}.`);
  if (!entry.present || entry.frame === null) {
    return fail(`Page fault: VPN ${vpn} is not present. A teaching fault handler would load the page, then retry.`);
  }
  if (!isNonNegInt(entry.frame)) return fail('Frame number must be a non-negative integer.');
  const physicalAddress = entry.frame * pageSize + offset;
  steps.push(`Page table maps VPN ${vpn} to frame ${entry.frame}.`);
  steps.push(`Physical address = ${entry.frame} * ${pageSize} + ${offset} = ${physicalAddress}.`);
  steps.push('This is a single-level teaching page table, not a real MMU walk.');
  return { ok: true, virtualAddress, pageSize, vpn, offset, frame: entry.frame, physicalAddress, steps };
}

export interface TlbEntry {
  vpn: number;
  frame: number;
  loadedAt: number;
  usedAt: number;
}

export interface TlbState {
  ok: true;
  capacity: number;
  policy: 'fifo' | 'lru';
  clock: number;
  entries: TlbEntry[];
  hits: number;
  misses: number;
}

export function createTlb(capacity: number, policy: 'fifo' | 'lru' = 'lru'): TlbState | OsError {
  if (!isPosInt(capacity) || capacity > 16) return fail('TLB capacity must be an integer from 1 to 16.');
  return { ok: true, capacity, policy, clock: 0, entries: [], hits: 0, misses: 0 };
}

export function lookupTlb(
  state: TlbState,
  vpn: number,
  frame: number,
): { ok: true; state: TlbState; hit: boolean; steps: string[] } | OsError {
  if (!isNonNegInt(vpn) || !isNonNegInt(frame)) return fail('VPN and frame must be non-negative integers.');
  const next: TlbState = {
    ...state,
    clock: state.clock + 1,
    entries: state.entries.map((entry) => ({ ...entry })),
  };
  const existing = next.entries.find((entry) => entry.vpn === vpn);
  if (existing) {
    existing.usedAt = next.clock;
    existing.frame = frame;
    next.hits += 1;
    return { ok: true, state: next, hit: true, steps: [`TLB hit for VPN ${vpn}. Frame ${frame} is reused.`, OS_SIMULATION_LABEL] };
  }
  next.misses += 1;
  const steps = [`TLB miss for VPN ${vpn}. The teaching model walks the page table and installs frame ${frame}.`];
  if (next.entries.length >= next.capacity) {
    const victim =
      next.policy === 'fifo'
        ? [...next.entries].sort((a, b) => a.loadedAt - b.loadedAt)[0]
        : [...next.entries].sort((a, b) => a.usedAt - b.usedAt)[0];
    next.entries = next.entries.filter((entry) => entry.vpn !== victim.vpn);
    steps.push(`TLB is full. ${next.policy.toUpperCase()} evicts VPN ${victim.vpn}.`);
  }
  next.entries.push({ vpn, frame, loadedAt: next.clock, usedAt: next.clock });
  steps.push(OS_SIMULATION_LABEL);
  return { ok: true, state: next, hit: false, steps };
}

export type ReplacePolicy = 'fifo' | 'lru' | 'optimal';

export interface ReplaceStep {
  page: number;
  frames: Array<number | null>;
  fault: boolean;
  evicted: number | null;
}

export interface ReplaceResult {
  ok: true;
  policy: ReplacePolicy;
  faults: number;
  hits: number;
  steps: ReplaceStep[];
}

export function simulatePageReplacement(
  references: number[],
  frameCount: number,
  policy: ReplacePolicy,
): ReplaceResult | OsError {
  if (!Array.isArray(references) || references.length === 0) return fail('Provide a reference string.');
  if (references.length > 64) return fail('Reference strings are limited to 64 pages.');
  if (references.some((page) => !isNonNegInt(page))) return fail('Page numbers must be non-negative integers.');
  if (!isPosInt(frameCount) || frameCount > 8) return fail('Frame count must be an integer from 1 to 8.');

  const frames: Array<number | null> = Array.from({ length: frameCount }, () => null);
  const loadedAt: number[] = Array.from({ length: frameCount }, () => 0);
  const usedAt: number[] = Array.from({ length: frameCount }, () => 0);
  const steps: ReplaceStep[] = [];
  let faults = 0;
  let hits = 0;

  references.forEach((page, index) => {
    const hitIndex = frames.findIndex((frame) => frame === page);
    if (hitIndex >= 0) {
      hits += 1;
      usedAt[hitIndex] = index;
      steps.push({ page, frames: [...frames], fault: false, evicted: null });
      return;
    }
    faults += 1;
    const free = frames.findIndex((frame) => frame === null);
    let slot = free;
    let evicted: number | null = null;
    if (slot < 0) {
      if (policy === 'fifo') {
        slot = loadedAt.indexOf(Math.min(...loadedAt));
      } else if (policy === 'lru') {
        slot = usedAt.indexOf(Math.min(...usedAt));
      } else {
        let farthest = -1;
        slot = 0;
        frames.forEach((frame, frameIndex) => {
          const nextUse = references.slice(index + 1).findIndex((candidate) => candidate === frame);
          const distance = nextUse === -1 ? Number.POSITIVE_INFINITY : nextUse;
          if (distance > farthest) {
            farthest = distance;
            slot = frameIndex;
          }
        });
      }
      evicted = frames[slot];
    }
    frames[slot] = page;
    loadedAt[slot] = index;
    usedAt[slot] = index;
    steps.push({ page, frames: [...frames], fault: true, evicted });
  });

  return { ok: true, policy, faults, hits, steps };
}

export interface CowPage {
  vpn: number;
  frame: number;
  shared: boolean;
  writable: boolean;
}

export function copyOnWriteWrite(
  pages: CowPage[],
  vpn: number,
  nextFrame: number,
): { ok: true; pages: CowPage[]; copied: boolean; steps: string[] } | OsError {
  const page = pages.find((item) => item.vpn === vpn);
  if (!page) return fail('Unknown virtual page.');
  if (!isNonNegInt(nextFrame)) return fail('Next frame must be a non-negative integer.');
  const next = pages.map((item) => ({ ...item }));
  const target = next.find((item) => item.vpn === vpn)!;
  if (!target.shared) {
    target.writable = true;
    return { ok: true, pages: next, copied: false, steps: [`VPN ${vpn} is private. The write uses frame ${target.frame}.`] };
  }
  if (pages.some((item) => item.frame === nextFrame && item.vpn !== vpn)) {
    return fail('The replacement frame is already used in this teaching table.');
  }
  target.frame = nextFrame;
  target.shared = false;
  target.writable = true;
  return {
    ok: true,
    pages: next,
    copied: true,
    steps: [
      `VPN ${vpn} was shared and read-only.`,
      `Copy-on-write allocated frame ${nextFrame} and made the writer private.`,
      'The other process keeps the original frame. This is a teaching model of fork.',
    ],
  };
}

/* -------------------------------------------------------------------------- */
/* Allocation                                                                  */
/* -------------------------------------------------------------------------- */

export interface FreeBlock {
  start: number;
  size: number;
}

export function firstFitAllocate(
  free: FreeBlock[],
  request: number,
): { ok: true; free: FreeBlock[]; allocated: FreeBlock } | OsError {
  if (!isPosInt(request)) return fail('Allocation size must be a positive integer.');
  if (free.some((block) => !isNonNegInt(block.start) || !isPosInt(block.size))) return fail('Free blocks are invalid.');
  const blocks = free.map((block) => ({ ...block })).sort((a, b) => a.start - b.start);
  const index = blocks.findIndex((block) => block.size >= request);
  if (index < 0) return fail('No free block is large enough. External fragmentation may still leave enough total free space.');
  const chosen = blocks[index];
  const allocated = { start: chosen.start, size: request };
  if (chosen.size === request) blocks.splice(index, 1);
  else blocks[index] = { start: chosen.start + request, size: chosen.size - request };
  return { ok: true, free: blocks, allocated };
}

/* -------------------------------------------------------------------------- */
/* Deadlock and synchronization                                                */
/* -------------------------------------------------------------------------- */

export function detectWaitCycle(edges: Array<[string, string]>): { ok: true; cycle: string[] | null; steps: string[] } | OsError {
  if (!Array.isArray(edges)) return fail('Wait-for edges are required.');
  const graph = new Map<string, string[]>();
  for (const edge of edges) {
    if (!Array.isArray(edge) || edge.length !== 2 || !edge[0] || !edge[1]) return fail('Each edge must name a waiter and a holder.');
    const list = graph.get(edge[0]) ?? [];
    list.push(edge[1]);
    graph.set(edge[0], list);
    if (!graph.has(edge[1])) graph.set(edge[1], []);
  }
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const stack: string[] = [];
  const detected: { cycle: string[] | null } = { cycle: null };

  const visit = (node: string): boolean => {
    if (visiting.has(node)) {
      const start = stack.indexOf(node);
      detected.cycle = [...stack.slice(start), node];
      return true;
    }
    if (visited.has(node)) return false;
    visiting.add(node);
    stack.push(node);
    for (const next of graph.get(node) ?? []) {
      if (visit(next)) return true;
    }
    stack.pop();
    visiting.delete(node);
    visited.add(node);
    return false;
  };

  for (const node of graph.keys()) {
    if (visit(node)) break;
  }
  const found = detected.cycle;
  return {
    ok: true,
    cycle: found,
    steps: found
      ? [`Deadlock cycle: ${found.join(' -> ')}.`, 'A cycle in a single-instance wait-for graph is a deadlock.']
      : ['No cycle was found in this wait-for graph.'],
  };
}

export function bankersSafe(
  available: number[],
  maximum: number[][],
  allocation: number[][],
): { ok: true; safe: boolean; sequence: string[]; need: number[][]; steps: string[] } | OsError {
  if (!available.length || maximum.length === 0 || maximum.length !== allocation.length) {
    return fail('Available, maximum, and allocation tables must describe the same processes.');
  }
  const resources = available.length;
  if (available.some((value) => !isNonNegInt(value))) return fail('Available counts must be non-negative integers.');
  const need: number[][] = [];
  for (let i = 0; i < maximum.length; i += 1) {
    if (maximum[i].length !== resources || allocation[i].length !== resources) return fail('Every process row must match the resource count.');
    const row: number[] = [];
    for (let r = 0; r < resources; r += 1) {
      if (!isNonNegInt(maximum[i][r]) || !isNonNegInt(allocation[i][r])) return fail('Claims must be non-negative integers.');
      if (allocation[i][r] > maximum[i][r]) return fail(`P${i} allocation exceeds its maximum claim.`);
      row.push(maximum[i][r] - allocation[i][r]);
    }
    need.push(row);
  }
  const work = [...available];
  const finish = maximum.map(() => false);
  const sequence: string[] = [];
  const steps = ['Need = maximum - allocation.', `Work starts as [${work.join(', ')}].`];
  let progressed = true;
  while (progressed) {
    progressed = false;
    for (let i = 0; i < need.length; i += 1) {
      if (finish[i]) continue;
      if (need[i].every((value, r) => value <= work[r])) {
        for (let r = 0; r < resources; r += 1) work[r] += allocation[i][r];
        finish[i] = true;
        sequence.push(`P${i}`);
        steps.push(`P${i} can finish. Work becomes [${work.join(', ')}].`);
        progressed = true;
      }
    }
  }
  const safe = finish.every(Boolean);
  steps.push(safe ? `Safe sequence: ${sequence.join(', ')}.` : 'No safe sequence exists for the remaining processes.');
  steps.push('Banker\'s algorithm is an avoidance model. Real kernels do not run it for ordinary mutexes.');
  return { ok: true, safe, sequence, need, steps };
}

export interface CounterTrace {
  ok: true;
  result: number;
  expected: number;
  lostUpdate: boolean;
  steps: string[];
}

export function simulateSharedCounter(increments: number, locked: boolean): CounterTrace | OsError {
  if (!isPosInt(increments) || increments > 8) return fail('Use 1 to 8 teaching increments.');
  const steps: string[] = [];
  let counter = 0;
  if (locked) {
    for (let i = 0; i < increments; i += 1) {
      counter += 1;
      steps.push(`Thread holds the mutex, reads ${counter - 1}, writes ${counter}.`);
    }
  } else {
    const pairs = Math.floor(increments / 2);
    const leftover = increments % 2;
    counter = pairs + leftover;
    for (let i = 0; i < pairs; i += 1) {
      steps.push(`Pair ${i + 1}: both threads read the same value and write back one increment.`);
    }
    if (leftover) steps.push('The last unpaired increment is stored.');
  }
  steps.push('This interleaving is chosen for teaching. It is not a real parallel run.');
  return { ok: true, result: counter, expected: increments, lostUpdate: counter !== increments, steps };
}

export function diningPhilosophers(ordered: boolean): { ok: true; deadlocked: boolean; steps: string[] } {
  if (!ordered) {
    return {
      ok: true,
      deadlocked: true,
      steps: [
        'Each philosopher picks up the left fork, then waits for the right fork.',
        'Every philosopher holds one fork and waits for the neighbor.',
        'Mutual exclusion, hold and wait, no preemption, and circular wait are all present.',
      ],
    };
  }
  return {
    ok: true,
    deadlocked: false,
    steps: [
      'Philosophers pick up the lower-numbered fork first.',
      'The cycle is broken because at least one philosopher waits for a fork the neighbor does not hold.',
      'Lock ordering is a prevention strategy, not a proof that every real program is deadlock-free.',
    ],
  };
}

export function readersWriters(
  readers: number,
  writerWaiting: boolean,
  policy: 'readers-share' | 'writer-exclusive',
): { ok: true; activeReaders: number; writerRunning: boolean; steps: string[] } | OsError {
  if (!isNonNegInt(readers) || readers > 8) return fail('Reader count must be an integer from 0 to 8.');
  if (policy === 'readers-share' && !writerWaiting) {
    return {
      ok: true,
      activeReaders: readers,
      writerRunning: false,
      steps: [
        `${readers} reader${readers === 1 ? '' : 's'} may share the resource while no writer holds it.`,
        'A later writer must wait until every reader leaves.',
      ],
    };
  }
  if (policy === 'writer-exclusive') {
    if (readers > 0) {
      return {
        ok: true,
        activeReaders: 0,
        writerRunning: writerWaiting,
        steps: [
          'Writer-exclusive policy does not let readers overlap a waiting writer in this teaching run.',
          writerWaiting ? 'The writer runs alone.' : 'No writer is waiting, and readers stay paused until the policy changes.',
        ],
      };
    }
    return {
      ok: true,
      activeReaders: 0,
      writerRunning: writerWaiting,
      steps: [writerWaiting ? 'The writer runs alone.' : 'The resource is idle.'],
    };
  }
  return {
    ok: true,
    activeReaders: 0,
    writerRunning: writerWaiting,
    steps: [
      'A writer is waiting. Shared readers must finish before the writer enters.',
      'This model shows the reader and writer roles. It is not a kernel lock implementation.',
    ],
  };
}

export function producerConsumer(
  capacity: number,
  operations: Array<'produce' | 'consume'>,
): { ok: true; buffer: number; blocked: string[]; steps: string[] } | OsError {
  if (!isPosInt(capacity) || capacity > 8) return fail('Buffer capacity must be an integer from 1 to 8.');
  let buffer = 0;
  const blocked: string[] = [];
  const steps: string[] = [];
  for (const op of operations) {
    if (op === 'produce') {
      if (buffer >= capacity) {
        blocked.push('producer');
        steps.push('Producer waits because the buffer is full.');
      } else {
        buffer += 1;
        steps.push(`Producer stored an item. Buffer count is ${buffer}.`);
      }
    } else if (op === 'consume') {
      if (buffer <= 0) {
        blocked.push('consumer');
        steps.push('Consumer waits because the buffer is empty.');
      } else {
        buffer -= 1;
        steps.push(`Consumer took an item. Buffer count is ${buffer}.`);
      }
    } else return fail('Operations must be produce or consume.');
  }
  return { ok: true, buffer, blocked, steps };
}

/* -------------------------------------------------------------------------- */
/* Filesystem, permissions, I/O                                                */
/* -------------------------------------------------------------------------- */

export function parsePermissionBits(mode: number): { ok: true; symbolic: string; owner: string; group: string; other: string } | OsError {
  if (!Number.isInteger(mode) || mode < 0 || mode > 0o777) return fail('Mode must be an octal permission value from 000 to 777.');
  const digit = (value: number) => `${value & 4 ? 'r' : '-'}${value & 2 ? 'w' : '-'}${value & 1 ? 'x' : '-'}`;
  const owner = digit((mode >> 6) & 7);
  const group = digit((mode >> 3) & 7);
  const other = digit(mode & 7);
  return { ok: true, symbolic: `${owner}${group}${other}`, owner, group, other };
}

export function checkPermission(
  mode: number,
  role: 'owner' | 'group' | 'other',
  action: 'read' | 'write' | 'execute',
): { ok: true; allowed: boolean; reason: string } | OsError {
  const parsed = parsePermissionBits(mode);
  if (!parsed.ok) return parsed;
  const bits = parsed[role];
  const index = action === 'read' ? 0 : action === 'write' ? 1 : 2;
  const allowed = bits[index] !== '-';
  return {
    ok: true,
    allowed,
    reason: allowed
      ? `${role} has ${action} permission on ${parsed.symbolic}.`
      : `${role} lacks ${action} permission on ${parsed.symbolic}.`,
  };
}

export interface TeachingInode {
  id: number;
  nameLinks: number;
  openCount: number;
  size: number;
  data: string;
}

export interface TeachingFs {
  nextInode: number;
  nextFd: number;
  inodes: TeachingInode[];
  directory: Array<{ name: string; inode: number }>;
  fds: Array<{ fd: number; inode: number; offset: number }>;
  dirty: boolean;
}

export function createTeachingFs(): TeachingFs {
  return { nextInode: 1, nextFd: 3, inodes: [], directory: [], fds: [], dirty: false };
}

export function fsCreate(fs: TeachingFs, name: string): { ok: true; fs: TeachingFs } | OsError {
  if (!/^[a-z0-9._-]{1,24}$/.test(name)) return fail('File names must be short teaching identifiers.');
  if (fs.directory.some((entry) => entry.name === name)) return fail('That directory entry already exists.');
  const next: TeachingFs = {
    ...fs,
    inodes: fs.inodes.map((inode) => ({ ...inode })),
    directory: fs.directory.map((entry) => ({ ...entry })),
    fds: fs.fds.map((fd) => ({ ...fd })),
    dirty: true,
  };
  const id = next.nextInode;
  next.nextInode += 1;
  next.inodes.push({ id, nameLinks: 1, openCount: 0, size: 0, data: '' });
  next.directory.push({ name, inode: id });
  return { ok: true, fs: next };
}

export function fsOpen(fs: TeachingFs, name: string): { ok: true; fs: TeachingFs; fd: number } | OsError {
  const entry = fs.directory.find((item) => item.name === name);
  if (!entry) return fail('No directory entry for that name.');
  const next: TeachingFs = {
    ...fs,
    inodes: fs.inodes.map((inode) => ({ ...inode })),
    directory: fs.directory.map((item) => ({ ...item })),
    fds: fs.fds.map((fd) => ({ ...fd })),
  };
  const inode = next.inodes.find((item) => item.id === entry.inode);
  if (!inode) return fail('Directory entry points at a missing inode.');
  const fd = next.nextFd;
  next.nextFd += 1;
  inode.openCount += 1;
  next.fds.push({ fd, inode: inode.id, offset: 0 });
  return { ok: true, fs: next, fd };
}

export function fsWrite(fs: TeachingFs, fd: number, text: string): { ok: true; fs: TeachingFs } | OsError {
  const handle = fs.fds.find((item) => item.fd === fd);
  if (!handle) return fail('Unknown file descriptor.');
  const next: TeachingFs = {
    ...fs,
    inodes: fs.inodes.map((inode) => ({ ...inode })),
    directory: fs.directory.map((item) => ({ ...item })),
    fds: fs.fds.map((item) => ({ ...item })),
    dirty: true,
  };
  const inode = next.inodes.find((item) => item.id === handle.inode);
  if (!inode) return fail('Open file points at a missing inode.');
  inode.data += text.slice(0, 80);
  inode.size = inode.data.length;
  return { ok: true, fs: next };
}

export function fsUnlink(fs: TeachingFs, name: string): { ok: true; fs: TeachingFs; reclaimed: boolean } | OsError {
  const entry = fs.directory.find((item) => item.name === name);
  if (!entry) return fail('No directory entry for that name.');
  const next: TeachingFs = {
    ...fs,
    inodes: fs.inodes.map((inode) => ({ ...inode })),
    directory: fs.directory.filter((item) => item.name !== name),
    fds: fs.fds.map((item) => ({ ...item })),
    dirty: true,
  };
  const inode = next.inodes.find((item) => item.id === entry.inode);
  if (!inode) return fail('Missing inode.');
  inode.nameLinks -= 1;
  const reclaimed = inode.nameLinks === 0 && inode.openCount === 0;
  if (reclaimed) next.inodes = next.inodes.filter((item) => item.id !== inode.id);
  return { ok: true, fs: next, reclaimed };
}

export function fsClose(fs: TeachingFs, fd: number): { ok: true; fs: TeachingFs; reclaimed: boolean } | OsError {
  const handle = fs.fds.find((item) => item.fd === fd);
  if (!handle) return fail('Unknown file descriptor.');
  const next: TeachingFs = {
    ...fs,
    inodes: fs.inodes.map((inode) => ({ ...inode })),
    directory: fs.directory.map((item) => ({ ...item })),
    fds: fs.fds.filter((item) => item.fd !== fd),
  };
  const inode = next.inodes.find((item) => item.id === handle.inode);
  if (!inode) return fail('Missing inode.');
  inode.openCount -= 1;
  const reclaimed = inode.nameLinks === 0 && inode.openCount === 0;
  if (reclaimed) next.inodes = next.inodes.filter((item) => item.id !== inode.id);
  return { ok: true, fs: next, reclaimed };
}

export function fsFlush(fs: TeachingFs): { ok: true; fs: TeachingFs; steps: string[] } {
  return {
    ok: true,
    fs: { ...fs, dirty: false, inodes: fs.inodes.map((inode) => ({ ...inode })), directory: [...fs.directory], fds: [...fs.fds] },
    steps: fs.dirty
      ? ['Dirty teaching pages were marked clean after a simulated flush.', 'A real fsync has filesystem-specific durability rules.']
      : ['No dirty teaching pages were waiting.'],
  };
}

export type IoModel = 'blocking' | 'nonblocking' | 'poll' | 'event';

export function simulateIo(
  model: IoModel,
  ready: boolean,
): { ok: true; result: string; steps: string[] } | OsError {
  if (!['blocking', 'nonblocking', 'poll', 'event'].includes(model)) return fail('Unknown I/O model.');
  if (model === 'blocking') {
    return {
      ok: true,
      result: ready ? 'read completed' : 'thread waits',
      steps: [ready ? 'Data is ready, so the blocking read returns bytes.' : 'No data is ready, so the teaching thread blocks.'],
    };
  }
  if (model === 'nonblocking') {
    return {
      ok: true,
      result: ready ? 'read completed' : 'EAGAIN',
      steps: [ready ? 'Data is ready, so the non-blocking read returns bytes.' : 'No data is ready, so the call returns EAGAIN instead of waiting.'],
    };
  }
  if (model === 'poll') {
    return {
      ok: true,
      result: ready ? 'fd ready' : 'timeout or not ready',
      steps: ['poll or select asks which descriptors are ready.', ready ? 'The teaching descriptor is readable.' : 'The teaching descriptor is not readable yet.'],
    };
  }
  return {
    ok: true,
    result: ready ? 'event delivered' : 'loop waits for readiness',
    steps: ['An event loop registers interest and sleeps until a readiness event.', 'epoll is a Linux readiness API. This lab does not call the host kernel.'],
  };
}

/* -------------------------------------------------------------------------- */
/* Linux diagnostic exercises                                                  */
/* -------------------------------------------------------------------------- */

export interface DiagnosticExercise {
  id: string;
  title: string;
  command: string;
  output: string;
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
}

export const LINUX_DIAGNOSTIC_EXERCISES: DiagnosticExercise[] = [
  {
    id: 'diag-ps',
    title: 'Find the busy process',
    command: 'ps -eo pid,ppid,stat,pcpu,pmem,comm',
    output: 'PID PPID STAT %CPU %MEM COMMAND\n  1    0 Ss    0.0  0.1 systemd\n 812  1    Sl   91.4  4.2 worker\n 990  812 S     0.1  0.3 helper',
    question: 'Which process should an operator inspect first for high CPU?',
    choices: ['PID 1 systemd', 'PID 812 worker', 'PID 990 helper'],
    correctIndex: 1,
    explanation: 'The sample shows worker at 91.4 percent CPU. The output is a controlled teaching sample, not a live host listing.',
  },
  {
    id: 'diag-free',
    title: 'Read memory pressure',
    command: 'free -m',
    output: '              total        used        free      shared  buff/cache   available\nMem:           7820        7010         120         210         690         340\nSwap:          2047        1800         247',
    question: 'What does this sample suggest?',
    choices: ['Memory is plentiful because buff/cache is 690', 'Available memory is low and swap is heavily used', 'The disk is full'],
    correctIndex: 1,
    explanation: 'Available memory is 340 MiB and swap used is 1800 MiB. buff/cache can be reclaimable, but available and swap still show pressure.',
  },
  {
    id: 'diag-df',
    title: 'Separate disk space from inodes',
    command: 'df -h && df -i',
    output: 'Filesystem Size Used Avail Use% Mounted on\n/dev/sda1   40G  12G   28G  30% /\nFilesystem Inodes IUsed IFree IUse% Mounted on\n/dev/sda1   2.5M  2.5M     0  100% /',
    question: 'Why can file creation fail while df -h still shows free gigabytes?',
    choices: ['The CPU is idle', 'The filesystem has no free inodes', 'Swap is disabled'],
    correctIndex: 1,
    explanation: 'The inode table is 100 percent used. New files need inodes as well as free blocks.',
  },
  {
    id: 'diag-vmstat',
    title: 'Interpret I/O wait',
    command: 'vmstat 1 2',
    output: 'r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa\n2  3 184320  22100  40112 390112    12   40   820  1100 2400 8100  8  6 41 45',
    question: 'Which column is the main clue that tasks are waiting on disk?',
    choices: ['us 8', 'id 41', 'wa 45'],
    correctIndex: 2,
    explanation: 'wa is I/O wait. The sample also shows swap-in and swap-out, which can add disk delay.',
  },
  {
    id: 'diag-lsof',
    title: 'Find a deleted file that is still open',
    command: 'lsof -nP +L1',
    output: 'COMMAND  PID USER  FD  TYPE DEVICE SIZE/OFF NLINK NODE NAME\nnginx   1440 www    5w  REG  259,1  9000000     0 8812 /var/log/app/access.log (deleted)',
    question: 'Why does disk space stay used after the log was deleted?',
    choices: ['The directory entry is gone, but PID 1440 still holds the inode open', 'lsof always reports deleted files', 'The file was moved to swap'],
    correctIndex: 0,
    explanation: 'Unlink removes the name. Space is released after the last open descriptor closes.',
  },
  {
    id: 'diag-perm',
    title: 'Read file permissions',
    command: 'ls -l /srv/app/config.yml',
    output: '-rw-rw-rw- 1 root root 842 Dec 20 09:14 /srv/app/config.yml',
    question: 'What is the main permission risk in this sample?',
    choices: ['Only root can read the file', 'Any user can write the configuration', 'The file has no owner'],
    correctIndex: 1,
    explanation: 'Mode rw-rw-rw- lets other users write the file. A service config should not be world-writable.',
  },
  {
    id: 'diag-ss',
    title: 'Find the listening socket',
    command: 'ss -lntp',
    output: 'State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process\nLISTEN 0      128    0.0.0.0:8080      0.0.0.0:*     users:(("api",pid=2201,fd=6))\nLISTEN 0      128    127.0.0.1:5432    0.0.0.0:*     users:(("postgres",pid=744,fd=5))',
    question: 'Which process is listening on all IPv4 addresses at port 8080?',
    choices: ['postgres on 5432', 'api on 8080', 'No process is listening'],
    correctIndex: 1,
    explanation: 'The sample shows api, PID 2201, listening on 0.0.0.0:8080. PostgreSQL is bound to localhost only.',
  },
  {
    id: 'diag-journal',
    title: 'Read a service log sample',
    command: 'journalctl -u api.service -n 3 --no-pager',
    output: 'Dec 27 11:02:01 host api[2201]: started\nDec 27 11:04:18 host api[2201]: open /etc/api/token: Permission denied\nDec 27 11:04:18 host systemd[1]: api.service: Main process exited, code=exited, status=1/FAILURE',
    question: 'What should the operator inspect first?',
    choices: ['The permission on the token file and the service identity', 'The CSS bundle', 'The swap size only'],
    correctIndex: 0,
    explanation: 'The log says the service could not open its token file and then exited with status 1. Check ownership, mode, and the service user.',
  },
  {
    id: 'diag-strace',
    title: 'Read a system call sample',
    command: 'strace -e openat -p 2201',
    output: 'openat(AT_FDCWD, "/etc/api/token", O_RDONLY) = -1 EACCES (Permission denied)',
    question: 'What does this sample show?',
    choices: ['The file open reached the kernel and failed with EACCES', 'strace compiled the program', 'The process never called open'],
    correctIndex: 0,
    explanation: 'openat is a system call. The kernel returned EACCES. This sample does not trace a live process.',
  },
  {
    id: 'diag-limits',
    title: 'Check an open-file limit',
    command: 'cat /proc/2201/limits',
    output: 'Limit                     Soft Limit           Hard Limit           Units\nMax open files            1024                 4096                 files\nMax processes             512                  512                  processes',
    question: 'A service reports "too many open files". What does this sample allow the process to hold now?',
    choices: ['At most 1024 open files under the soft limit', 'Unlimited files', 'At most 512 files'],
    correctIndex: 0,
    explanation: 'The soft limit is 1024 open files. The hard limit is the ceiling the process can raise toward, if it is allowed to.',
  },
];

export function gradeDiagnostic(id: string, choiceIndex: number): { ok: true; correct: boolean; explanation: string } | OsError {
  const exercise = LINUX_DIAGNOSTIC_EXERCISES.find((item) => item.id === id);
  if (!exercise) return fail('Unknown diagnostic exercise.');
  if (!Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= exercise.choices.length) {
    return fail('Choose one of the listed answers.');
  }
  return { ok: true, correct: choiceIndex === exercise.correctIndex, explanation: exercise.explanation };
}
