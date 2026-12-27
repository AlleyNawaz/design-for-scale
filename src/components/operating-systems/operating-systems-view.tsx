import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import {
  LINUX_DIAGNOSTIC_EXERCISES,
  OS_COURSE_MODULES,
  OS_INTERVIEW_PROMPTS,
  OS_JOURNEY,
  OS_LESSON_LINKS,
  OS_PATHS,
  OS_REFERENCES,
  OS_REFERENCES_VERIFIED_ON,
  OS_SIMULATION_LABEL,
  bankersSafe,
  blockProcess,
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
  fsFlush,
  fsOpen,
  fsUnlink,
  fsWrite,
  gradeDiagnostic,
  loadOperatingSystemsProgress,
  lookupTlb,
  masteryFromOperatingSystems,
  parsePermissionBits,
  producerConsumer,
  readersWriters,
  saveOperatingSystemsProgress,
  scheduleWorkload,
  sendSimSignal,
  simulateIo,
  simulatePageReplacement,
  simulateSharedCounter,
  translateAddress,
  waitForChild,
  wakeProcess,
  writeSharedMemory,
  type IoModel,
  type OperatingSystemsProgress,
  type ProcessTable,
  type ReplacePolicy,
  type SchedAlgorithm,
  type TeachingFs,
  type TlbState,
} from '@/domain/operating-systems';

const SECTIONS = [
  'Learn',
  'Process',
  'Schedule',
  'Memory',
  'Concurrency',
  'Files',
  'Diagnose',
  'Paths',
  'Interview',
  'Sources',
] as const;

type Section = (typeof SECTIONS)[number];

const selectClass =
  'h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm';

const DEFAULT_JOBS = [
  { id: 'P1', arrival: 0, burst: 4, priority: 2, queue: 'batch' as const },
  { id: 'P2', arrival: 1, burst: 3, priority: 1, queue: 'interactive' as const },
  { id: 'P3', arrival: 2, burst: 1, priority: 3, queue: 'batch' as const },
];

function markLab(progress: OperatingSystemsProgress, id: string): OperatingSystemsProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function OperatingSystemsView({
  onOpenLesson,
  onOpenLab,
  onOpenCase,
  onOpenStudio,
  onOpenSre,
  onOpenPlayground,
  onOpenCloud,
  onOpenSecurity,
  onOpenNetwork,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: 'cpu-architecture' | 'os-scheduling' | 'linux-perms-systemd' | 'docker-layers-cgroups') => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenSre: () => void;
  onOpenPlayground: () => void;
  onOpenCloud: () => void;
  onOpenSecurity: () => void;
  onOpenNetwork: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [progress, setProgress] = useState<OperatingSystemsProgress>(() => loadOperatingSystemsProgress());
  const mastery = masteryFromOperatingSystems(progress);

  const persist = (next: OperatingSystemsProgress) => {
    setProgress(next);
    saveOperatingSystemsProgress(next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Operating systems engineering</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Learn processes, scheduling, memory, concurrency, files, and Linux diagnosis.
              Labs are educational simulations. They do not inspect or control the host operating system.
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Operating systems sections">
          {SECTIONS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={section === item}
              onClick={() => setSection(item)}
              className={`pressable rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium ${
                section === item
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-4 text-sm">
          {section === 'Learn' ? (
            <LearnSection
              onOpenLesson={onOpenLesson}
              onOpenLab={onOpenLab}
              onOpenCase={onOpenCase}
              onOpenStudio={onOpenStudio}
              onOpenSre={onOpenSre}
              onOpenPlayground={onOpenPlayground}
              onOpenCloud={onOpenCloud}
              onOpenSecurity={onOpenSecurity}
              onOpenNetwork={onOpenNetwork}
              onOpenNotes={onOpenNotes}
              onOpenCurriculum={onOpenCurriculum}
              onOpenInterviews={onOpenInterviews}
            />
          ) : null}
          {section === 'Process' ? <ProcessSection onComplete={() => persist(markLab(progress, 'process'))} /> : null}
          {section === 'Schedule' ? (
            <ScheduleSection
              onScore={(correct) =>
                persist({
                  ...markLab(progress, 'schedule'),
                  scheduleAttempts: progress.scheduleAttempts + 1,
                  scheduleCorrect: progress.scheduleCorrect + (correct ? 1 : 0),
                })
              }
            />
          ) : null}
          {section === 'Memory' ? (
            <MemorySection
              onScore={(correct) =>
                persist({
                  ...markLab(progress, 'memory'),
                  translationAttempts: progress.translationAttempts + 1,
                  translationCorrect: progress.translationCorrect + (correct ? 1 : 0),
                })
              }
            />
          ) : null}
          {section === 'Concurrency' ? (
            <ConcurrencySection
              onSolved={() => persist({ ...markLab(progress, 'concurrency'), deadlockSolved: true })}
            />
          ) : null}
          {section === 'Files' ? <FilesSection onComplete={() => persist(markLab(progress, 'files'))} /> : null}
          {section === 'Diagnose' ? (
            <DiagnoseSection
              onComplete={() => persist({ ...markLab(progress, 'diagnose'), diagnosticCompleted: true })}
            />
          ) : null}
          {section === 'Paths' ? <PathsSection /> : null}
          {section === 'Interview' ? <InterviewSection onOpenInterviews={onOpenInterviews} /> : null}
          {section === 'Sources' ? <SourcesSection /> : null}
        </div>
      </div>
    </div>
  );
}

function LearnSection({
  onOpenLesson,
  onOpenLab,
  onOpenCase,
  onOpenStudio,
  onOpenSre,
  onOpenPlayground,
  onOpenCloud,
  onOpenSecurity,
  onOpenNetwork,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: 'cpu-architecture' | 'os-scheduling' | 'linux-perms-systemd' | 'docker-layers-cgroups') => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenSre: () => void;
  onOpenPlayground: () => void;
  onOpenCloud: () => void;
  onOpenSecurity: () => void;
  onOpenNetwork: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [openId, setOpenId] = useState(OS_COURSE_MODULES[0].id);
  const module = OS_COURSE_MODULES.find((item) => item.id === openId) ?? OS_COURSE_MODULES[0];

  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Learning journey</h2>
        <ol className="mt-2 list-decimal pl-5 text-[var(--text-secondary)]">
          {OS_JOURNEY.map((item) => <li key={item}>{item}</li>)}
        </ol>
        <p className="mt-3 text-xs text-[var(--text-muted)]">
          Completing a lab is local evidence. It does not prove professional operating-system engineering ability.
        </p>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Published lessons</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {OS_LESSON_LINKS.map((lesson) => (
            <Button key={lesson.id} size="sm" variant="secondary" onClick={() => onOpenLesson(lesson.id)}>
              {lesson.id} {lesson.title}
            </Button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => onOpenLab('cpu-architecture')}>Open CPU lab</Button>
          <Button size="sm" variant="secondary" onClick={() => onOpenLab('os-scheduling')}>Open scheduling lab</Button>
          <Button size="sm" variant="secondary" onClick={() => onOpenLab('linux-perms-systemd')}>Open permissions lab</Button>
          <Button size="sm" variant="secondary" onClick={() => onOpenLab('docker-layers-cgroups')}>Open cgroup lab</Button>
        </div>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Course modules</h2>
        <p className="mt-1 text-[var(--text-secondary)]">
          These modules deepen the published lessons. They do not replace CRS-01, CRS-02, CRS-08, or CRS-09.
        </p>
        <label className="mt-3 block text-xs text-[var(--text-muted)]" htmlFor="os-module">Module</label>
        <select id="os-module" className={selectClass} value={openId} onChange={(event) => setOpenId(event.target.value)}>
          {OS_COURSE_MODULES.map((item) => (
            <option key={item.id} value={item.id}>{item.title}</option>
          ))}
        </select>
        <article className="mt-3">
          <h3 className="font-semibold">{module.title}</h3>
          <p className="mt-2"><strong>Objectives.</strong> {module.objectives.join(' ')}</p>
          <p className="mt-2"><strong>Prerequisites.</strong> {module.prerequisites.join(', ')}</p>
          <p className="mt-2"><strong>Simple explanation.</strong> {module.simple}</p>
          <p className="mt-2"><strong>Technical explanation.</strong> {module.technical}</p>
          <ol className="mt-2 list-decimal pl-5" aria-label={`${module.title} diagram steps`}>
            {module.diagram.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <p className="mt-2"><strong>Example.</strong> {module.example}</p>
          <ol className="mt-2 list-decimal pl-5">
            {module.steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <p className="mt-2"><strong>Common mistakes.</strong> {module.mistakes.join(' ')}</p>
          <p className="mt-2"><strong>Engineering context.</strong> {module.context}</p>
          <p className="mt-2"><strong>Troubleshooting.</strong> {module.troubleshoot}</p>
          <p className="mt-2"><strong>Exercise.</strong> {module.exercise}</p>
          <p className="mt-2"><strong>Assessment.</strong> {module.assessment}</p>
          <p className="mt-2"><strong>Interview.</strong> {module.interview}</p>
          <p className="mt-2"><strong>Further reading.</strong> {module.reading}</p>
        </article>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Connected learning</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-dirty-cow-2016')}>Open Dirty COW case</Button>
          <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-scheduler-convoy-hypothetical')}>Open hypothetical scheduler case</Button>
          <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Project Studio</Button>
          <Button size="sm" variant="secondary" onClick={onOpenSre}>Open SRE operations</Button>
          <Button size="sm" variant="secondary" onClick={onOpenCloud}>Open cloud native</Button>
          <Button size="sm" variant="secondary" onClick={onOpenSecurity}>Open security engineering</Button>
          <Button size="sm" variant="secondary" onClick={onOpenNetwork}>Open networking engineering</Button>
          <Button size="sm" variant="secondary" onClick={onOpenPlayground}>Open workbench</Button>
          <Button size="sm" variant="secondary" onClick={onOpenNotes}>Open notes</Button>
          <Button size="sm" variant="secondary" onClick={onOpenCurriculum}>Open curriculum</Button>
          <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Open interviews</Button>
        </div>
      </section>
    </>
  );
}

function ProcessSection({ onComplete }: { onComplete: () => void }) {
  const [table, setTable] = useState<ProcessTable>(() => createProcessTable());
  const [message, setMessage] = useState(OS_SIMULATION_LABEL);

  const apply = (result: { ok: true; table: ProcessTable } | { ok: false; error: string }) => {
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    setTable(result.table);
    setMessage(result.table.log[result.table.log.length - 1] ?? OS_SIMULATION_LABEL);
    onComplete();
  };

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Process and thread simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{OS_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => apply(createSimProcess(table))}>Create process</Button>
        <Button size="sm" variant="secondary" onClick={() => table.processes[0] && apply(createSimProcess(table, table.processes[0].pid))}>Fork child of first</Button>
        <Button size="sm" variant="secondary" onClick={() => table.processes[0] && apply(createSimThread(table, table.processes[0].pid))}>Add thread</Button>
        <Button size="sm" variant="secondary" onClick={() => table.processes[0] && apply(dispatchProcess(table, table.processes[0].pid))}>Dispatch first</Button>
        <Button size="sm" variant="secondary" onClick={() => table.processes[0] && apply(blockProcess(table, table.processes[0].pid))}>Block first</Button>
        <Button size="sm" variant="secondary" onClick={() => table.processes[0] && apply(wakeProcess(table, table.processes[0].pid))}>Wake first</Button>
        <Button size="sm" variant="secondary" onClick={() => table.processes[0] && apply(sendSimSignal(table, table.processes[0].pid, 'SIGSTOP'))}>SIGSTOP first</Button>
        <Button size="sm" variant="secondary" onClick={() => table.processes[0] && apply(sendSimSignal(table, table.processes[0].pid, 'SIGCONT'))}>SIGCONT first</Button>
        <Button size="sm" variant="secondary" onClick={() => table.processes[0] && apply(writeSharedMemory(table, table.processes[0].pid, 'counter', '1'))}>Write shared heap</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          const child = table.processes.find((proc) => proc.parentPid);
          if (child) apply(exitProcess(table, child.pid, 0));
        }}>Exit child</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          const child = table.processes.find((proc) => proc.state === 'zombie');
          if (child?.parentPid) apply(waitForChild(table, child.parentPid, child.pid));
        }}>Parent wait</Button>
      </div>
      <p className="mt-3" role="status">{message}</p>
      <ul className="mt-3 flex flex-col gap-2">
        {table.processes.length === 0 ? <li>No simulated processes yet.</li> : null}
        {table.processes.map((proc) => (
          <li key={proc.pid} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-2">
            {proc.pid} parent {proc.parentPid ?? 'none'} state {proc.state}. Threads: {proc.threads.map((thread) => `${thread.tid} ${thread.state} stack ${thread.stackLabel}`).join(', ')}. Heap keys: {Object.keys(proc.memory).join(', ')}. Threads share this heap. Other processes do not.
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[var(--text-secondary)]">
        Process tree: {table.processes.map((proc) => `${proc.pid} children ${proc.children.join(', ') || 'none'}`).join('; ') || 'empty'}.
      </p>
    </section>
  );
}

function ScheduleSection({ onScore }: { onScore: (correct: boolean) => void }) {
  const [algorithm, setAlgorithm] = useState<SchedAlgorithm>('fcfs');
  const [quantum, setQuantum] = useState(2);
  const [guess, setGuess] = useState('');
  const [jobs, setJobs] = useState(DEFAULT_JOBS);
  const [draftId, setDraftId] = useState('P4');
  const [draftArrival, setDraftArrival] = useState('3');
  const [draftBurst, setDraftBurst] = useState('2');
  const [draftPriority, setDraftPriority] = useState('4');
  const [draftQueue, setDraftQueue] = useState<'interactive' | 'batch'>('batch');
  const [jobError, setJobError] = useState('');
  const result = useMemo(() => scheduleWorkload(jobs, algorithm, quantum), [jobs, algorithm, quantum]);
  const comparison = (['fcfs', 'sjf', 'srtf', 'rr', 'priority', 'mlq'] as SchedAlgorithm[]).map((item) => {
    const outcome = scheduleWorkload(jobs, item, quantum);
    return outcome.ok ? `${item} average waiting ${outcome.avgWaiting}` : `${item} invalid`;
  });

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">CPU scheduling laboratory</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{OS_SIMULATION_LABEL} Default workload: P1 arrival 0 burst 4, P2 arrival 1 burst 3, P3 arrival 2 burst 1. Lower priority number means higher priority.</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-5">
        <Field label="Process id" htmlFor="os-job-id">
          <Input id="os-job-id" value={draftId} onChange={(event) => setDraftId(event.target.value)} />
        </Field>
        <Field label="Arrival" htmlFor="os-job-arrival">
          <Input id="os-job-arrival" value={draftArrival} onChange={(event) => setDraftArrival(event.target.value)} />
        </Field>
        <Field label="Burst" htmlFor="os-job-burst">
          <Input id="os-job-burst" value={draftBurst} onChange={(event) => setDraftBurst(event.target.value)} />
        </Field>
        <Field label="Priority" htmlFor="os-job-priority">
          <Input id="os-job-priority" value={draftPriority} onChange={(event) => setDraftPriority(event.target.value)} />
        </Field>
        <Field label="Queue" htmlFor="os-job-queue">
          <select id="os-job-queue" className={selectClass} value={draftQueue} onChange={(event) => setDraftQueue(event.target.value as 'interactive' | 'batch')}>
            <option value="interactive">Interactive</option>
            <option value="batch">Batch</option>
          </select>
        </Field>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => {
          const next = {
            id: draftId.trim(),
            arrival: Number(draftArrival),
            burst: Number(draftBurst),
            priority: Number(draftPriority),
            queue: draftQueue,
          };
          const checked = scheduleWorkload([...jobs, next], algorithm, quantum);
          if (!checked.ok) {
            setJobError(checked.error);
            return;
          }
          setJobs((current) => [...current, next]);
          setJobError('');
        }}>Add process</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          setJobs(DEFAULT_JOBS);
          setJobError('');
        }}>Reset workload</Button>
      </div>
      {jobError ? <p className="mt-2" role="alert">{jobError}</p> : null}
      <ul className="mt-2 list-disc pl-5">
        {jobs.map((job) => (
          <li key={job.id}>{job.id} arrival {job.arrival} burst {job.burst} priority {job.priority} queue {job.queue}</li>
        ))}
      </ul>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label="Algorithm" htmlFor="os-algo">
          <select id="os-algo" className={selectClass} value={algorithm} onChange={(event) => setAlgorithm(event.target.value as SchedAlgorithm)}>
            <option value="fcfs">FCFS</option>
            <option value="sjf">SJF</option>
            <option value="srtf">SRTF</option>
            <option value="rr">Round Robin</option>
            <option value="priority">Priority</option>
            <option value="mlq">Multilevel queue</option>
          </select>
        </Field>
        <Field label="Round Robin quantum" htmlFor="os-quantum">
          <Input id="os-quantum" type="number" value={quantum} onChange={(event) => setQuantum(Number(event.target.value))} />
        </Field>
      </div>
      {result.ok ? (
        <>
          <p className="mt-3">Gantt: {result.slices.map((slice) => `${slice.processId} ${slice.start}-${slice.end}`).join(', ')}</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr>
                  <th className="py-1">Process</th>
                  <th>Start</th>
                  <th>Finish</th>
                  <th>Waiting</th>
                  <th>Turnaround</th>
                  <th>Response</th>
                </tr>
              </thead>
              <tbody>
                {result.processes.map((proc) => (
                  <tr key={proc.id}>
                    <td className="py-1">{proc.id}</td>
                    <td>{proc.start}</td>
                    <td>{proc.finish}</td>
                    <td>{proc.waiting}</td>
                    <td>{proc.turnaround}</td>
                    <td>{proc.response}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2">Average waiting {result.avgWaiting}. Average turnaround {result.avgTurnaround}. Average response {result.avgResponse}. CPU utilization {result.cpuUtilization}.</p>
          <p className="mt-2 text-[var(--text-secondary)]">Algorithm comparison: {comparison.join('. ')}.</p>
          <ul className="mt-2 list-disc pl-5 text-[var(--text-secondary)]">
            {result.assumptions.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <Field label="Enter the average waiting time" htmlFor="os-wait-guess">
            <Input id="os-wait-guess" value={guess} onChange={(event) => setGuess(event.target.value)} />
          </Field>
          <Button className="mt-2" size="sm" onClick={() => onScore(Number(guess) === result.avgWaiting)}>Check waiting time</Button>
        </>
      ) : (
        <p className="mt-3" role="alert">{result.error}</p>
      )}
    </section>
  );
}

function MemorySection({ onScore }: { onScore: (correct: boolean) => void }) {
  const [address, setAddress] = useState('14975');
  const [pageSize, setPageSize] = useState(4096);
  const [guess, setGuess] = useState('');
  const [policy, setPolicy] = useState<ReplacePolicy>('fifo');
  const [tlb, setTlb] = useState<TlbState | null>(() => {
    const created = createTlb(2, 'lru');
    return created.ok ? created : null;
  });
  const [tlbNote, setTlbNote] = useState('TLB starts empty.');
  const virtualAddress = Number(address);
  const vpn = Number.isInteger(virtualAddress) && virtualAddress >= 0 ? Math.floor(virtualAddress / pageSize) : -1;
  const translation = translateAddress(virtualAddress, pageSize, vpn >= 0 ? [{ vpn, frame: 7, present: true, writable: true }] : []);
  const replacement = simulatePageReplacement([1, 2, 3, 4, 1, 2, 5], 3, policy);
  const cow = copyOnWriteWrite([{ vpn: 1, frame: 4, shared: true, writable: false }], 1, 9);
  const alloc = firstFitAllocate([{ start: 0, size: 4 }, { start: 8, size: 10 }], 6);

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Virtual memory simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{OS_SIMULATION_LABEL} Default example uses page size 4096. The teaching table maps the current VPN to frame 7. Address 14975 still yields VPN 3, offset 2687, and physical address 31359.</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label="Virtual address" htmlFor="os-va">
          <Input id="os-va" value={address} onChange={(event) => setAddress(event.target.value)} />
        </Field>
        <Field label="Page size" htmlFor="os-page-size">
          <select id="os-page-size" className={selectClass} value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))}>
            <option value={1024}>1024</option>
            <option value={2048}>2048</option>
            <option value={4096}>4096</option>
          </select>
        </Field>
      </div>
      {translation.ok ? (
        <ol className="mt-2 list-decimal pl-5">
          {translation.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      ) : (
        <p className="mt-2" role="alert">{translation.error}</p>
      )}
      <Field label="Enter the physical address" htmlFor="os-pa-guess">
        <Input id="os-pa-guess" value={guess} onChange={(event) => setGuess(event.target.value)} />
      </Field>
      <Button className="mt-2" size="sm" onClick={() => onScore(translation.ok && Number(guess) === translation.physicalAddress)}>Check translation</Button>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => {
          if (!tlb) return;
          const next = lookupTlb(tlb, 3, 7);
          if (next.ok) {
            setTlb(next.state);
            setTlbNote(next.hit ? 'TLB hit for VPN 3.' : 'TLB miss for VPN 3.');
          }
        }}>Lookup VPN 3</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          if (!tlb) return;
          const next = lookupTlb(tlb, 4, 8);
          if (next.ok) {
            setTlb(next.state);
            setTlbNote(next.steps.join(' '));
          }
        }}>Lookup VPN 4</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          if (!tlb) return;
          const next = lookupTlb(tlb, 5, 2);
          if (next.ok) {
            setTlb(next.state);
            setTlbNote(next.steps.join(' '));
          }
        }}>Lookup VPN 5</Button>
      </div>
      <p className="mt-2">{tlbNote} Hits {tlb?.hits ?? 0}. Misses {tlb?.misses ?? 0}.</p>
      <label className="mt-4 block text-xs text-[var(--text-muted)]" htmlFor="os-replace">Replacement policy</label>
      <select id="os-replace" className={selectClass} value={policy} onChange={(event) => setPolicy(event.target.value as ReplacePolicy)}>
        <option value="fifo">FIFO</option>
        <option value="lru">LRU</option>
        <option value="optimal">Optimal</option>
      </select>
      {replacement.ok ? (
        <>
          <p className="mt-2">Reference string 1 2 3 4 1 2 5 with 3 frames. Faults {replacement.faults}. Hits {replacement.hits}.</p>
          <ol className="mt-2 list-decimal pl-5">
            {replacement.steps.map((step, index) => (
              <li key={`${step.page}-${index}`}>
                Page {step.page}: frames {step.frames.map((frame) => frame ?? 'empty').join(', ')}. {step.fault ? `Fault${step.evicted !== null ? `, evicted ${step.evicted}` : ''}` : 'Hit'}.
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p role="alert">{replacement.error}</p>
      )}
      {cow.ok ? <p className="mt-2">{cow.steps.join(' ')}</p> : null}
      {alloc.ok ? <p className="mt-2">First fit places 6 units at {alloc.allocated.start}. Remaining holes stay in the free list.</p> : null}
      <p className="mt-2 text-[var(--text-secondary)]">A teaching fault appears when the page is not present. Real processors and kernels have more states than this model.</p>
    </section>
  );
}

function ConcurrencySection({ onSolved }: { onSolved: () => void }) {
  const [locked, setLocked] = useState(false);
  const [ordered, setOrdered] = useState(false);
  const [writerWaiting, setWriterWaiting] = useState(false);
  const [rwPolicy, setRwPolicy] = useState<'readers-share' | 'writer-exclusive'>('readers-share');
  const counter = simulateSharedCounter(4, locked);
  const philosophers = diningPhilosophers(ordered);
  const readers = readersWriters(2, writerWaiting, rwPolicy);
  const cycle = detectWaitCycle(ordered ? [['T1', 'T2']] : [['T1', 'T2'], ['T2', 'T1']]);
  const safe = bankersSafe(
    [3, 3, 2],
    [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]],
    [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]],
  );
  const buffer = producerConsumer(2, ['produce', 'produce', 'produce', 'consume']);

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Concurrency and deadlock laboratory</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{OS_SIMULATION_LABEL} The interleaving is chosen for teaching. It is not real parallel execution.</p>
      <label className="mt-3 flex items-center gap-2">
        <input type="checkbox" checked={locked} onChange={(event) => setLocked(event.target.checked)} />
        Protect the shared counter with a mutex
      </label>
      {counter.ok ? <p className="mt-2">Counter after 4 increments: {counter.result}. Expected 4. {counter.steps.join(' ')}</p> : null}
      <label className="mt-3 flex items-center gap-2">
        <input type="checkbox" checked={ordered} onChange={(event) => setOrdered(event.target.checked)} />
        Use lock ordering for dining philosophers
      </label>
      <p className="mt-2">{philosophers.steps.join(' ')}</p>
      <label className="mt-3 flex items-center gap-2">
        <input type="checkbox" checked={writerWaiting} onChange={(event) => setWriterWaiting(event.target.checked)} />
        A writer is waiting
      </label>
      <Field label="Reader and writer policy" htmlFor="os-rw">
        <select id="os-rw" className={selectClass} value={rwPolicy} onChange={(event) => setRwPolicy(event.target.value as 'readers-share' | 'writer-exclusive')}>
          <option value="readers-share">Readers may share</option>
          <option value="writer-exclusive">Writer exclusive</option>
        </select>
      </Field>
      {readers.ok ? <p className="mt-2">Active readers {readers.activeReaders}. Writer running {readers.writerRunning ? 'yes' : 'no'}. {readers.steps.join(' ')}</p> : null}
      {cycle.ok ? <p className="mt-2">{cycle.steps.join(' ')}</p> : null}
      {safe.ok ? <p className="mt-2">{safe.steps.join(' ')}</p> : null}
      {buffer.ok ? <p className="mt-2">Producer-consumer buffer ends at {buffer.buffer}. Capacity 2. A third produce waits. {buffer.steps.join(' ')}</p> : null}
      <Button className="mt-3" size="sm" onClick={onSolved}>Record deadlock exercise</Button>
    </section>
  );
}

function FilesSection({ onComplete }: { onComplete: () => void }) {
  const [mode, setMode] = useState('644');
  const [fs, setFs] = useState<TeachingFs>(() => createTeachingFs());
  const [note, setNote] = useState('Create a teaching file named notes.');
  const [ioModel, setIoModel] = useState<IoModel>('blocking');
  const [ready, setReady] = useState(false);
  const parsedMode = Number.parseInt(mode, 8);
  const permission = parsePermissionBits(parsedMode);
  const ownerWrite = checkPermission(parsedMode, 'owner', 'write');
  const io = simulateIo(ioModel, ready);

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Filesystem and I/O laboratory</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{OS_SIMULATION_LABEL}</p>
      <Field label="Octal mode" htmlFor="os-mode">
        <Input id="os-mode" value={mode} onChange={(event) => setMode(event.target.value)} />
      </Field>
      {permission.ok ? <p className="mt-2">Mode {mode} is {permission.symbolic}.</p> : <p role="alert">{permission.error}</p>}
      {ownerWrite.ok ? <p>{ownerWrite.reason}</p> : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => {
          const created = fsCreate(fs, 'notes');
          if (!created.ok) setNote(created.error);
          else {
            setFs(created.fs);
            setNote('Created notes. The inode exists and the directory entry points at it.');
            onComplete();
          }
        }}>Create notes</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          const opened = fsOpen(fs, 'notes');
          if (!opened.ok) setNote(opened.error);
          else {
            const written = fsWrite(opened.fs, opened.fd, 'hello');
            if (!written.ok) setNote(written.error);
            else {
              setFs(written.fs);
              setNote(`Opened fd ${opened.fd} and wrote hello into the teaching page cache.`);
            }
          }
        }}>Open and write</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          const unlinked = fsUnlink(fs, 'notes');
          if (!unlinked.ok) setNote(unlinked.error);
          else {
            setFs(unlinked.fs);
            setNote(unlinked.reclaimed ? 'Name and inode were released.' : 'Name removed. An open descriptor still holds the inode.');
          }
        }}>Unlink notes</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          const handle = fs.fds[0];
          if (!handle) {
            setNote('No open descriptor.');
            return;
          }
          const closed = fsClose(fs, handle.fd);
          if (!closed.ok) setNote(closed.error);
          else {
            setFs(closed.fs);
            setNote(closed.reclaimed ? 'Last descriptor closed and the unlinked inode was released.' : 'Descriptor closed.');
          }
        }}>Close first fd</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          const flushed = fsFlush(fs);
          setFs(flushed.fs);
          setNote(flushed.steps.join(' '));
        }}>Flush dirty pages</Button>
      </div>
      <p className="mt-2" role="status">{note}</p>
      <p>Directory entries: {fs.directory.map((entry) => entry.name).join(', ') || 'none'}. Inodes: {fs.inodes.length}. Open fds: {fs.fds.length}. Dirty: {fs.dirty ? 'yes' : 'no'}.</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label="I/O model" htmlFor="os-io">
          <select id="os-io" className={selectClass} value={ioModel} onChange={(event) => setIoModel(event.target.value as IoModel)}>
            <option value="blocking">Blocking</option>
            <option value="nonblocking">Non-blocking</option>
            <option value="poll">Poll</option>
            <option value="event">Event loop</option>
          </select>
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={ready} onChange={(event) => setReady(event.target.checked)} />
          Descriptor has data ready
        </label>
      </div>
      {io.ok ? <p className="mt-2">{io.result}. {io.steps.join(' ')}</p> : <p role="alert">{io.error}</p>}
    </section>
  );
}

function DiagnoseSection({ onComplete }: { onComplete: () => void }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [results, setResults] = useState<Record<string, string>>({});
  const [correctIds, setCorrectIds] = useState<string[]>([]);

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Linux diagnostic laboratory</h2>
      <p className="mt-1 text-[var(--text-secondary)]">
        These are controlled sample outputs. The app does not run shell commands or read the host machine.
      </p>
      <div className="mt-3 flex flex-col gap-4">
        {LINUX_DIAGNOSTIC_EXERCISES.map((exercise) => (
          <article key={exercise.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
            <h3 className="font-semibold">{exercise.title}</h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">Sample command: {exercise.command}</p>
            <pre className="mt-2 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-subtle)] p-2 text-xs">{exercise.output}</pre>
            <p className="mt-2">{exercise.question}</p>
            <div className="mt-2 flex flex-col gap-1">
              {exercise.choices.map((choice, index) => (
                <label key={choice} className="flex items-start gap-2">
                  <input
                    type="radio"
                    name={exercise.id}
                    checked={answers[exercise.id] === index}
                    onChange={() => setAnswers((current) => ({ ...current, [exercise.id]: index }))}
                  />
                  <span>{choice}</span>
                </label>
              ))}
            </div>
            <Button
              className="mt-2"
              size="sm"
              variant="secondary"
              onClick={() => {
                const graded = gradeDiagnostic(exercise.id, answers[exercise.id] ?? -1);
                setResults((current) => ({
                  ...current,
                  [exercise.id]: graded.ok ? `${graded.correct ? 'Correct.' : 'Not yet.'} ${graded.explanation}` : graded.error,
                }));
                if (graded.ok && graded.correct) {
                  const next = correctIds.includes(exercise.id) ? correctIds : [...correctIds, exercise.id];
                  setCorrectIds(next);
                  if (next.length === LINUX_DIAGNOSTIC_EXERCISES.length) onComplete();
                }
              }}
            >
              Check answer
            </Button>
            {results[exercise.id] ? <p className="mt-2">{results[exercise.id]}</p> : null}
          </article>
        ))}
      </div>
    </section>
  );
}

function PathsSection() {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Learning paths</h2>
      <p className="mt-1 text-[var(--text-secondary)]">
        Path completion uses published lessons. Lab evidence stays in this browser and is not dashboard mastery.
      </p>
      <ul className="mt-3 list-disc pl-5">
        {OS_PATHS.map((path) => <li key={path.id}>{path.title}</li>)}
      </ul>
    </section>
  );
}

function InterviewSection({ onOpenInterviews }: { onOpenInterviews: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Interview preparation</h2>
      <div className="mt-3 flex flex-col gap-3">
        {OS_INTERVIEW_PROMPTS.map((item) => (
          <article key={item.question}>
            <h3 className="font-semibold">{item.question}</h3>
            <p className="mt-1 text-[var(--text-secondary)]">{item.answer}</p>
          </article>
        ))}
      </div>
      <Button className="mt-3" size="sm" variant="secondary" onClick={onOpenInterviews}>Open Question Bank</Button>
    </section>
  );
}

function SourcesSection() {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Technical references</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">Checked {OS_REFERENCES_VERIFIED_ON}. Essential teaching stays in this app.</p>
      <ul className="mt-3 flex flex-col gap-2">
        {OS_REFERENCES.map((item) => (
          <li key={item.url}>
            <a className="text-[var(--accent)] underline" href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
            <span className="text-[var(--text-secondary)]"> {item.note}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
