import { describe, expect, it } from 'vitest';
import {
  bankersSafe,
  checkPermission,
  copyOnWriteWrite,
  createProcessTable,
  createSimProcess,
  createSimThread,
  createTeachingFs,
  createTlb,
  detectWaitCycle,
  diningPhilosophers,
  dispatchProcess,
  exitProcess,
  firstFitAllocate,
  fsClose,
  fsCreate,
  fsOpen,
  fsUnlink,
  fsWrite,
  gradeDiagnostic,
  lookupTlb,
  parsePermissionBits,
  producerConsumer,
  readersWriters,
  scheduleWorkload,
  simulateIo,
  simulatePageReplacement,
  simulateSharedCounter,
  translateAddress,
  waitForChild,
  writeSharedMemory,
} from '../operating-systems';
import {
  emptyOperatingSystemsProgress,
  loadOperatingSystemsProgress,
  masteryFromOperatingSystems,
  saveOperatingSystemsProgress,
} from '../operating-systems/progress';

const JOBS = [
  { id: 'P1', arrival: 0, burst: 4, priority: 2, queue: 'batch' as const },
  { id: 'P2', arrival: 1, burst: 3, priority: 1, queue: 'interactive' as const },
  { id: 'P3', arrival: 2, burst: 1, priority: 3, queue: 'batch' as const },
];

describe('Step 45 operating system engines', () => {
  it('creates processes and threads, then reaps a zombie after wait', () => {
    let table = createProcessTable();
    const parent = createSimProcess(table);
    expect(parent.ok).toBe(true);
    if (!parent.ok) return;
    table = parent.table;
    const child = createSimProcess(table, parent.pid);
    expect(child.ok).toBe(true);
    if (!child.ok) return;
    table = child.table;
    const thread = createSimThread(table, parent.pid);
    expect(thread.ok).toBe(true);
    if (!thread.ok) return;
    table = thread.table;
    const running = dispatchProcess(table, parent.pid);
    expect(running.ok).toBe(true);
    if (!running.ok) return;
    table = running.table;
    const written = writeSharedMemory(table, parent.pid, 'counter', '2');
    expect(written.ok).toBe(true);
    if (!written.ok) return;
    table = written.table;
    const exited = exitProcess(table, child.pid, 0);
    expect(exited.ok).toBe(true);
    if (!exited.ok) return;
    table = exited.table;
    expect(table.processes.find((proc) => proc.pid === child.pid)?.state).toBe('zombie');
    const waited = waitForChild(table, parent.pid, child.pid);
    expect(waited.ok).toBe(true);
    if (!waited.ok) return;
    expect(waited.table.processes.find((proc) => proc.pid === child.pid)?.state).toBe('terminated');
    expect(createSimProcess(table, 'missing').ok).toBe(false);
  });

  it('calculates FCFS, SJF, SRTF, Round Robin, and priority metrics', () => {
    const fcfs = scheduleWorkload(JOBS, 'fcfs');
    const sjf = scheduleWorkload(JOBS, 'sjf');
    const srtf = scheduleWorkload(JOBS, 'srtf');
    const rr = scheduleWorkload(JOBS, 'rr', 2);
    const priority = scheduleWorkload(JOBS, 'priority');
    expect(fcfs.ok && sjf.ok && srtf.ok && rr.ok && priority.ok).toBe(true);
    if (!fcfs.ok || !sjf.ok || !srtf.ok || !rr.ok || !priority.ok) return;
    expect(fcfs.processes.map((proc) => proc.waiting)).toEqual([0, 3, 5]);
    expect(fcfs.avgWaiting).toBe(2.67);
    expect(fcfs.avgTurnaround).toBe(5.33);
    expect(fcfs.avgResponse).toBe(2.67);
    expect(sjf.processes.find((proc) => proc.id === 'P3')?.start).toBe(4);
    expect(sjf.avgWaiting).toBe(2);
    expect(srtf.processes.find((proc) => proc.id === 'P3')?.start).toBe(2);
    expect(srtf.avgWaiting).toBe(1.67);
    expect(rr.processes.find((proc) => proc.id === 'P2')?.response).toBe(1);
    expect(rr.processes.map((proc) => proc.waiting)).toEqual([3, 4, 2]);
    expect(rr.avgWaiting).toBe(3);
    expect(rr.slices.map((slice) => `${slice.processId}:${slice.start}-${slice.end}`)).toEqual([
      'P1:0-2',
      'P2:2-4',
      'P3:4-5',
      'P1:5-7',
      'P2:7-8',
    ]);
    expect(priority.processes.find((proc) => proc.id === 'P2')?.start).toBe(4);
    expect(scheduleWorkload([], 'fcfs').ok).toBe(false);
    expect(scheduleWorkload([{ id: 'P1', arrival: 0, burst: 0 }], 'fcfs').ok).toBe(false);
    expect(scheduleWorkload(JOBS, 'rr', 0).ok).toBe(false);
  });

  it('runs the multilevel queue without inventing idle work', () => {
    const mlq = scheduleWorkload(JOBS, 'mlq');
    expect(mlq.ok).toBe(true);
    if (!mlq.ok) return;
    expect(mlq.slices[0]?.processId).toBe('P1');
    expect(mlq.processes.every((proc) => proc.finish >= proc.arrival + proc.burst)).toBe(true);
    expect(mlq.avgWaiting).toBeGreaterThanOrEqual(0);
  });

  it('translates addresses, tracks TLB hits, and counts replacement faults', () => {
    const translated = translateAddress(14975, 4096, [{ vpn: 3, frame: 7, present: true, writable: true }]);
    expect(translated.ok).toBe(true);
    if (!translated.ok) return;
    expect(translated.vpn).toBe(3);
    expect(translated.offset).toBe(2687);
    expect(translated.physicalAddress).toBe(31359);
    expect(translateAddress(14975, 4096, [{ vpn: 3, frame: null, present: false, writable: true }]).ok).toBe(false);
    expect(translateAddress(-1, 4096, []).ok).toBe(false);
    expect(translateAddress(10, 3, []).ok).toBe(false);

    const created = createTlb(1, 'lru');
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    const miss = lookupTlb(created, 3, 7);
    expect(miss.ok && miss.hit).toBe(false);
    if (!miss.ok) return;
    const hit = lookupTlb(miss.state, 3, 7);
    expect(hit.ok && hit.hit).toBe(true);

    const refs = [1, 2, 3, 4, 1, 2, 5];
    const fifo = simulatePageReplacement(refs, 3, 'fifo');
    const lru = simulatePageReplacement(refs, 3, 'lru');
    const optimal = simulatePageReplacement(refs, 3, 'optimal');
    expect(fifo.ok && lru.ok && optimal.ok).toBe(true);
    if (!fifo.ok || !lru.ok || !optimal.ok) return;
    expect(fifo.faults).toBe(7);
    expect(lru.faults).toBe(7);
    expect(optimal.faults).toBe(5);
    expect(simulatePageReplacement([], 3, 'fifo').ok).toBe(false);
  });

  it('copies on write, allocates first fit, and rejects bad requests', () => {
    const cow = copyOnWriteWrite([{ vpn: 1, frame: 4, shared: true, writable: false }], 1, 9);
    expect(cow.ok && cow.copied).toBe(true);
    if (!cow.ok) return;
    expect(cow.pages[0]?.frame).toBe(9);
    const alloc = firstFitAllocate([{ start: 0, size: 4 }, { start: 8, size: 10 }], 6);
    expect(alloc.ok).toBe(true);
    if (!alloc.ok) return;
    expect(alloc.allocated).toEqual({ start: 8, size: 6 });
    expect(firstFitAllocate([{ start: 0, size: 4 }], 6).ok).toBe(false);
  });

  it('detects deadlocks, checks Banker safety, and shows lost updates', () => {
    const cycle = detectWaitCycle([['T1', 'T2'], ['T2', 'T1']]);
    expect(cycle.ok && cycle.cycle).toBeTruthy();
    const clear = detectWaitCycle([['T1', 'T2']]);
    expect(clear.ok && clear.cycle).toBe(null);
    const safe = bankersSafe(
      [3, 3, 2],
      [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]],
      [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]],
    );
    expect(safe.ok && safe.safe).toBe(true);
    if (!safe.ok) return;
    expect(safe.sequence[0]).toBe('P1');
    expect(diningPhilosophers(false).deadlocked).toBe(true);
    expect(diningPhilosophers(true).deadlocked).toBe(false);
    const unlocked = simulateSharedCounter(4, false);
    const locked = simulateSharedCounter(4, true);
    expect(unlocked.ok && unlocked.result).toBe(2);
    expect(locked.ok && locked.result).toBe(4);
    const buffer = producerConsumer(1, ['produce', 'produce']);
    expect(buffer.ok && buffer.blocked).toContain('producer');
    const shared = readersWriters(2, false, 'readers-share');
    const blockedWriter = readersWriters(2, true, 'readers-share');
    expect(shared.ok && shared.activeReaders).toBe(2);
    expect(blockedWriter.ok && blockedWriter.activeReaders).toBe(0);
    expect(readersWriters(9, false, 'readers-share').ok).toBe(false);
  });

  it('checks permissions, file unlink lifetime, and I/O models', () => {
    const parsed = parsePermissionBits(0o644);
    expect(parsed.ok && parsed.symbolic).toBe('rw-r--r--');
    const ownerWrite = checkPermission(0o644, 'owner', 'write');
    const otherWrite = checkPermission(0o644, 'other', 'write');
    expect(ownerWrite.ok && ownerWrite.allowed).toBe(true);
    expect(otherWrite.ok && otherWrite.allowed).toBe(false);
    expect(parsePermissionBits(0o1000).ok).toBe(false);

    let fs = createTeachingFs();
    const created = fsCreate(fs, 'notes');
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    fs = created.fs;
    const opened = fsOpen(fs, 'notes');
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;
    const written = fsWrite(opened.fs, opened.fd, 'hello');
    expect(written.ok).toBe(true);
    if (!written.ok) return;
    const unlinked = fsUnlink(written.fs, 'notes');
    expect(unlinked.ok && unlinked.reclaimed).toBe(false);
    if (!unlinked.ok) return;
    const closed = fsClose(unlinked.fs, opened.fd);
    expect(closed.ok && closed.reclaimed).toBe(true);

    const blocked = simulateIo('nonblocking', false);
    expect(blocked.ok && blocked.result).toBe('EAGAIN');
    expect(simulateIo('blocking', false).ok).toBe(true);
  });

  it('grades diagnostic samples and persists local progress', () => {
    const graded = gradeDiagnostic('diag-ps', 1);
    expect(graded.ok && graded.correct).toBe(true);
    expect(gradeDiagnostic('diag-ps', 9).ok).toBe(false);
    const traced = gradeDiagnostic('diag-strace', 0);
    const limited = gradeDiagnostic('diag-limits', 0);
    expect(traced.ok && traced.correct).toBe(true);
    expect(limited.ok && limited.correct).toBe(true);
    localStorage.clear();
    const empty = emptyOperatingSystemsProgress();
    expect(masteryFromOperatingSystems(empty).score).toBe(0);
    saveOperatingSystemsProgress({
      ...empty,
      completedLabIds: ['process', 'schedule', 'memory', 'files'],
      scheduleAttempts: 2,
      scheduleCorrect: 2,
      translationAttempts: 2,
      translationCorrect: 2,
      deadlockSolved: true,
      diagnosticCompleted: true,
    });
    const loaded = loadOperatingSystemsProgress();
    expect(loaded.deadlockSolved).toBe(true);
    expect(masteryFromOperatingSystems(loaded).label).toBe('applied');
  });
});
