import { useMemo, useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  MOBILE_CHALLENGES,
  MOBILE_COURSE_MODULES,
  MOBILE_ENGINEERING_SIMULATION_LABEL,
  MOBILE_JOURNEY,
  MOBILE_LABS,
  MOBILE_LESSON_LINKS,
  MOBILE_PATHS,
  PLATFORM_MAP,
  addObserver,
  advanceRelease,
  applyLifecycleEvent,
  auditAccessibility,
  backoffDelay,
  cancelApiRequest,
  chooseTestLayer,
  comparePlatforms,
  decidePermission,
  decidePushPermission,
  editDraft,
  editList,
  editOffline,
  editRemoteNote,
  emptyApiLab,
  emptyBackgroundLab,
  emptyConflictLab,
  emptyLifecycleLab,
  emptyMemoryLab,
  emptyNavigationLab,
  emptyNetworkLab,
  emptyOfflineLab,
  emptyPermissionLab,
  emptyPushLab,
  emptyReleaseLab,
  emptyStateLab,
  explainCrossPlatform,
  expireToken,
  finishApiRequest,
  flushPending,
  frameBudget,
  inspectStateSync,
  inspectStorage,
  loadMobileEngineeringProgress,
  markCrashSpike,
  markMobileLab,
  masteryFromMobileEngineering,
  openDeepLink,
  openPush,
  popScreen,
  pushScreen,
  receivePush,
  refreshToken,
  removeObserver,
  resolveConflict,
  runBackground,
  saveMobileEngineeringProgress,
  scheduleBackground,
  sendWhenPossible,
  setOfflineOnline,
  setOnline,
  setStateOwner,
  shouldRetry,
  showPermissionPurpose,
  startApiRequest,
  startupKind,
  syncOffline,
  type ConflictPolicy,
  type CrossStack,
  type LifecycleEvent,
  type MobileEngineeringProgress,
  type MobileLabId,
  type StateOwner,
  type StoragePlace,
} from '@/domain/mobile-engineering';

const SECTIONS = [
  'Learn',
  'Lifecycle',
  'Screens',
  'Platforms',
  'Network',
  'Offline',
  'Background',
  'Security',
  'Performance',
  'Access',
  'Testing',
  'Release',
  'Paths',
  'Interview',
  'Sources',
] as const;

type Section = (typeof SECTIONS)[number];

export function MobileEngineeringView({
  onOpenLesson,
  onOpenCase,
  onOpenStudio,
  onOpenNetwork,
  onOpenSecurity,
  onOpenTesting,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenNetwork: () => void;
  onOpenSecurity: () => void;
  onOpenTesting: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [progress, setProgress] = useState<MobileEngineeringProgress>(() => loadMobileEngineeringProgress());
  const mastery = masteryFromMobileEngineering(progress);
  const persist = (next: MobileEngineeringProgress) => {
    setProgress(next);
    saveMobileEngineeringProgress(next);
  };
  const complete = (id: MobileLabId) => persist(markMobileLab(progress, id));

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Mobile engineering</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Build phone apps that survive lifecycle, network, and release limits. {MOBILE_ENGINEERING_SIMULATION_LABEL}
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Mobile engineering sections">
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
              onOpenNetwork={onOpenNetwork}
              onOpenSecurity={onOpenSecurity}
              onOpenTesting={onOpenTesting}
              onOpenNotes={onOpenNotes}
              onOpenCurriculum={onOpenCurriculum}
            />
          ) : null}
          {section === 'Lifecycle' ? <LifecycleLab onComplete={() => complete('lifecycle')} /> : null}
          {section === 'Screens' ? (
            <>
              <NavigationLab onComplete={() => complete('navigation')} />
              <StateLab onComplete={() => complete('state')} />
            </>
          ) : null}
          {section === 'Platforms' ? (
            <>
              <NativeCompareLab onComplete={() => complete('native-compare')} />
              <CrossPlatformLab onComplete={() => complete('cross-platform')} />
            </>
          ) : null}
          {section === 'Network' ? (
            <>
              <ApiLab onComplete={() => complete('api-lifecycle')} />
              <NetworkLab onComplete={() => complete('network-interrupt')} />
              <RetryLab onComplete={() => complete('retry')} />
            </>
          ) : null}
          {section === 'Offline' ? (
            <>
              <OfflineLab onComplete={() => complete('offline-sync')} />
              <ConflictLab onComplete={() => complete('conflict')} />
            </>
          ) : null}
          {section === 'Background' ? (
            <>
              <BackgroundLab onComplete={() => complete('background')} />
              <PushLab onComplete={() => complete('push')} />
              <PermissionLab onComplete={() => complete('permission')} />
            </>
          ) : null}
          {section === 'Security' ? <StorageLab onComplete={() => complete('secure-storage')} /> : null}
          {section === 'Performance' ? (
            <>
              <PerformanceLab onComplete={() => complete('performance')} />
              <FrameLab onComplete={() => complete('frames')} />
              <MemoryLab onComplete={() => complete('memory')} />
            </>
          ) : null}
          {section === 'Access' ? <AccessLab onComplete={() => complete('accessibility')} /> : null}
          {section === 'Testing' ? <TestingLab onComplete={() => complete('testing')} /> : null}
          {section === 'Release' ? <ReleaseLab onComplete={() => complete('release')} /> : null}
          {section === 'Paths' ? <PathsSection onOpenLesson={onOpenLesson} /> : null}
          {section === 'Interview' ? <InterviewSection onOpenInterviews={onOpenInterviews} /> : null}
          {section === 'Sources' ? <SourcesSection onOpenCase={onOpenCase} onOpenStudio={onOpenStudio} /> : null}
        </div>
      </div>
    </div>
  );
}

function LabFrame({
  title,
  objective,
  scenario,
  expected,
  failure,
  status,
  onReset,
  children,
}: {
  title: string;
  objective: string;
  scenario: string;
  expected: string;
  failure: string;
  status: string;
  onReset: () => void;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-base font-semibold">{title}</h2>
        <Button size="sm" variant="secondary" onClick={onReset}>Reset {title}</Button>
      </div>
      <p className="mt-2">{objective}</p>
      <p className="mt-1 text-[var(--text-secondary)]">{scenario}</p>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
      <p className="mt-3" role="status">{status}</p>
      <p className="mt-2 text-[var(--text-secondary)]">Expected: {expected}</p>
      <p className="text-[var(--text-secondary)]">Failure: {failure}</p>
      <p className="mt-2 text-xs text-[var(--text-muted)]">{MOBILE_ENGINEERING_SIMULATION_LABEL}</p>
    </section>
  );
}

function LearnSection(props: {
  onOpenLesson: (lessonId: string) => void;
  onOpenNetwork: () => void;
  onOpenSecurity: () => void;
  onOpenTesting: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
}) {
  const [moduleId, setModuleId] = useState(MOBILE_COURSE_MODULES[0]?.id ?? 'foundations');
  const current = MOBILE_COURSE_MODULES.find((item) => item.id === moduleId) ?? MOBILE_COURSE_MODULES[0];
  if (!current) return null;
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Learning journey</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[var(--text-secondary)]">
          {MOBILE_JOURNEY.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <div className="mt-3 flex flex-wrap gap-2">
          {MOBILE_LESSON_LINKS.map((lesson) => (
            <Button key={lesson.id} size="sm" variant="secondary" onClick={() => props.onOpenLesson(lesson.id)}>{lesson.id}</Button>
          ))}
          <Button size="sm" variant="secondary" onClick={props.onOpenNetwork}>Open networking</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenSecurity}>Open security</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenTesting}>Open testing</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenNotes}>Notes</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenCurriculum}>Curriculum</Button>
        </div>
      </section>
      <div className="flex flex-wrap gap-1.5">
        {MOBILE_COURSE_MODULES.map((item) => (
          <Button key={item.id} size="sm" variant={item.id === current.id ? 'primary' : 'secondary'} onClick={() => setModuleId(item.id)}>
            {item.title}
          </Button>
        ))}
      </div>
      <article className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">{current.title}</h2>
        <p className="mt-2">{current.simple}</p>
        <p className="mt-2 text-[var(--text-secondary)]">{current.technical}</p>
        <h3 className="mt-3 font-semibold">Objectives</h3>
        <ul className="list-disc pl-5">{current.objectives.map((item) => <li key={item}>{item}</li>)}</ul>
        <h3 className="mt-3 font-semibold">Prerequisites</h3>
        <p>{current.prerequisites.join(', ')}</p>
        <h3 className="mt-3 font-semibold">Terms</h3>
        <ul className="list-disc pl-5">{current.terms.map((item) => <li key={item.term}><span className="font-medium">{item.term}.</span> {item.meaning}</li>)}</ul>
        <h3 className="mt-3 font-semibold">Diagram</h3>
        <p className="overflow-x-auto">{current.diagram.join(' -> ')}</p>
        <h3 className="mt-3 font-semibold">Steps</h3>
        <ol className="list-decimal pl-5">{current.steps.map((item) => <li key={item}>{item}</li>)}</ol>
        <h3 className="mt-3 font-semibold">Example</h3>
        <p>{current.example}</p>
        <pre className="mt-2 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{current.code}</pre>
        <h3 className="mt-3 font-semibold">Use case</h3>
        <p>{current.useCase}</p>
        <h3 className="mt-3 font-semibold">Common mistakes</h3>
        <ul className="list-disc pl-5">{current.mistakes.map((item) => <li key={item}>{item}</li>)}</ul>
        <h3 className="mt-3 font-semibold">Exercise</h3>
        <p>{current.exercise}</p>
        <h3 className="mt-3 font-semibold">Knowledge check</h3>
        <p>{current.assessment}</p>
        <h3 className="mt-3 font-semibold">Interview</h3>
        <p>{current.interview}</p>
        <p className="mt-2 text-[var(--text-secondary)]">{current.connections} {current.reading}</p>
      </article>
    </>
  );
}

function LifecycleLab({ onComplete }: { onComplete: () => void }) {
  const [lab, setLab] = useState(emptyLifecycleLab);
  const [note, setNote] = useState('Draft note');
  const act = (event: LifecycleEvent) => {
    const next = applyLifecycleEvent(lab, event, note);
    setLab(next);
    if (next.state === 'foreground' && (event === 'launch' || event === 'restore')) onComplete();
  };
  return (
    <LabFrame
      title="Lifecycle simulator"
      objective="Trace launch, background, suspension, kill, and restoration."
      scenario="A notes app must keep a draft when the user leaves and the OS later kills the process."
      expected="A saved note returns after termination. An unsaved in-memory draft does not."
      failure="Launching from the foreground, or resuming a process that is not running, is rejected."
      status={`${lab.state}. ${lab.trace[lab.trace.length - 1]}`}
      onReset={() => setLab(emptyLifecycleLab())}
    >
      <label className="flex items-center gap-2 text-xs">
        Draft
        <input className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
      {(['launch', 'home', 'suspend', 'resume', 'kill', 'restore'] as LifecycleEvent[]).map((event) => (
        <Button key={event} size="sm" onClick={() => act(event)}>{event}</Button>
      ))}
    </LabFrame>
  );
}

function NavigationLab({ onComplete }: { onComplete: () => void }) {
  const [lab, setLab] = useState(emptyNavigationLab);
  const current = lab.stack[lab.stack.length - 1];
  return (
    <LabFrame
      title="Navigation explorer"
      objective="Push, pop, keep screen drafts, and open a deep link onto a known stack."
      scenario="A shopper opens product details, types a note, and later arrives from a shared link."
      expected="Pop restores the previous screen. A deep link rebuilds a short stack to the target."
      failure="Popping the root screen leaves the stack unchanged."
      status={`Stack: ${lab.stack.map((screen) => screen.title).join(' / ')}. Draft: ${current?.draft || 'empty'}`}
      onReset={() => setLab(emptyNavigationLab())}
    >
      <Button size="sm" onClick={() => { setLab(pushScreen(lab, 'Details')); onComplete(); }}>Push details</Button>
      <Button size="sm" onClick={() => setLab(popScreen(lab))}>Pop</Button>
      <Button size="sm" onClick={() => setLab(editDraft(lab, 'Gift wrap'))}>Save draft</Button>
      <Button size="sm" onClick={() => setLab(openDeepLink(lab, 'Order 18'))}>Open deep link</Button>
    </LabFrame>
  );
}

function StateLab({ onComplete }: { onComplete: () => void }) {
  const [lab, setLab] = useState(emptyStateLab);
  const inspect = inspectStateSync(lab);
  return (
    <LabFrame
      title="State management workbench"
      objective="Compare local, lifted, and store-owned screen state."
      scenario="List and detail screens both show an inbox title. A local edit can leave them out of sync."
      expected="Lifted or store state keeps both screens on the same value."
      failure="Local state lets the detail screen keep the old title."
      status={inspect.message}
      onReset={() => setLab(emptyStateLab())}
    >
      {(['local', 'lifted', 'store'] as StateOwner[]).map((owner) => (
        <Button key={owner} size="sm" variant={lab.owner === owner ? 'primary' : 'secondary'} onClick={() => setLab(setStateOwner(lab, owner))}>{owner}</Button>
      ))}
      <Button size="sm" onClick={() => { setLab(editList(lab, 'Archive')); onComplete(); }}>Rename list</Button>
    </LabFrame>
  );
}

function NativeCompareLab({ onComplete }: { onComplete: () => void }) {
  const [concern, setConcern] = useState<string>(PLATFORM_MAP[0].concern);
  const mapped = comparePlatforms(concern);
  return (
    <LabFrame
      title="iOS and Android comparison"
      objective="Map the same engineering job onto each native platform."
      scenario="A team must implement storage, lifecycle, and background work on both stores."
      expected="Each concern has a platform mapping. Neither platform is declared the winner."
      failure="An unknown concern returns no mapping."
      status={mapped ? `iOS: ${mapped.ios}. Android: ${mapped.android}.` : 'Unknown concern.'}
      onReset={() => setConcern(PLATFORM_MAP[0].concern)}
    >
      {PLATFORM_MAP.map((item) => (
        <Button key={item.concern} size="sm" variant={concern === item.concern ? 'primary' : 'secondary'} onClick={() => { setConcern(item.concern); onComplete(); }}>{item.concern}</Button>
      ))}
    </LabFrame>
  );
}

function CrossPlatformLab({ onComplete }: { onComplete: () => void }) {
  const [stack, setStack] = useState<CrossStack>('react-native');
  const [nativeApi, setNativeApi] = useState(false);
  const explained = explainCrossPlatform(stack, nativeApi);
  return (
    <LabFrame
      title="Cross-platform explorer"
      objective="Trace shared UI and native API access in React Native and Flutter."
      scenario="A shared settings screen later needs the camera permission path."
      expected="Shared rendering stays in the framework. A native API still crosses a bridge, module, or channel."
      failure="Assuming the shared layer erases OS permission rules."
      status={`${explained.path} ${explained.limit}`}
      onReset={() => { setStack('react-native'); setNativeApi(false); }}
    >
      <Button size="sm" variant={stack === 'react-native' ? 'primary' : 'secondary'} onClick={() => { setStack('react-native'); onComplete(); }}>React Native</Button>
      <Button size="sm" variant={stack === 'flutter' ? 'primary' : 'secondary'} onClick={() => { setStack('flutter'); onComplete(); }}>Flutter</Button>
      <Button size="sm" onClick={() => setNativeApi((value) => !value)}>{nativeApi ? 'Shared UI path' : 'Native API path'}</Button>
    </LabFrame>
  );
}

function ApiLab({ onComplete }: { onComplete: () => void }) {
  const [lab, setLab] = useState(emptyApiLab);
  return (
    <LabFrame
      title="API request lifecycle"
      objective="Start, finish, cancel, and refresh a mobile API call."
      scenario="A feed request starts, the token expires, and the user leaves the screen."
      expected="A missing token fails closed. Cancel stops an in-flight request. Refresh returns the client to idle."
      failure="Finishing a request that never started leaves the phase unchanged."
      status={`Phase ${lab.phase}. Token ${lab.hasToken ? 'present' : 'missing'}.`}
      onReset={() => setLab(emptyApiLab())}
    >
      <Button size="sm" onClick={() => { setLab(startApiRequest(lab)); onComplete(); }}>Start request</Button>
      <Button size="sm" onClick={() => setLab(finishApiRequest(lab, 'success'))}>Succeed</Button>
      <Button size="sm" onClick={() => setLab(finishApiRequest(lab, 'timeout'))}>Timeout</Button>
      <Button size="sm" onClick={() => setLab(cancelApiRequest(lab))}>Cancel</Button>
      <Button size="sm" onClick={() => setLab(expireToken(lab))}>Expire token</Button>
      <Button size="sm" onClick={() => setLab(refreshToken(lab))}>Refresh token</Button>
    </LabFrame>
  );
}

function NetworkLab({ onComplete }: { onComplete: () => void }) {
  const [lab, setLab] = useState(emptyNetworkLab);
  return (
    <LabFrame
      title="Network interruption"
      objective="Queue a message while offline and flush it after reconnect."
      scenario="A chat client loses the radio in a tunnel and reconnects later."
      expected="Offline sends stay pending. Reconnect plus flush delivers them in order."
      failure="Flushing while still offline leaves the queue unchanged."
      status={`Online: ${lab.online ? 'yes' : 'no'}. Pending ${lab.pending.length}. Delivered ${lab.delivered.length}.`}
      onReset={() => setLab(emptyNetworkLab())}
    >
      <Button size="sm" onClick={() => setLab(setOnline(lab, false))}>Go offline</Button>
      <Button size="sm" onClick={() => setLab(setOnline(lab, true))}>Reconnect</Button>
      <Button size="sm" onClick={() => { setLab(sendWhenPossible(lab, 'hello')); onComplete(); }}>Send hello</Button>
      <Button size="sm" onClick={() => setLab(flushPending(lab))}>Flush queue</Button>
    </LabFrame>
  );
}

function RetryLab({ onComplete }: { onComplete: () => void }) {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState(503);
  const delay = backoffDelay(attempt, 200, 2000);
  const retry = shouldRetry(status, attempt, 4);
  return (
    <LabFrame
      title="Retry and backoff"
      objective="Compute exponential backoff and decide whether a status may be retried."
      scenario="A mobile read fails with 503, then later a write fails with 400."
      expected="503 can retry until the attempt cap. Delay doubles and then hits the cap. 400 does not retry."
      failure="Retrying after the attempt cap is refused."
      status={`Status ${status}. Attempt ${attempt}. Delay ${delay} ms. Retry ${retry ? 'allowed' : 'refused'}.`}
      onReset={() => { setAttempt(0); setStatus(503); }}
    >
      <Button size="sm" onClick={() => { setStatus(503); onComplete(); }}>Use 503</Button>
      <Button size="sm" onClick={() => setStatus(400)}>Use 400</Button>
      <Button size="sm" onClick={() => setAttempt((value) => value + 1)}>Next attempt</Button>
    </LabFrame>
  );
}

function OfflineLab({ onComplete }: { onComplete: () => void }) {
  const [lab, setLab] = useState(emptyOfflineLab);
  const [message, setMessage] = useState('Local and remote notes match.');
  return (
    <LabFrame
      title="Offline-first sync"
      objective="Edit a note offline, queue the operation, and sync after reconnect."
      scenario="A notes user changes Buy milk while the radio is down."
      expected="The local note changes immediately. Sync waits until the device is online. A second-device edit stops silent overwrite."
      failure="Sync while offline leaves the pending queue in place. A diverged remote edit is not uploaded over."
      status={`${message} Local: ${lab.local.text}. Remote: ${lab.remote.text}. Queue ${lab.queue.length}. Online: ${lab.online ? 'yes' : 'no'}.`}
      onReset={() => { setLab(emptyOfflineLab()); setMessage('Local and remote notes match.'); }}
    >
      <Button size="sm" onClick={() => setLab(setOfflineOnline(lab, false))}>Go offline</Button>
      <Button size="sm" onClick={() => setLab(editOffline(lab, 'Buy oat milk'))}>Edit note</Button>
      <Button size="sm" onClick={() => setLab(editRemoteNote(lab, 'Buy oat milk and eggs'))}>Remote edit</Button>
      <Button size="sm" onClick={() => setLab(setOfflineOnline(lab, true))}>Reconnect</Button>
      <Button size="sm" onClick={() => { const result = syncOffline(lab); setLab(result.lab); setMessage(result.message); onComplete(); }}>Sync</Button>
    </LabFrame>
  );
}

function ConflictLab({ onComplete }: { onComplete: () => void }) {
  const [lab, setLab] = useState(emptyConflictLab);
  return (
    <LabFrame
      title="Conflict resolution"
      objective="Compare last-write, merge, and manual conflict policies."
      scenario="One device saved Call Ana. Another saved Call Ana at 6."
      expected="Last-write keeps the later edit. Merge keeps both. Manual review refuses a silent overwrite."
      failure="Choosing no policy leaves the result empty until resolve runs."
      status={lab.result || `Policy ${lab.policy}. No result yet.`}
      onReset={() => setLab(emptyConflictLab())}
    >
      {(['last_write', 'merge', 'manual'] as ConflictPolicy[]).map((policy) => (
        <Button key={policy} size="sm" variant={lab.policy === policy ? 'primary' : 'secondary'} onClick={() => setLab({ ...lab, policy, result: '' })}>{policy}</Button>
      ))}
      <Button size="sm" onClick={() => { setLab(resolveConflict(lab)); onComplete(); }}>Resolve</Button>
    </LabFrame>
  );
}

function BackgroundLab({ onComplete }: { onComplete: () => void }) {
  const [lab, setLab] = useState(emptyBackgroundLab);
  return (
    <LabFrame
      title="Background scheduling"
      objective="Schedule a task and see OS-style constraints defer it."
      scenario="A sync job asks to run while the battery is low and the device is unplugged."
      expected="The task runs only after it is scheduled and constraints allow it."
      failure="Low battery without charging defers the task."
      status={lab.reason}
      onReset={() => setLab(emptyBackgroundLab())}
    >
      <Button size="sm" onClick={() => setLab({ ...lab, batteryLow: true })}>Low battery</Button>
      <Button size="sm" onClick={() => setLab({ ...lab, charging: true })}>Plug in</Button>
      <Button size="sm" onClick={() => setLab({ ...lab, network: false })}>Drop network</Button>
      <Button size="sm" onClick={() => setLab(scheduleBackground(lab))}>Schedule</Button>
      <Button size="sm" onClick={() => { setLab(runBackground(lab)); onComplete(); }}>Ask OS to run</Button>
    </LabFrame>
  );
}

function PushLab({ onComplete }: { onComplete: () => void }) {
  const [lab, setLab] = useState(emptyPushLab);
  return (
    <LabFrame
      title="Push notification lifecycle"
      objective="Walk permission, registration, receipt, and open. No real provider is contacted."
      scenario="A chat app asks for notification permission and later receives a teaching payload."
      expected="Denied permission never registers. A received payload can open a screen."
      failure="Receiving a payload before permission does nothing."
      status={`Phase ${lab.phase}. Payload: ${lab.payload || 'none'}.`}
      onReset={() => setLab(emptyPushLab())}
    >
      <Button size="sm" onClick={() => { setLab(decidePushPermission(lab, true)); onComplete(); }}>Allow notifications</Button>
      <Button size="sm" onClick={() => setLab(decidePushPermission(lab, false))}>Deny notifications</Button>
      <Button size="sm" onClick={() => setLab(receivePush(lab, 'New message'))}>Receive payload</Button>
      <Button size="sm" onClick={() => setLab(openPush(lab))}>Open notification</Button>
    </LabFrame>
  );
}

function PermissionLab({ onComplete }: { onComplete: () => void }) {
  const [lab, setLab] = useState(emptyPermissionLab);
  return (
    <LabFrame
      title="Permission decision"
      objective="Require a purpose explanation before a permission decision."
      scenario="A location feature asks for access before explaining why the map needs it."
      expected="The decision is recorded only after the purpose is shown."
      failure="Allow or deny before the purpose is ignored."
      status={`Purpose ${lab.purposeShown ? 'shown' : 'hidden'}. Permission ${lab.state}.`}
      onReset={() => setLab(emptyPermissionLab())}
    >
      <Button size="sm" onClick={() => setLab(showPermissionPurpose(lab))}>Show purpose</Button>
      <Button size="sm" onClick={() => { setLab(decidePermission(lab, true)); onComplete(); }}>Allow</Button>
      <Button size="sm" onClick={() => setLab(decidePermission(lab, false))}>Deny</Button>
    </LabFrame>
  );
}

function StorageLab({ onComplete }: { onComplete: () => void }) {
  const [place, setPlace] = useState<StoragePlace>('user_defaults');
  const [secret, setSecret] = useState(true);
  const result = inspectStorage(place, secret);
  return (
    <LabFrame
      title="Secure storage explorer"
      objective="Place a token in ordinary storage or a platform vault."
      scenario="A login flow must keep a refresh token out of backups and debug dumps."
      expected="Secrets belong in Keychain or Keystore. Preferences are acceptable for non-secrets."
      failure="A secret in user defaults or a plain file is marked unsafe."
      status={result.message}
      onReset={() => { setPlace('user_defaults'); setSecret(true); }}
    >
      {(['user_defaults', 'plain_file', 'keychain', 'keystore'] as StoragePlace[]).map((item) => (
        <Button key={item} size="sm" variant={place === item ? 'primary' : 'secondary'} onClick={() => { setPlace(item); onComplete(); }}>{item}</Button>
      ))}
      <Button size="sm" onClick={() => setSecret((value) => !value)}>{secret ? 'Treat as secret' : 'Treat as preference'}</Button>
    </LabFrame>
  );
}

function PerformanceLab({ onComplete }: { onComplete: () => void }) {
  const [alive, setAlive] = useState(false);
  const kind = startupKind(alive);
  return (
    <LabFrame
      title="Performance profiling"
      objective="Distinguish cold and warm startup in a teaching model. No device timing is measured."
      scenario="A user opens the app after a kill, then later returns while the process is still alive."
      expected="No live process means cold start. A live process means warm start."
      failure="Treating a simulator label as a measured launch time."
      status={`Startup kind: ${kind}. This is not a device measurement.`}
      onReset={() => setAlive(false)}
    >
      <Button size="sm" onClick={() => { setAlive(false); onComplete(); }}>Process dead</Button>
      <Button size="sm" onClick={() => { setAlive(true); onComplete(); }}>Process alive</Button>
    </LabFrame>
  );
}

function FrameLab({ onComplete }: { onComplete: () => void }) {
  const [workMs, setWorkMs] = useState(8);
  const result = frameBudget(workMs);
  return (
    <LabFrame
      title="Frame-drop simulator"
      objective="Compare UI-thread work with a 16 ms frame budget."
      scenario="A list decodes images while the user scrolls."
      expected="Work at or under 16 ms stays in budget. Heavier work drops a frame in this model."
      failure="Leaving decode work on the UI thread produces jank."
      status={result.message}
      onReset={() => setWorkMs(8)}
    >
      <Button size="sm" onClick={() => { setWorkMs(8); onComplete(); }}>8 ms work</Button>
      <Button size="sm" onClick={() => { setWorkMs(28); onComplete(); }}>28 ms work</Button>
    </LabFrame>
  );
}

function MemoryLab({ onComplete }: { onComplete: () => void }) {
  const [lab, setLab] = useState(emptyMemoryLab);
  return (
    <LabFrame
      title="Memory management"
      objective="Add and remove observers so a screen can be released."
      scenario="A map screen starts a location listener and must stop it on leave."
      expected="Removing every observer clears the leak flag."
      failure="Leaving an observer registered keeps the leak."
      status={`Observers ${lab.observers}. Leak: ${lab.leaked ? 'yes' : 'no'}.`}
      onReset={() => setLab(emptyMemoryLab())}
    >
      <Button size="sm" onClick={() => { setLab(addObserver(lab)); onComplete(); }}>Add observer</Button>
      <Button size="sm" onClick={() => setLab(removeObserver(lab))}>Remove observer</Button>
    </LabFrame>
  );
}

function AccessLab({ onComplete }: { onComplete: () => void }) {
  const [labeled, setLabeled] = useState(false);
  const [largeTarget, setLargeTarget] = useState(false);
  const result = useMemo(
    () => auditAccessibility([
      { id: 'label', label: 'Pay button has a name', pass: labeled },
      { id: 'target', label: 'Touch target is large enough', pass: largeTarget },
      { id: 'contrast', label: 'Body text contrast is readable', pass: true },
    ]),
    [labeled, largeTarget],
  );
  return (
    <LabFrame
      title="Accessibility audit"
      objective="Audit a checkout control for labels and touch target size."
      scenario="A pay control is an icon with a small hit area."
      expected="The audit passes after the control has a name and a large enough target."
      failure="A missing label fails the audit even if the icon looks clear."
      status={result.failed.length === 0 ? `Passed ${result.passed} checks.` : `Failed: ${result.failed.join(', ')}`}
      onReset={() => { setLabeled(false); setLargeTarget(false); }}
    >
      <Button size="sm" onClick={() => { setLabeled(true); onComplete(); }}>Add label</Button>
      <Button size="sm" onClick={() => { setLargeTarget(true); onComplete(); }}>Enlarge target</Button>
    </LabFrame>
  );
}

function TestingLab({ onComplete }: { onComplete: () => void }) {
  const [bug, setBug] = useState<'logic' | 'screen' | 'device'>('logic');
  return (
    <LabFrame
      title="Testing strategy"
      objective="Choose unit, UI, or device coverage for a mobile defect."
      scenario="A fee rule, a blank error label, and a restore-after-kill bug need different tests."
      expected="Logic stays in a unit test. Visible state uses a UI test. Lifecycle uses a device or emulator check."
      failure="Opening a device farm for a pure fee calculation wastes time and still misses nothing a unit test would catch."
      status={chooseTestLayer(bug)}
      onReset={() => setBug('logic')}
    >
      <Button size="sm" onClick={() => { setBug('logic'); onComplete(); }}>Fee rule</Button>
      <Button size="sm" onClick={() => { setBug('screen'); onComplete(); }}>Blank error</Button>
      <Button size="sm" onClick={() => { setBug('device'); onComplete(); }}>Restore after kill</Button>
    </LabFrame>
  );
}

function ReleaseLab({ onComplete }: { onComplete: () => void }) {
  const [lab, setLab] = useState(emptyReleaseLab);
  return (
    <LabFrame
      title="Release pipeline"
      objective="Advance a teaching pipeline from source to staged rollout and halt on a crash spike."
      scenario="A signed build reaches beta, then a crash spike appears during staged rollout."
      expected="The pipeline can halt. This laboratory does not sign or upload a real app."
      failure="Continuing after a crash spike is refused and the stage becomes halted."
      status={`Stage ${lab.stage}. Crash spike: ${lab.crashSpike ? 'yes' : 'no'}.`}
      onReset={() => setLab(emptyReleaseLab())}
    >
      <Button size="sm" onClick={() => { setLab(advanceRelease(lab)); onComplete(); }}>Advance stage</Button>
      <Button size="sm" onClick={() => setLab(markCrashSpike(lab))}>Mark crash spike</Button>
    </LabFrame>
  );
}

function PathsSection({ onOpenLesson }: { onOpenLesson: (lessonId: string) => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Learning paths</h2>
      {MOBILE_PATHS.map((path) => (
        <article key={path.id} className="mt-3">
          <h3 className="font-semibold">{path.title}</h3>
          <div className="mt-1 flex flex-wrap gap-2">
            {path.lessonIds.map((lessonId) => (
              <Button key={lessonId} size="sm" variant="secondary" onClick={() => onOpenLesson(lessonId)}>{lessonId}</Button>
            ))}
          </div>
        </article>
      ))}
    </section>
  );
}

function InterviewSection({ onOpenInterviews }: { onOpenInterviews: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Interview and challenges</h2>
      <Button size="sm" className="mt-2" onClick={onOpenInterviews}>Open Question Bank</Button>
      {MOBILE_CHALLENGES.map((challenge) => (
        <article key={challenge.id} className="mt-3">
          <h3 className="font-semibold">{challenge.title}</h3>
          <p>{challenge.requirements.join(' ')}</p>
          <p className="text-[var(--text-secondary)]">Acceptance: {challenge.evaluation.join(' ')}</p>
        </article>
      ))}
      <p className="mt-3 text-[var(--text-secondary)]">{MOBILE_LABS.length} laboratories are listed on this route.</p>
    </section>
  );
}

function SourcesSection({ onOpenCase, onOpenStudio }: { onOpenCase: (caseId: string) => void; onOpenStudio: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Cases and studio</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-mobile-offline-notes-hypothetical')}>Offline notes case</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-mobile-release-failure-hypothetical')}>Release failure case</Button>
        <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Studio</Button>
      </div>
    </section>
  );
}
