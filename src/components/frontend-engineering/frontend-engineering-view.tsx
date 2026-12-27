import { useMemo, useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  FRONTEND_CHALLENGES,
  FRONTEND_COURSE_MODULES,
  FRONTEND_ENGINEERING_SIMULATION_LABEL,
  FRONTEND_JOURNEY,
  FRONTEND_LABS,
  FRONTEND_LESSON_LINKS,
  FRONTEND_PATHS,
  advanceNetwork,
  advancePipeline,
  advanceServiceWorker,
  analyzeBundle,
  auditAccessibility,
  buildCssom,
  cacheStrategy,
  callStackStep,
  classifyStyleChange,
  collectGarbage,
  compareArchitecture,
  decideCors,
  diagnoseCwv,
  drainEventLoop,
  emptyEventLoop,
  exploreThreat,
  flattenHtml,
  flexLayout,
  gridLayout,
  httpCacheDecision,
  inspectStorage,
  loadFrontendEngineeringProgress,
  markFrontendLab,
  masteryFromFrontendEngineering,
  parseHtmlSubset,
  popContext,
  profileTasks,
  pushContext,
  queueEventWork,
  readClosure,
  reconcileChildren,
  saveFrontendEngineeringProgress,
  schedulePromises,
  specificity,
  stateFlow,
  usedBox,
  winningRule,
  workerExchange,
  type ExecContext,
  type FrontendEngineeringProgress,
  type FrontendLabId,
  type NetworkStage,
  type PipelineStage,
  type StateOwner,
  type SwStage,
} from '@/domain/frontend-engineering';

const SECTIONS = [
  'Learn',
  'Documents',
  'Layout',
  'Runtime',
  'Browser',
  'Network',
  'Framework',
  'Quality',
  'Platform',
  'Security',
  'Paths',
  'Interview',
  'Sources',
] as const;

type Section = (typeof SECTIONS)[number];

export function FrontendEngineeringView({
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
  const [progress, setProgress] = useState<FrontendEngineeringProgress>(() => loadFrontendEngineeringProgress());
  const mastery = masteryFromFrontendEngineering(progress);
  const persist = (next: FrontendEngineeringProgress) => {
    setProgress(next);
    saveFrontendEngineeringProgress(next);
  };
  const complete = (id: FrontendLabId) => persist(markFrontendLab(progress, id));

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Frontend engineering</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Study browser internals, rendering, and production web architecture. {FRONTEND_ENGINEERING_SIMULATION_LABEL}
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Frontend engineering sections">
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
          {section === 'Documents' ? (
            <>
              <HtmlLab onComplete={() => complete('html-parse')} />
              <CascadeLab onComplete={() => complete('css-cascade')} />
              <BoxLab onComplete={() => complete('box-model')} />
            </>
          ) : null}
          {section === 'Layout' ? (
            <>
              <FlexLab onComplete={() => complete('flexbox')} />
              <GridLab onComplete={() => complete('grid')} />
            </>
          ) : null}
          {section === 'Runtime' ? (
            <>
              <ContextLab onComplete={() => complete('js-context')} />
              <StackLab onComplete={() => complete('call-stack')} />
              <EventLoopLab onComplete={() => complete('event-loop')} />
              <PromiseLab onComplete={() => complete('promise-schedule')} />
              <ClosureLab onComplete={() => complete('closure-scope')} />
              <GcLab onComplete={() => complete('gc')} />
            </>
          ) : null}
          {section === 'Browser' ? (
            <>
              <DomLab onComplete={() => complete('dom-build')} />
              <CssomLab onComplete={() => complete('cssom-build')} />
              <PipelineLab onComplete={() => complete('render-pipeline')} />
              <ReflowLab onComplete={() => complete('reflow-repaint')} />
            </>
          ) : null}
          {section === 'Network' ? (
            <>
              <NetworkLab onComplete={() => complete('network-lifecycle')} />
              <CorsLab onComplete={() => complete('cors')} />
              <CacheLab onComplete={() => complete('http-cache')} />
            </>
          ) : null}
          {section === 'Framework' ? (
            <>
              <ReconcileLab onComplete={() => complete('react-reconcile')} />
              <StateLab onComplete={() => complete('state-flow')} />
              <ArchitectureLab onComplete={() => complete('architecture-compare')} />
            </>
          ) : null}
          {section === 'Quality' ? (
            <>
              <BundleLab onComplete={() => complete('bundle-size')} />
              <CwvLab onComplete={() => complete('cwv')} />
              <ProfileLab onComplete={() => complete('js-profile')} />
              <A11yLab onComplete={() => complete('a11y-audit')} />
            </>
          ) : null}
          {section === 'Platform' ? (
            <>
              <SwLab onComplete={() => complete('sw-lifecycle')} />
              <StrategyLab onComplete={() => complete('cache-strategy')} />
              <WorkerLab onComplete={() => complete('worker-comm')} />
            </>
          ) : null}
          {section === 'Security' ? (
            <>
              <ThreatLab onComplete={() => complete('security-threat')} />
              <StorageLab onComplete={() => complete('storage')} />
            </>
          ) : null}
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
      <p className="mt-2 text-xs text-[var(--text-muted)]">{FRONTEND_ENGINEERING_SIMULATION_LABEL}</p>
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
  const [moduleId, setModuleId] = useState(FRONTEND_COURSE_MODULES[0]?.id ?? 'foundations');
  const current = FRONTEND_COURSE_MODULES.find((item) => item.id === moduleId) ?? FRONTEND_COURSE_MODULES[0];
  if (!current) return null;
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Learning journey</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[var(--text-secondary)]">
          {FRONTEND_JOURNEY.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <div className="mt-3 flex flex-wrap gap-2">
          {FRONTEND_LESSON_LINKS.map((lesson) => (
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
        {FRONTEND_COURSE_MODULES.map((item) => (
          <Button key={item.id} size="sm" variant={item.id === current.id ? 'primary' : 'secondary'} onClick={() => setModuleId(item.id)}>
            {item.title}
          </Button>
        ))}
      </div>
      <article className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">{current.title}</h2>
        <p className="mt-2">{current.simple}</p>
        {current.technical.split('\n\n').map((paragraph) => (
          <p key={paragraph} className="mt-2 text-[var(--text-secondary)]">{paragraph}</p>
        ))}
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
        <h3 className="mt-3 font-semibold">Common mistakes</h3>
        <ul className="list-disc pl-5">{current.mistakes.map((item) => <li key={item}>{item}</li>)}</ul>
        <h3 className="mt-3 font-semibold">Exercise</h3>
        <p>{current.exercise}</p>
        <h3 className="mt-3 font-semibold">Knowledge check</h3>
        <p>{current.assessment}</p>
        <h3 className="mt-3 font-semibold">Interview</h3>
        <p>{current.interview}</p>
        <h3 className="mt-3 font-semibold">Further reading</h3>
        <p>{current.reading}</p>
        <p className="mt-2 text-[var(--text-secondary)]">{current.connections}</p>
        <p className="mt-2 text-[var(--text-secondary)]">Use case: {current.useCase}</p>
      </article>
    </>
  );
}

function HtmlLab({ onComplete }: { onComplete: () => void }) {
  const [source, setSource] = useState('<main><h1>Notes</h1><p>Draft');
  const parsed = useMemo(() => parseHtmlSubset(source), [source]);
  return (
    <LabFrame
      title="HTML parsing explorer"
      objective="Tokenize a small HTML subset and recover from an unclosed tag."
      scenario="The teaching parser builds a tree from the supplied markup. It is not a browser HTML parser."
      expected="Unclosed tags are closed at the end of input and reported."
      failure="A stray close tag is ignored and recorded."
      status={flattenHtml(parsed.tree).join(' | ') + (parsed.recovered.length ? ` Recovery: ${parsed.recovered.join(' ')}` : '')}
      onReset={() => setSource('<main><h1>Notes</h1><p>Draft')}
    >
      <label className="flex flex-col gap-1">
        HTML input
        <textarea className="min-h-20 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2" value={source} onChange={(event) => setSource(event.target.value)} />
      </label>
      <Button size="sm" onClick={onComplete}>Record parse</Button>
      <Button size="sm" variant="secondary" onClick={() => setSource('<p>Broken</span>')}>Use stray close tag</Button>
    </LabFrame>
  );
}

function CascadeLab({ onComplete }: { onComplete: () => void }) {
  const [selector, setSelector] = useState('.card title');
  const rules = [
    { selector: 'h1', important: false, order: 1 },
    { selector: '.card h1', important: false, order: 2 },
    { selector: '#hero h1', important: false, order: 3 },
  ];
  const winner = winningRule(rules);
  const spec = specificity(selector);
  return (
    <LabFrame
      title="CSS cascade and specificity"
      objective="Compare specificity and source order for a teaching rule set."
      scenario="Three rules target a heading. The laboratory computes a winner from specificity and order."
      expected="#hero h1 wins because an id outranks classes and types."
      failure="A later low-specificity rule does not beat an earlier id selector."
      status={`Input ${selector} has specificity ${spec.ids},${spec.classes},${spec.types}. Winner: ${winner?.selector ?? 'none'}.`}
      onReset={() => setSelector('.card title')}
    >
      <label className="flex flex-col gap-1">
        Selector
        <input className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2" value={selector} onChange={(event) => setSelector(event.target.value)} />
      </label>
      <Button size="sm" onClick={onComplete}>Record cascade</Button>
    </LabFrame>
  );
}

function BoxLab({ onComplete }: { onComplete: () => void }) {
  const [sizing, setSizing] = useState<'content-box' | 'border-box'>('content-box');
  const box = usedBox({ width: 200, padding: 16, border: 2, margin: 8, sizing });
  return (
    <LabFrame
      title="Box model visualizer"
      objective="Compare content-box and border-box for the same declared width."
      scenario="Width 200, padding 16, border 2, margin 8. Numbers are teaching values, not a measured layout."
      expected="content-box grows the border box. border-box keeps the declared width."
      failure="Ignoring padding makes a row overflow its parent."
      status={`${sizing}: content ${box.content}px, border box ${box.borderBox}px, margin box ${box.marginBox}px.`}
      onReset={() => setSizing('content-box')}
    >
      <Button size="sm" variant={sizing === 'content-box' ? 'primary' : 'secondary'} onClick={() => setSizing('content-box')}>content-box</Button>
      <Button size="sm" variant={sizing === 'border-box' ? 'primary' : 'secondary'} onClick={() => setSizing('border-box')}>border-box</Button>
      <Button size="sm" onClick={onComplete}>Record box</Button>
    </LabFrame>
  );
}

function FlexLab({ onComplete }: { onComplete: () => void }) {
  const [wrap, setWrap] = useState(false);
  const layout = flexLayout({ direction: 'row', justify: 'between', wrap, itemCount: 5, container: 320, itemSize: 80 });
  return (
    <LabFrame
      title="Flexbox layout workbench"
      objective="See how wrap changes overflow on a one-dimensional row."
      scenario="Five items of 80px in a 320px teaching container."
      expected="Without wrap the row overflows. With wrap it uses more than one line."
      failure="A flex item that cannot shrink keeps the overflow."
      status={`${layout.axis}. Lines ${layout.lines}. Overflow ${layout.overflow ? 'yes' : 'no'}. Free space ${layout.freeSpace}px.`}
      onReset={() => setWrap(false)}
    >
      <Button size="sm" onClick={() => setWrap((value) => !value)}>{wrap ? 'Disable wrap' : 'Enable wrap'}</Button>
      <Button size="sm" onClick={onComplete}>Record flex</Button>
    </LabFrame>
  );
}

function GridLab({ onComplete }: { onComplete: () => void }) {
  const [span, setSpan] = useState(1);
  const layout = gridLayout({ columns: 3, rows: 2, items: 5, span });
  return (
    <LabFrame
      title="CSS Grid workbench"
      objective="Place items on a 3 by 2 teaching grid and change column span."
      scenario="Five items on a six-cell grid."
      expected="Span 1 places all five items. Span 3 overflows the grid."
      failure="A span larger than the column count cannot place every item."
      status={`Placed ${layout.placed} cells. Overflow ${layout.overflow ? 'yes' : 'no'}.`}
      onReset={() => setSpan(1)}
    >
      <Button size="sm" onClick={() => setSpan(1)}>Span 1</Button>
      <Button size="sm" onClick={() => setSpan(3)}>Span 3</Button>
      <Button size="sm" onClick={onComplete}>Record grid</Button>
    </LabFrame>
  );
}

function ContextLab({ onComplete }: { onComplete: () => void }) {
  const [stack, setStack] = useState<ExecContext[]>([{ name: 'global', bindings: { page: 'notes' } }]);
  return (
    <LabFrame
      title="JavaScript execution context"
      objective="Push and pop teaching execution contexts."
      scenario="A global context can call renderNotes."
      expected="The top context is the current function."
      failure="Popping past global is ignored."
      status={stack.map((item) => item.name).join(' > ')}
      onReset={() => setStack([{ name: 'global', bindings: { page: 'notes' } }])}
    >
      <Button size="sm" onClick={() => setStack((current) => pushContext(current, 'renderNotes', { count: '3' }))}>Call renderNotes</Button>
      <Button size="sm" variant="secondary" onClick={() => setStack((current) => popContext(current))}>Return</Button>
      <Button size="sm" onClick={onComplete}>Record context</Button>
    </LabFrame>
  );
}

function StackLab({ onComplete }: { onComplete: () => void }) {
  const [stack, setStack] = useState<string[]>(['main']);
  const [overflow, setOverflow] = useState(false);
  return (
    <LabFrame
      title="Call stack visualizer"
      objective="Call and return teaching frames until the bounded stack overflows."
      scenario="The teaching stack holds at most six frames."
      expected="Return removes the top frame."
      failure="A seventh call reports overflow and leaves the stack unchanged."
      status={`${stack.join(' > ') || 'empty'}${overflow ? '. Stack overflow in the teaching model.' : ''}`}
      onReset={() => { setStack(['main']); setOverflow(false); }}
    >
      <Button size="sm" onClick={() => { const next = callStackStep(stack, 'call', 'render'); setStack(next.stack); setOverflow(next.overflow); }}>Call render</Button>
      <Button size="sm" variant="secondary" onClick={() => { const next = callStackStep(stack, 'return'); setStack(next.stack); setOverflow(false); }}>Return</Button>
      <Button size="sm" onClick={onComplete}>Record stack</Button>
    </LabFrame>
  );
}

function EventLoopLab({ onComplete }: { onComplete: () => void }) {
  const [state, setState] = useState(emptyEventLoop);
  return (
    <LabFrame
      title="Event loop simulator"
      objective="Queue sync work, a microtask, and a macrotask, then drain the loop."
      scenario="The teaching loop always drains microtasks before the next macrotask."
      expected="Microtask output appears before the timer callback."
      failure="A never-ending microtask chain would starve rendering. This model drains a finite queue."
      status={state.log.at(-1) ?? 'Call stack is empty.'}
      onReset={() => setState(emptyEventLoop())}
    >
      <Button size="sm" onClick={() => setState((current) => queueEventWork(current, 'sync', 'render'))}>Run sync</Button>
      <Button size="sm" onClick={() => setState((current) => queueEventWork(current, 'micro', 'promise'))}>Queue microtask</Button>
      <Button size="sm" onClick={() => setState((current) => queueEventWork(current, 'macro', 'timer'))}>Queue macrotask</Button>
      <Button size="sm" onClick={() => setState((current) => drainEventLoop(current))}>Drain loop</Button>
      <Button size="sm" onClick={onComplete}>Record loop</Button>
    </LabFrame>
  );
}

function PromiseLab({ onComplete }: { onComplete: () => void }) {
  const [order, setOrder] = useState(schedulePromises(['sync', 'timeout', 'then']));
  return (
    <LabFrame
      title="Promise scheduling simulator"
      objective="Show that Promise reactions run before a timer callback."
      scenario="The teaching schedule is sync, then timeout queued, then a Promise reaction."
      expected="sync, then, timeout."
      failure="Treating a zero-delay timer as earlier than a Promise is wrong."
      status={order.join(', ')}
      onReset={() => setOrder(schedulePromises(['sync', 'timeout', 'then']))}
    >
      <Button size="sm" onClick={() => setOrder(schedulePromises(['then', 'sync', 'timeout']))}>Queue Promise first</Button>
      <Button size="sm" onClick={onComplete}>Record schedule</Button>
    </LabFrame>
  );
}

function ClosureLab({ onComplete }: { onComplete: () => void }) {
  const [sees, setSees] = useState(true);
  const result = readClosure('count', sees);
  return (
    <LabFrame
      title="Closure and scope explorer"
      objective="Show that an inner function reads a lexical binding."
      scenario="An outer function returns an inner reader of count."
      expected="The closure still reads count after the outer return."
      failure="If the inner function cannot see the binding, the read fails."
      status={result.detail}
      onReset={() => setSees(true)}
    >
      <Button size="sm" onClick={() => setSees(true)}>Inner sees outer</Button>
      <Button size="sm" variant="secondary" onClick={() => setSees(false)}>Break the binding</Button>
      <Button size="sm" onClick={onComplete}>Record closure</Button>
    </LabFrame>
  );
}

function GcLab({ onComplete }: { onComplete: () => void }) {
  const [rooted, setRooted] = useState(true);
  const result = collectGarbage({
    roots: rooted ? ['app'] : [],
    objects: { app: ['view'], view: ['node'], leak: ['node'], orphan: [] },
  });
  return (
    <LabFrame
      title="Garbage collection simulator"
      objective="Mark reachable teaching objects and sweep the rest."
      scenario="app reaches view and node. leak and orphan are unreachable unless rooted."
      expected="Unreachable objects are swept."
      failure="A forgotten root keeps a leak alive."
      status={`Live: ${result.live.join(', ') || 'none'}. Swept: ${result.swept.join(', ') || 'none'}.`}
      onReset={() => setRooted(true)}
    >
      <Button size="sm" onClick={() => setRooted(true)}>Keep app root</Button>
      <Button size="sm" variant="secondary" onClick={() => setRooted(false)}>Drop roots</Button>
      <Button size="sm" onClick={onComplete}>Record collection</Button>
    </LabFrame>
  );
}

function DomLab({ onComplete }: { onComplete: () => void }) {
  const defaultSource = '<article><h2>Cache</h2><p>Fresh</p></article>';
  const [source, setSource] = useState(defaultSource);
  const parsed = useMemo(() => parseHtmlSubset(source), [source]);
  return (
    <LabFrame
      title="DOM construction explorer"
      objective="Turn teaching HTML into a DOM-like tree."
      scenario="The same subset parser used by the HTML laboratory builds this tree."
      expected="article contains h2 and p."
      failure="Broken markup still produces a recovered tree."
      status={flattenHtml(parsed.tree).join(' | ') + (parsed.recovered.length ? ` Recovery: ${parsed.recovered.join(' ')}` : '')}
      onReset={() => setSource(defaultSource)}
    >
      <Button size="sm" variant="secondary" onClick={() => setSource('<article><h2>Cache<p>Fresh')}>Use broken markup</Button>
      <Button size="sm" onClick={onComplete}>Record DOM</Button>
    </LabFrame>
  );
}

function CssomLab({ onComplete }: { onComplete: () => void }) {
  const [missing, setMissing] = useState(false);
  const rules = missing
    ? buildCssom([])
    : buildCssom([
        { selector: 'p', property: 'color', value: 'black' },
        { selector: '.note', property: 'color', value: 'navy' },
      ]);
  return (
    <LabFrame
      title="CSSOM construction explorer"
      objective="Turn stylesheet rules into a teaching CSSOM list."
      scenario="Two color rules are recorded with specificity."
      expected=".note outranks p for a matching note."
      failure="A missing stylesheet leaves default style only."
      status={rules.length ? rules.map((rule) => `${rule.selector} ${rule.property}:${rule.value}`).join(' | ') : 'No stylesheet rules. Default style remains.'}
      onReset={() => setMissing(false)}
    >
      <Button size="sm" variant="secondary" onClick={() => setMissing(true)}>Drop stylesheet</Button>
      <Button size="sm" onClick={onComplete}>Record CSSOM</Button>
    </LabFrame>
  );
}

const PIPELINE_NOTES: Record<PipelineStage, string> = {
  bytes: 'HTML, CSS, and other resources arrive as bytes. Parsing has not started.',
  dom: 'The HTML parser builds the DOM. Script can still block later parsing.',
  cssom: 'CSS becomes the CSSOM. Style calculation needs these rules.',
  style: 'Selectors match and computed values are attached to nodes.',
  layout: 'The browser computes size and position. Geometry reads can force this stage.',
  paint: 'Drawing commands are recorded. Rasterization turns those commands into bitmaps.',
  composite: 'Layers are assembled into a frame. Transform and opacity can often stay here.',
};

function PipelineLab({ onComplete }: { onComplete: () => void }) {
  const [stage, setStage] = useState<PipelineStage>('bytes');
  return (
    <LabFrame
      title="Browser rendering pipeline"
      objective="Advance a labeled pipeline from bytes to composite."
      scenario="HTML, CSS, and images arrive as bytes in this teaching model."
      expected="The stages are bytes, DOM, CSSOM, style, layout, paint, composite."
      failure="Skipping style leaves layout without computed values."
      status={`Current stage: ${stage}. ${PIPELINE_NOTES[stage]}`}
      onReset={() => setStage('bytes')}
    >
      <Button size="sm" onClick={() => setStage((current) => advancePipeline(current))}>Advance pipeline</Button>
      <Button size="sm" onClick={onComplete}>Record pipeline</Button>
    </LabFrame>
  );
}

function ReflowLab({ onComplete }: { onComplete: () => void }) {
  const [property, setProperty] = useState('width');
  const change = classifyStyleChange(property);
  return (
    <LabFrame
      title="Reflow and repaint explorer"
      objective="Classify a property change as layout, paint, or composite."
      scenario="Three teaching properties: width, color, transform."
      expected="transform can stay on the compositor. width forces layout."
      failure="Reading layout after each width write causes thrashing."
      status={`${property}: ${change.work}. ${change.reason}`}
      onReset={() => setProperty('width')}
    >
      <Button size="sm" onClick={() => setProperty('width')}>width</Button>
      <Button size="sm" onClick={() => setProperty('color')}>color</Button>
      <Button size="sm" onClick={() => setProperty('transform')}>transform</Button>
      <Button size="sm" onClick={onComplete}>Record change</Button>
    </LabFrame>
  );
}

function NetworkLab({ onComplete }: { onComplete: () => void }) {
  const [stage, setStage] = useState<NetworkStage>('url');
  const [cacheHit, setCacheHit] = useState(false);
  return (
    <LabFrame
      title="Browser networking lifecycle"
      objective="Advance a labeled request from URL to parse."
      scenario="No DNS query or socket leaves this laboratory."
      expected="A cache hit can skip DNS, connection, TLS, and the network request."
      failure="A miss still needs connection work in the teaching path."
      status={`Stage ${stage}. Cache hit ${cacheHit ? 'yes' : 'no'}.`}
      onReset={() => { setStage('url'); setCacheHit(false); }}
    >
      <Button size="sm" onClick={() => setCacheHit((value) => !value)}>{cacheHit ? 'Use cache miss' : 'Use cache hit'}</Button>
      <Button size="sm" onClick={() => setStage((current) => advanceNetwork(current, cacheHit).stage)}>Advance request</Button>
      <Button size="sm" onClick={onComplete}>Record network</Button>
    </LabFrame>
  );
}

function CorsLab({ onComplete }: { onComplete: () => void }) {
  const [allow, setAllow] = useState('https://app.example');
  const result = decideCors({
    pageOrigin: 'https://app.example',
    requestOrigin: 'https://api.example',
    method: 'GET',
    allowOrigin: allow,
    credentials: true,
    allowCredentials: true,
  });
  return (
    <LabFrame
      title="CORS decision simulator"
      objective="Decide a credentialed cross-origin GET from teaching headers."
      scenario="The page origin is https://app.example. The API origin is https://api.example."
      expected="A matching allow origin with credentials can pass."
      failure="A wildcard origin fails a credentialed request."
      status={result.detail}
      onReset={() => setAllow('https://app.example')}
    >
      <Button size="sm" onClick={() => setAllow('https://app.example')}>Allow page origin</Button>
      <Button size="sm" variant="secondary" onClick={() => setAllow('*')}>Use wildcard</Button>
      <Button size="sm" onClick={onComplete}>Record CORS</Button>
    </LabFrame>
  );
}

function CacheLab({ onComplete }: { onComplete: () => void }) {
  const [age, setAge] = useState(10);
  const result = httpCacheDecision({ maxAge: 60, age, etagMatch: true, noStore: false });
  return (
    <LabFrame
      title="HTTP caching workbench"
      objective="Apply freshness and validator rules to a teaching response."
      scenario="max-age is 60 seconds. The ETag matches when the cache is stale."
      expected="A young response is fresh. A stale matching validator can revalidate."
      failure="no-store skips the cache entirely."
      status={result.detail}
      onReset={() => setAge(10)}
    >
      <Button size="sm" onClick={() => setAge(10)}>Fresh age</Button>
      <Button size="sm" onClick={() => setAge(90)}>Stale age</Button>
      <Button size="sm" onClick={onComplete}>Record cache</Button>
    </LabFrame>
  );
}

function ReconcileLab({ onComplete }: { onComplete: () => void }) {
  const [after, setAfter] = useState(['a', 'b', 'c']);
  const diff = reconcileChildren(['a', 'b', 'c'], after);
  return (
    <LabFrame
      title="React reconciliation explorer"
      objective="Diff two keyed child lists."
      scenario="The first list is a, b, c."
      expected="Reordering keeps keys and reports moves. Removing a key reports a removal."
      failure="Index keys hide the move and reuse the wrong row state."
      status={`Kept ${diff.kept.join(', ') || 'none'}. Added ${diff.added.join(', ') || 'none'}. Removed ${diff.removed.join(', ') || 'none'}. Moved ${diff.moved.join(', ') || 'none'}.`}
      onReset={() => setAfter(['a', 'b', 'c'])}
    >
      <Button size="sm" onClick={() => setAfter(['c', 'a', 'b'])}>Reorder</Button>
      <Button size="sm" onClick={() => setAfter(['a', 'c', 'd'])}>Replace b</Button>
      <Button size="sm" onClick={onComplete}>Record reconcile</Button>
    </LabFrame>
  );
}

function StateLab({ onComplete }: { onComplete: () => void }) {
  const [owner, setOwner] = useState<StateOwner>('local');
  const result = stateFlow(owner, 2);
  return (
    <LabFrame
      title="Component state flow"
      objective="Compare local, lifted, URL, and server ownership for two screens."
      scenario="List and detail both need the same record title."
      expected="Lifted or URL state keeps one source of truth."
      failure="Local copies diverge after one screen edits the title."
      status={result.detail}
      onReset={() => setOwner('local')}
    >
      {(['local', 'lifted', 'url', 'server'] as const).map((item) => (
        <Button key={item} size="sm" variant={owner === item ? 'primary' : 'secondary'} onClick={() => setOwner(item)}>{item}</Button>
      ))}
      <Button size="sm" onClick={onComplete}>Record state</Button>
    </LabFrame>
  );
}

function ArchitectureLab({ onComplete }: { onComplete: () => void }) {
  const [style, setStyle] = useState<'csr' | 'ssr' | 'ssg' | 'islands'>('csr');
  return (
    <LabFrame
      title="Frontend architecture comparison"
      objective="Compare client, server, static, and island rendering."
      scenario="The same product can choose a different first-response strategy."
      expected="Each style names a first HTML and JavaScript cost."
      failure="Choosing CSR by default can delay the first useful paint."
      status={compareArchitecture(style)}
      onReset={() => setStyle('csr')}
    >
      {(['csr', 'ssr', 'ssg', 'islands'] as const).map((item) => (
        <Button key={item} size="sm" variant={style === item ? 'primary' : 'secondary'} onClick={() => setStyle(item)}>{item}</Button>
      ))}
      <Button size="sm" onClick={onComplete}>Record architecture</Button>
    </LabFrame>
  );
}

function BundleLab({ onComplete }: { onComplete: () => void }) {
  const [dropUnused, setDropUnused] = useState(false);
  const result = analyzeBundle([
    { name: 'app', kb: 40, used: true },
    { name: 'chart', kb: 80, used: !dropUnused },
    { name: 'editor', kb: 120, used: false },
  ]);
  return (
    <LabFrame
      title="Bundle size analysis"
      objective="Sum teaching module sizes and drop unused modules."
      scenario="Sizes are educational fixtures, not a production bundle report."
      expected="Unused editor bytes stay out of the shipped total."
      failure="Importing an unused chart keeps its bytes."
      status={`Shipped ${result.shippedKb} kB. Dropped ${result.droppedKb} kB.`}
      onReset={() => setDropUnused(false)}
    >
      <Button size="sm" onClick={() => setDropUnused(true)}>Tree-shake unused chart</Button>
      <Button size="sm" onClick={onComplete}>Record bundle</Button>
    </LabFrame>
  );
}

function CwvLab({ onComplete }: { onComplete: () => void }) {
  const [lcp, setLcp] = useState(1800);
  const [inp, setInp] = useState(180);
  const [cls, setCls] = useState(0.05);
  const result = diagnoseCwv({ lcpMs: lcp, inpMs: inp, cls });
  return (
    <LabFrame
      title="Core Web Vitals diagnostic"
      objective="Classify learner-supplied LCP, INP, and CLS numbers."
      scenario="The numbers are typed teaching inputs. They are not a live measurement."
      expected="LCP at or below 2500 ms, INP at or below 200 ms, and CLS at or below 0.1 are classified good in this model."
      failure="A fabricated Lighthouse score is not accepted as evidence."
      status={`LCP ${lcp} ms is ${result.lcp}. INP ${inp} ms is ${result.inp}. CLS ${cls} is ${result.cls}. ${result.note}`}
      onReset={() => {
        setLcp(1800);
        setInp(180);
        setCls(0.05);
      }}
    >
      <Button size="sm" onClick={() => setLcp(1800)}>LCP 1800</Button>
      <Button size="sm" onClick={() => setLcp(4200)}>LCP 4200</Button>
      <Button size="sm" onClick={() => setInp(180)}>INP 180</Button>
      <Button size="sm" onClick={() => setInp(420)}>INP 420</Button>
      <Button size="sm" onClick={() => setCls(0.05)}>CLS 0.05</Button>
      <Button size="sm" onClick={() => setCls(0.3)}>CLS 0.30</Button>
      <Button size="sm" onClick={onComplete}>Record vitals</Button>
    </LabFrame>
  );
}

function ProfileLab({ onComplete }: { onComplete: () => void }) {
  const [tasks, setTasks] = useState([12, 18, 40]);
  const result = profileTasks(tasks);
  return (
    <LabFrame
      title="JavaScript performance profile"
      objective="Count teaching tasks longer than 50 milliseconds."
      scenario="The task list is a fixture. It is not a CPU profile from this browser."
      expected="A 90 ms task is a long task."
      failure="Many short tasks can still add up, but this model flags only tasks over 50 ms."
      status={`Long tasks ${result.longTasks}. Longest ${result.longest} ms. Blocking ${result.blocked} ms.`}
      onReset={() => setTasks([12, 18, 40])}
    >
      <Button size="sm" onClick={() => setTasks([12, 90, 40])}>Add long task</Button>
      <Button size="sm" onClick={onComplete}>Record profile</Button>
    </LabFrame>
  );
}

function A11yLab({ onComplete }: { onComplete: () => void }) {
  const [labeled, setLabeled] = useState(false);
  const result = auditAccessibility({
    hasLabel: labeled,
    hasAlt: true,
    contrastRatio: 5,
    keyboardReachable: true,
    reducedMotion: true,
  });
  return (
    <LabFrame
      title="Accessibility audit workbench"
      objective="Audit a teaching control for name, alternative text, contrast, keyboard, and motion."
      scenario="The form starts without a label."
      expected="Adding a label clears the name issue."
      failure="A placeholder is not an accessible name."
      status={result.passed ? 'Audit passed the teaching checks.' : result.issues.join(' ')}
      onReset={() => setLabeled(false)}
    >
      <Button size="sm" onClick={() => setLabeled(true)}>Add label</Button>
      <Button size="sm" onClick={onComplete}>Record audit</Button>
    </LabFrame>
  );
}

function SwLab({ onComplete }: { onComplete: () => void }) {
  const [stage, setStage] = useState<SwStage>('parsed');
  const [skip, setSkip] = useState(false);
  return (
    <LabFrame
      title="Service Worker lifecycle"
      objective="Advance a teaching worker through install and activate."
      scenario="No real service worker is registered by this laboratory."
      expected="An installed worker waits unless skipWaiting is set."
      failure="A waiting worker can leave old assets in control."
      status={`Stage ${stage}. skipWaiting ${skip ? 'on' : 'off'}.`}
      onReset={() => { setStage('parsed'); setSkip(false); }}
    >
      <Button size="sm" onClick={() => setSkip(true)}>Enable skipWaiting</Button>
      <Button size="sm" onClick={() => setStage((current) => advanceServiceWorker(current, skip))}>Advance worker</Button>
      <Button size="sm" onClick={onComplete}>Record worker</Button>
    </LabFrame>
  );
}

function StrategyLab({ onComplete }: { onComplete: () => void }) {
  const [strategy, setStrategy] = useState<'cache-first' | 'network-first' | 'stale-while-revalidate'>('cache-first');
  const [online, setOnline] = useState(true);
  const result = cacheStrategy(strategy, online, true);
  return (
    <LabFrame
      title="Cache strategy comparison"
      objective="Compare cache-first, network-first, and stale-while-revalidate."
      scenario="A cached teaching response exists. Online state can be toggled."
      expected="Cache first returns the cache when an entry exists."
      failure="Network first with no cache and no network fails closed."
      status={result.detail}
      onReset={() => { setStrategy('cache-first'); setOnline(true); }}
    >
      {(['cache-first', 'network-first', 'stale-while-revalidate'] as const).map((item) => (
        <Button key={item} size="sm" variant={strategy === item ? 'primary' : 'secondary'} onClick={() => setStrategy(item)}>{item}</Button>
      ))}
      <Button size="sm" variant="secondary" onClick={() => setOnline((value) => !value)}>{online ? 'Go offline' : 'Go online'}</Button>
      <Button size="sm" onClick={onComplete}>Record strategy</Button>
    </LabFrame>
  );
}

function WorkerLab({ onComplete }: { onComplete: () => void }) {
  const [busy, setBusy] = useState(false);
  const result = workerExchange('sort-rows', busy);
  return (
    <LabFrame
      title="Web Worker communication"
      objective="Post a teaching message to a worker and read the reply."
      scenario="The model uses messages. It does not start a real Worker thread."
      expected="An idle worker replies. A busy worker queues the message."
      failure="An empty message stays idle."
      status={result.detail}
      onReset={() => setBusy(false)}
    >
      <Button size="sm" onClick={() => setBusy(false)}>Worker idle</Button>
      <Button size="sm" onClick={() => setBusy(true)}>Worker busy</Button>
      <Button size="sm" onClick={onComplete}>Record message</Button>
    </LabFrame>
  );
}

function ThreatLab({ onComplete }: { onComplete: () => void }) {
  const [kind, setKind] = useState<'xss-text' | 'xss-html' | 'csrf' | 'clickjack'>('xss-text');
  const result = exploreThreat(kind);
  return (
    <LabFrame
      title="Frontend security threat explorer"
      objective="Compare safe text rendering with unsafe HTML, CSRF, and clickjacking in a controlled example."
      scenario="The payload is a teaching string. No live website is tested."
      expected="Text rendering keeps the payload inert."
      failure="Inserting untrusted HTML as markup is unsafe."
      status={result.detail}
      onReset={() => setKind('xss-text')}
    >
      {(['xss-text', 'xss-html', 'csrf', 'clickjack'] as const).map((item) => (
        <Button key={item} size="sm" variant={kind === item ? 'primary' : 'secondary'} onClick={() => setKind(item)}>{item}</Button>
      ))}
      <Button size="sm" onClick={onComplete}>Record threat</Button>
    </LabFrame>
  );
}

function StorageLab({ onComplete }: { onComplete: () => void }) {
  const [place, setPlace] = useState<'cookie' | 'local' | 'session' | 'indexeddb'>('cookie');
  return (
    <LabFrame
      title="Browser storage explorer"
      objective="Compare cookie, localStorage, sessionStorage, and IndexedDB properties."
      scenario="The laboratory describes storage rules. It does not write a secret."
      expected="HttpOnly cookies are not readable from page script."
      failure="A long-lived token in localStorage is readable by XSS."
      status={inspectStorage(place)}
      onReset={() => setPlace('cookie')}
    >
      {(['cookie', 'local', 'session', 'indexeddb'] as const).map((item) => (
        <Button key={item} size="sm" variant={place === item ? 'primary' : 'secondary'} onClick={() => setPlace(item)}>{item}</Button>
      ))}
      <Button size="sm" onClick={onComplete}>Record storage</Button>
    </LabFrame>
  );
}

function PathsSection({ onOpenLesson }: { onOpenLesson: (lessonId: string) => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Learning paths</h2>
      {FRONTEND_PATHS.map((path) => (
        <article key={path.id} className="mt-3">
          <h3 className="font-semibold">{path.title}</h3>
          <div className="mt-2 flex flex-wrap gap-2">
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
      {FRONTEND_CHALLENGES.map((challenge) => (
        <article key={challenge.id} className="mt-3">
          <h3 className="font-semibold">{challenge.title}</h3>
          <p>{challenge.requirements.join(' ')}</p>
          <p className="text-[var(--text-secondary)]">Acceptance: {challenge.evaluation.join(' ')}</p>
        </article>
      ))}
      <p className="mt-3 text-[var(--text-secondary)]">{FRONTEND_LABS.length} laboratories are listed on this route.</p>
    </section>
  );
}

function SourcesSection({ onOpenCase, onOpenStudio }: { onOpenCase: (caseId: string) => void; onOpenStudio: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Cases and studio</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-frontend-dashboard-render-hypothetical')}>Dashboard rendering case</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-frontend-bundle-optimization-hypothetical')}>Bundle optimization case</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-frontend-offline-pwa-hypothetical')}>Offline PWA case</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-frontend-legacy-migration-hypothetical')}>Legacy migration case</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-frontend-react-teams-hypothetical')}>React teams case</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-frontend-component-system-hypothetical')}>Component system case</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-frontend-memory-leak-hypothetical')}>Memory leak case</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-frontend-accessibility-repair-hypothetical')}>Accessibility repair case</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-frontend-production-render-hypothetical')}>Production render case</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-frontend-security-hypothetical')}>Frontend security case</Button>
        <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Studio</Button>
      </div>
    </section>
  );
}
