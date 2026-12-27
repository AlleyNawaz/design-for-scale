import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DEFAULT_MUTATION_SUITE,
  TESTING_CHALLENGES,
  TESTING_COURSE_MODULES,
  TESTING_ENGINEERING_SIMULATION_LABEL,
  TESTING_JOURNEY,
  TESTING_LESSON_LINKS,
  TESTING_PATHS,
  WEAK_MUTATION_SUITE,
  applyDistFault,
  auditSampleInterface,
  buildTestStrategy,
  classifyRegistration,
  createDistLab,
  createPaymentDouble,
  diagnoseFlake,
  explainDouble,
  generateRegistrationScenarios,
  handleMockApi,
  loadTestingEngineeringProgress,
  masteryFromTestingEngineering,
  measureCoverage,
  passwordBoundaries,
  processDistMessage,
  recoverDistLab,
  resetFlakySharedState,
  resetMockApi,
  runFlakyScenario,
  runMutationLab,
  runUnitCase,
  saveTestingEngineeringProgress,
  shippingDecisionTable,
  simulateEducationalLoad,
  type DistFault,
  type DoubleKind,
  type FlakeCause,
  type ScoreImplementation,
  type TestingEngineeringProgress,
} from '@/domain/testing-engineering';

const SECTIONS = [
  'Learn',
  'Design',
  'Unit',
  'Doubles',
  'API',
  'Coverage',
  'Mutation',
  'Flaky',
  'Load',
  'Distributed',
  'Accessibility',
  'Strategy',
  'Paths',
  'Interview',
  'Sources',
] as const;

type Section = (typeof SECTIONS)[number];

function markLab(progress: TestingEngineeringProgress, id: string): TestingEngineeringProgress {
  return progress.completedLabIds.includes(id) ? progress : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function TestingEngineeringView({
  onOpenLesson,
  onOpenCase,
  onOpenStudio,
  onOpenTestingLabs,
  onOpenDatabase,
  onOpenDistributed,
  onOpenSre,
  onOpenSecurity,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenTestingLabs: () => void;
  onOpenDatabase: () => void;
  onOpenDistributed: () => void;
  onOpenSre: () => void;
  onOpenSecurity: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [progress, setProgress] = useState<TestingEngineeringProgress>(() => loadTestingEngineeringProgress());
  const mastery = masteryFromTestingEngineering(progress);
  const persist = (next: TestingEngineeringProgress) => {
    setProgress(next);
    saveTestingEngineeringProgress(next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Software testing engineering</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Design tests, inspect failures, and build quality gates. {TESTING_ENGINEERING_SIMULATION_LABEL}
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Software testing sections">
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
              onOpenCase={onOpenCase}
              onOpenStudio={onOpenStudio}
              onOpenTestingLabs={onOpenTestingLabs}
              onOpenDatabase={onOpenDatabase}
              onOpenDistributed={onOpenDistributed}
              onOpenSre={onOpenSre}
              onOpenSecurity={onOpenSecurity}
              onOpenNotes={onOpenNotes}
              onOpenCurriculum={onOpenCurriculum}
            />
          ) : null}
          {section === 'Design' ? <DesignLab onComplete={() => persist({ ...markLab(progress, 'design'), designCompleted: true })} /> : null}
          {section === 'Unit' ? <UnitLab onComplete={() => persist({ ...markLab(progress, 'unit'), unitCompleted: true })} /> : null}
          {section === 'Doubles' ? <DoublesLab onComplete={() => persist({ ...markLab(progress, 'doubles'), doublesCompleted: true })} /> : null}
          {section === 'API' ? <ApiLab onComplete={() => persist({ ...markLab(progress, 'api'), apiCompleted: true })} /> : null}
          {section === 'Coverage' ? <CoverageLab onComplete={() => persist({ ...markLab(progress, 'coverage'), coverageCompleted: true })} /> : null}
          {section === 'Mutation' ? <MutationLab onComplete={() => persist({ ...markLab(progress, 'mutation'), mutationCompleted: true })} /> : null}
          {section === 'Flaky' ? <FlakyLab onComplete={() => persist({ ...markLab(progress, 'flaky'), flakyCompleted: true })} /> : null}
          {section === 'Load' ? <LoadLab onComplete={() => persist({ ...markLab(progress, 'load'), loadCompleted: true })} /> : null}
          {section === 'Distributed' ? <DistributedLab onComplete={() => persist({ ...markLab(progress, 'distributed'), distributedCompleted: true })} /> : null}
          {section === 'Accessibility' ? <A11yLab onComplete={() => persist({ ...markLab(progress, 'a11y'), a11yCompleted: true })} /> : null}
          {section === 'Strategy' ? <StrategyLab onComplete={() => persist({ ...markLab(progress, 'strategy'), strategyCompleted: true })} /> : null}
          {section === 'Paths' ? <PathsSection onOpenLesson={onOpenLesson} /> : null}
          {section === 'Interview' ? <InterviewSection onOpenInterviews={onOpenInterviews} /> : null}
          {section === 'Sources' ? <SourcesSection onOpenCase={onOpenCase} onOpenStudio={onOpenStudio} /> : null}
        </div>
      </div>
    </div>
  );
}

function LearnSection(props: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenTestingLabs: () => void;
  onOpenDatabase: () => void;
  onOpenDistributed: () => void;
  onOpenSre: () => void;
  onOpenSecurity: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
}) {
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Learning journey</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[var(--text-secondary)]">
          {TESTING_JOURNEY.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
        <p className="mt-3 text-[var(--text-secondary)]">{TESTING_ENGINEERING_SIMULATION_LABEL}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={props.onOpenTestingLabs}>Open the existing Step 19 testing labs</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenCurriculum}>Open the Step 19 testing catalogue</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenDatabase}>Open database engineering</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenDistributed}>Open distributed systems</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenSre}>Open SRE</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenSecurity}>Open security engineering</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenStudio}>Open Project Studio</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenNotes}>Open notes</Button>
          <Button size="sm" variant="secondary" onClick={() => props.onOpenCase('ecs-testing-unit-defect-hypothetical')}>Open a testing case</Button>
        </div>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Published lessons reused</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {TESTING_LESSON_LINKS.map((lesson) => (
            <Button key={lesson.id} size="sm" variant="secondary" onClick={() => props.onOpenLesson(lesson.id)}>
              {lesson.id}: {lesson.title}
            </Button>
          ))}
        </div>
      </section>
      {TESTING_COURSE_MODULES.map((module) => (
        <article key={module.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h2 className="text-base font-semibold">{module.title}</h2>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">Objectives: {module.objectives.join(' ')}</p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">Prerequisites: {module.prerequisites.join(', ')}</p>
          <p className="mt-2 text-[var(--text-secondary)]">{module.simple}</p>
          <p className="mt-2">{module.technical}</p>
          <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">
            {module.terms.map((term) => (
              <li key={term.term}><span className="font-medium text-[var(--text-primary)]">{term.term}.</span> {term.meaning}</li>
            ))}
          </ul>
          <p className="mt-2 text-xs">Diagram: {module.diagram.join(' -> ')}</p>
          <p className="mt-1 text-xs">Example: {module.example}</p>
          <p className="mt-1 font-mono text-xs whitespace-pre-wrap">{module.code}</p>
          <p className="mt-1 text-xs">Scenario: {module.useCase}</p>
          <p className="mt-1 text-xs">Steps: {module.steps.join(' ')}</p>
          <p className="mt-1 text-xs">When to use: {module.whenToUse}</p>
          <p className="mt-1 text-xs">When not to use: {module.whenNot}</p>
          <p className="mt-1 text-xs">How to validate: {module.validate}</p>
          <p className="mt-1 text-xs">Trade-off: {module.tradeoff}</p>
          <p className="mt-1 text-xs">Mistakes: {module.mistakes.join(' ')}</p>
          <p className="mt-1 text-xs">Exercise: {module.exercise}</p>
          <p className="mt-1 text-xs">Knowledge check: {module.assessment}</p>
          <p className="mt-1 text-xs">Interview: {module.interview}</p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">Further learning: {module.reading} {module.connections}</p>
        </article>
      ))}
    </>
  );
}

function DesignLab({ onComplete }: { onComplete: () => void }) {
  const [requirement, setRequirement] = useState('Users register with email and password.');
  const [email, setEmail] = useState('learner@example.test');
  const [password, setPassword] = useState('Correct1!');
  const [member, setMember] = useState(true);
  const [cart, setCart] = useState(120);
  const result = classifyRegistration({ email, password, confirm: password, existingEmails: ['taken@example.test'] });
  const scenarios = useMemo(() => generateRegistrationScenarios(requirement), [requirement]);
  const decision = shippingDecisionTable(member, cart);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Test case design workbench</h2>
      <p className="mt-2 text-[var(--text-secondary)]">Enter a requirement, inspect equivalence classes and password boundaries, and review a decision table. {TESTING_ENGINEERING_SIMULATION_LABEL}</p>
      <label className="mt-3 block text-xs">Requirement<textarea className="mt-1 w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2" value={requirement} onChange={(event) => setRequirement(event.target.value)} /></label>
      <ul className="mt-2 list-disc pl-5 text-xs">{scenarios.map((item) => <li key={item}>{item}</li>)}</ul>
      <p className="mt-2 text-xs">Password boundaries: {passwordBoundaries().join(', ')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <input aria-label="Registration email" className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={email} onChange={(event) => setEmail(event.target.value)} />
        <input aria-label="Registration password" className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={password} onChange={(event) => setPassword(event.target.value)} />
      </div>
      <p className="mt-2" role="status">Registration class: {result}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant={member ? 'primary' : 'secondary'} onClick={() => setMember((value) => !value)}>Member: {member ? 'yes' : 'no'}</Button>
        <Button size="sm" variant={cart === 120 ? 'primary' : 'secondary'} onClick={() => setCart(120)}>Cart 120</Button>
        <Button size="sm" variant={cart === 40 ? 'primary' : 'secondary'} onClick={() => setCart(40)}>Cart 40</Button>
      </div>
      <p className="mt-2 text-xs">Decision table: discount {decision.discountPct}% , free shipping {String(decision.freeShipping)}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record design lab</Button>
    </section>
  );
}

function UnitLab({ onComplete }: { onComplete: () => void }) {
  const [input, setInput] = useState(-1);
  const [expected, setExpected] = useState(0);
  const [implementation, setImplementation] = useState<ScoreImplementation>('correct');
  const outcome = runUnitCase({ input, expected, assertion: 'equals' }, implementation);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Unit testing playground</h2>
      <p className="mt-2 text-[var(--text-secondary)]">Choose an input, an expected result, and a controlled implementation of clampScore. This playground does not execute learner source code. {TESTING_ENGINEERING_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {[-1, 0, 50, 100, 101].map((value) => (
          <Button key={value} size="sm" variant={input === value ? 'primary' : 'secondary'} onClick={() => setInput(value)}>Input {value}</Button>
        ))}
        {[0, 50, 100].map((value) => (
          <Button key={value} size="sm" variant={expected === value ? 'primary' : 'secondary'} onClick={() => setExpected(value)}>Expected {value}</Button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {(['correct', 'missing_lower_bound', 'off_by_one_upper'] as const).map((item) => (
          <Button key={item} size="sm" variant={implementation === item ? 'primary' : 'secondary'} onClick={() => setImplementation(item)}>{item}</Button>
        ))}
      </div>
      <p className="mt-2" role="status">{outcome.passed ? 'Passed' : 'Failed'}: {outcome.message}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record unit lab</Button>
    </section>
  );
}

function DoublesLab({ onComplete }: { onComplete: () => void }) {
  const [kind, setKind] = useState<DoubleKind>('stub');
  const [fail, setFail] = useState(false);
  const [amount, setAmount] = useState(2500);
  const double = useMemo(() => createPaymentDouble(kind, fail), [kind, fail]);
  const [result, setResult] = useState<string>('No charge yet.');
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Mocking and dependency testing lab</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{explainDouble(kind)} {TESTING_ENGINEERING_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {(['real', 'stub', 'mock', 'spy', 'fake'] as const).map((item) => (
          <Button key={item} size="sm" variant={kind === item ? 'primary' : 'secondary'} onClick={() => setKind(item)}>{item}</Button>
        ))}
        <Button size="sm" variant={fail ? 'primary' : 'secondary'} onClick={() => setFail((value) => !value)}>Inject failure: {fail ? 'on' : 'off'}</Button>
        <Button size="sm" variant="secondary" onClick={() => setAmount(100)}>Amount 100</Button>
        <Button size="sm" variant="secondary" onClick={() => setAmount(2500)}>Amount 2500</Button>
      </div>
      <Button className="mt-3" size="sm" onClick={() => {
        const charged = double.charge({ amountCents: amount });
        setResult(`${charged.source} ok=${String(charged.ok)} id=${charged.chargeId ?? 'none'} calls=${charged.calls}`);
      }}>Charge</Button>
      <p className="mt-2" role="status">{result}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record doubles lab</Button>
    </section>
  );
}

function ApiLab({ onComplete }: { onComplete: () => void }) {
  const [log, setLog] = useState('No request yet.');
  const run = (label: string, request: Parameters<typeof handleMockApi>[0]) => {
    const response = handleMockApi(request);
    setLog(`${label}: ${response.status} ${JSON.stringify(response.body)}`);
  };
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">API testing laboratory</h2>
      <p className="mt-2 text-[var(--text-secondary)]">Requests stay inside a controlled mock API. External URLs are rejected. No API keys are required. {TESTING_ENGINEERING_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => { resetMockApi(); run('page 1', { method: 'GET', path: '/items', page: 1 }); }}>GET /items page 1</Button>
        <Button size="sm" variant="secondary" onClick={() => run('page 2', { method: 'GET', path: '/items', page: 2 })}>GET /items page 2</Button>
        <Button size="sm" variant="secondary" onClick={() => run('no token', { method: 'GET', path: '/secure' })}>GET /secure no token</Button>
        <Button size="sm" variant="secondary" onClick={() => run('bad token', { method: 'GET', path: '/secure', token: 'other' })}>GET /secure wrong token</Button>
        <Button size="sm" variant="secondary" onClick={() => run('good token', { method: 'GET', path: '/secure', token: 'learner-token' })}>GET /secure learner token</Button>
        <Button size="sm" variant="secondary" onClick={() => run('bad amount', { method: 'POST', path: '/payments', idempotencyKey: 'k-bad', body: { amountCents: -1 } })}>POST invalid amount</Button>
        <Button size="sm" variant="secondary" onClick={() => run('pay', { method: 'POST', path: '/payments', idempotencyKey: 'k1', body: { amountCents: 2500 } })}>POST payment</Button>
        <Button size="sm" variant="secondary" onClick={() => run('replay', { method: 'POST', path: '/payments', idempotencyKey: 'k1', body: { amountCents: 2500 } })}>Replay payment</Button>
        <Button size="sm" variant="secondary" onClick={() => run('timeout', { method: 'GET', path: '/items', timeoutMs: 10 })}>Timeout</Button>
        <Button size="sm" variant="secondary" onClick={() => run('external', { method: 'GET', path: 'https://example.com' })}>Blocked external URL</Button>
      </div>
      <p className="mt-2 font-mono text-xs" role="status">{log}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record API lab</Button>
    </section>
  );
}

function CoverageLab({ onComplete }: { onComplete: () => void }) {
  const [ages, setAges] = useState<number[]>([20]);
  const report = measureCoverage(ages);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Coverage explorer</h2>
      <p className="mt-2 text-[var(--text-secondary)]">Coverage is calculated from the sample classify function. {report.note}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setAges([20])}>Only adult</Button>
        <Button size="sm" variant="secondary" onClick={() => setAges([-1, 10, 20])}>Invalid, minor, adult</Button>
      </div>
      <p className="mt-2" role="status">Statements {report.statementPct}% , branches {report.branchPct}% , conditions {report.conditionPct}% , functions {report.functionPct}%</p>
      <p className="mt-1 text-xs">Uncovered branches: {report.uncoveredBranches.join(', ') || 'none'}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record coverage lab</Button>
    </section>
  );
}

function MutationLab({ onComplete }: { onComplete: () => void }) {
  const [weak, setWeak] = useState(true);
  const report = runMutationLab(weak ? WEAK_MUTATION_SUITE : DEFAULT_MUTATION_SUITE);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Mutation testing laboratory</h2>
      <p className="mt-2 text-[var(--text-secondary)]">The sample rule is total at least 10 and paid. Mutants change the comparison, drop validation, or reverse the result.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant={weak ? 'primary' : 'secondary'} onClick={() => setWeak(true)}>Weak suite</Button>
        <Button size="sm" variant={!weak ? 'primary' : 'secondary'} onClick={() => setWeak(false)}>Boundary suite</Button>
      </div>
      <p className="mt-2" role="status">Mutation score {report.mutationScorePct}%</p>
      <ul className="mt-2 list-disc pl-5 text-xs">{report.rows.map((row) => <li key={row.mutant}>{row.mutant}: {row.killed ? 'killed' : 'survived'}</li>)}</ul>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record mutation lab</Button>
    </section>
  );
}

function FlakyLab({ onComplete }: { onComplete: () => void }) {
  const [cause, setCause] = useState<FlakeCause>('timing');
  const [fixed, setFixed] = useState(false);
  const [attempt, setAttempt] = useState(1);
  const result = runFlakyScenario({ cause, fixed, seed: 52, attempt });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Flaky test simulator</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{diagnoseFlake(cause)} {TESTING_ENGINEERING_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {(['timing', 'shared_state', 'race', 'randomness', 'selector', 'external'] as const).map((item) => (
          <Button key={item} size="sm" variant={cause === item ? 'primary' : 'secondary'} onClick={() => { setCause(item); resetFlakySharedState(); setAttempt(1); }}>{item}</Button>
        ))}
        <Button size="sm" variant={fixed ? 'primary' : 'secondary'} onClick={() => setFixed((value) => !value)}>Fix applied: {fixed ? 'yes' : 'no'}</Button>
        <Button size="sm" variant="secondary" onClick={() => setAttempt((value) => value + 1)}>Next attempt</Button>
      </div>
      <p className="mt-2" role="status">Attempt {attempt}: {result.passed ? 'passed' : 'failed'}. {result.reason}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record flaky lab</Button>
    </section>
  );
}

function LoadLab({ onComplete }: { onComplete: () => void }) {
  const [users, setUsers] = useState(20);
  const [rate, setRate] = useState(40);
  const [latency, setLatency] = useState(80);
  const [errorProbability, setErrorProbability] = useState(0.05);
  const [capacity, setCapacity] = useState(25);
  const [duration, setDuration] = useState(5);
  const report = simulateEducationalLoad({
    concurrentUsers: users,
    requestRate: rate,
    responseLatencyMs: latency,
    errorProbability,
    resourceCapacity: capacity,
    durationSec: duration,
    seed: 52,
  });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Load testing workbench</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{report.label}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {[10, 20, 80].map((value) => (
          <Button key={`u${value}`} size="sm" variant={users === value ? 'primary' : 'secondary'} onClick={() => setUsers(value)}>{value} users</Button>
        ))}
        {[20, 40, 80].map((value) => (
          <Button key={`r${value}`} size="sm" variant={rate === value ? 'primary' : 'secondary'} onClick={() => setRate(value)}>{value} rps</Button>
        ))}
        {[40, 80, 200].map((value) => (
          <Button key={`l${value}`} size="sm" variant={latency === value ? 'primary' : 'secondary'} onClick={() => setLatency(value)}>{value} ms</Button>
        ))}
        {[0.01, 0.05, 0.2].map((value) => (
          <Button key={`e${value}`} size="sm" variant={errorProbability === value ? 'primary' : 'secondary'} onClick={() => setErrorProbability(value)}>Error {value}</Button>
        ))}
        {[10, 25, 60].map((value) => (
          <Button key={`c${value}`} size="sm" variant={capacity === value ? 'primary' : 'secondary'} onClick={() => setCapacity(value)}>Capacity {value}</Button>
        ))}
        {[3, 5, 10].map((value) => (
          <Button key={`d${value}`} size="sm" variant={duration === value ? 'primary' : 'secondary'} onClick={() => setDuration(value)}>{value}s</Button>
        ))}
      </div>
      <p className="mt-2" role="status">Throughput {report.throughputRps} rps, errors {report.errorRatePct}%, average {report.averageMs} ms, p50 {report.percentiles.p50}, p95 {report.percentiles.p95}, p99 {report.percentiles.p99}</p>
      <p className="mt-1 text-xs">Seed 52 keeps this teaching run reproducible. Average latency alone can hide the p99.</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record load lab</Button>
    </section>
  );
}

function DistributedLab({ onComplete }: { onComplete: () => void }) {
  const [state, setState] = useState(() => createDistLab());
  const fault = (kind: DistFault) => setState((current) => applyDistFault(current, kind));
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Distributed failure testing lab</h2>
      <p className="mt-2 text-[var(--text-secondary)]">This is a single-process teaching model. It is not a real cluster. {TESTING_ENGINEERING_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => fault('node_failure')}>Fail worker</Button>
        <Button size="sm" variant="secondary" onClick={() => fault('delay')}>Delay message</Button>
        <Button size="sm" variant="secondary" onClick={() => fault('partition')}>Partition</Button>
        <Button size="sm" variant="secondary" onClick={() => fault('duplicate')}>Queue duplicate</Button>
        <Button size="sm" variant="secondary" onClick={() => fault('timeout')}>Timeout and retry</Button>
        <Button size="sm" variant="secondary" onClick={() => setState((current) => processDistMessage(current, 'msg-1'))}>Process msg-1</Button>
        <Button size="sm" variant="secondary" onClick={() => setState((current) => recoverDistLab(current))}>Recover</Button>
      </div>
      <p className="mt-2" role="status">{state.lastResult} Applied: {state.applied.join(', ') || 'none'}. Retries: {state.retries}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record distributed lab</Button>
    </section>
  );
}

function A11yLab({ onComplete }: { onComplete: () => void }) {
  const [labeled, setLabeled] = useState(false);
  const [contrastOk, setContrastOk] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [heading, setHeading] = useState(false);
  const [alt, setAlt] = useState(false);
  const [focus, setFocus] = useState(false);
  const audit = auditSampleInterface({ labeled, contrastOk, keyboardReachable: keyboard, headingOrderOk: heading, imageAlt: alt, focusVisible: focus });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Accessibility testing lab</h2>
      <p className="mt-2 text-[var(--text-secondary)]">The sample form starts with controlled defects. Mark each check after you inspect it.</p>
      <div className="mt-3 rounded border border-[var(--border-subtle)] p-3">
        <p className={heading ? 'text-base font-semibold' : 'text-sm'}>{heading ? 'Register' : 'Register heading skipped'}</p>
        {labeled ? <label htmlFor="a11y-email">Email</label> : <span className="text-xs">Email field with no label</span>}
        <input id="a11y-email" className="mt-1 block rounded border px-2 py-1" style={{ color: contrastOk ? '#121826' : '#afafaf' }} defaultValue="" />
        <img alt={alt ? 'Company mark' : ''} src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" width={24} height={24} />
        <button type="button" tabIndex={keyboard ? 0 : -1} className={focus ? 'outline outline-2 outline-[var(--accent)]' : 'outline-none'} >Continue</button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant={labeled ? 'primary' : 'secondary'} onClick={() => setLabeled(true)}>Label found</Button>
        <Button size="sm" variant={contrastOk ? 'primary' : 'secondary'} onClick={() => setContrastOk(true)}>Contrast fixed</Button>
        <Button size="sm" variant={keyboard ? 'primary' : 'secondary'} onClick={() => setKeyboard(true)}>Keyboard reachable</Button>
        <Button size="sm" variant={heading ? 'primary' : 'secondary'} onClick={() => setHeading(true)}>Heading order fixed</Button>
        <Button size="sm" variant={alt ? 'primary' : 'secondary'} onClick={() => setAlt(true)}>Alt text found</Button>
        <Button size="sm" variant={focus ? 'primary' : 'secondary'} onClick={() => setFocus(true)}>Focus visible</Button>
      </div>
      <p className="mt-2" role="status">Remaining defects: {audit.remaining}. Contrast {audit.contrast.ratio}:1</p>
      <ul className="mt-2 list-disc pl-5 text-xs">{audit.defects.filter((item) => item.present).map((item) => <li key={item.id}>{item.title}. {item.howToFind}</li>)}</ul>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record accessibility lab</Button>
    </section>
  );
}

function StrategyLab({ onComplete }: { onComplete: () => void }) {
  const [application, setApplication] = useState('Checkout');
  const [paymentRisk, setPaymentRisk] = useState(true);
  const [publicApi, setPublicApi] = useState(true);
  const [browserUi, setBrowserUi] = useState(true);
  const [database, setDatabase] = useState(true);
  const [distributed, setDistributed] = useState(true);
  const [regulated, setRegulated] = useState(false);
  const strategy = buildTestStrategy({
    application,
    paymentRisk,
    publicApi,
    browserUi,
    database,
    distributed,
    regulated,
  });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Test strategy builder</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{strategy.guidance}</p>
      <label className="mt-3 block text-xs">Application<input className="mt-1 w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2" value={application} onChange={(event) => setApplication(event.target.value)} /></label>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant={paymentRisk ? 'primary' : 'secondary'} onClick={() => setPaymentRisk((value) => !value)}>Payment risk: {paymentRisk ? 'yes' : 'no'}</Button>
        <Button size="sm" variant={publicApi ? 'primary' : 'secondary'} onClick={() => setPublicApi((value) => !value)}>Public API: {publicApi ? 'yes' : 'no'}</Button>
        <Button size="sm" variant={browserUi ? 'primary' : 'secondary'} onClick={() => setBrowserUi((value) => !value)}>Browser UI: {browserUi ? 'yes' : 'no'}</Button>
        <Button size="sm" variant={database ? 'primary' : 'secondary'} onClick={() => setDatabase((value) => !value)}>Database: {database ? 'yes' : 'no'}</Button>
        <Button size="sm" variant={distributed ? 'primary' : 'secondary'} onClick={() => setDistributed((value) => !value)}>Distributed: {distributed ? 'yes' : 'no'}</Button>
        <Button size="sm" variant={regulated ? 'primary' : 'secondary'} onClick={() => setRegulated((value) => !value)}>Regulated: {regulated ? 'yes' : 'no'}</Button>
      </div>
      <p className="mt-2 text-xs">Application: {strategy.application}</p>
      <p className="mt-1 text-xs">Top risk: {strategy.risks[0]?.name} score {strategy.risks[0]?.score}</p>
      <p className="mt-1 text-xs">Levels: {strategy.levels.join('; ')}</p>
      <p className="mt-1 text-xs">Types: {strategy.types.join('; ')}</p>
      <p className="mt-1 text-xs">Automation: {strategy.automation.join('; ')}</p>
      <p className="mt-1 text-xs">Environments: {strategy.environments.join('; ')}</p>
      <p className="mt-1 text-xs">Gates: {strategy.gates.join('; ')}</p>
      <p className="mt-1 text-xs">Release: {strategy.releaseCriteria.join('; ')}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record strategy lab</Button>
    </section>
  );
}

function PathsSection({ onOpenLesson }: { onOpenLesson: (lessonId: string) => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Learning paths</h2>
      <div className="mt-3 grid gap-3">
        {TESTING_PATHS.map((path) => (
          <article key={path.id}>
            <h3 className="font-medium">{path.title}</h3>
            <div className="mt-1 flex flex-wrap gap-2">
              {path.lessonIds.map((id) => (
                <Button key={id} size="sm" variant="secondary" onClick={() => onOpenLesson(id)}>{id}</Button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function InterviewSection({ onOpenInterviews }: { onOpenInterviews: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Challenges and interview preparation</h2>
      <Button className="mt-2" size="sm" variant="secondary" onClick={onOpenInterviews}>Open the Question Bank</Button>
      {TESTING_CHALLENGES.map((challenge) => (
        <article key={challenge.id} className="mt-4">
          <h3 className="font-medium">{challenge.title}</h3>
          <p className="mt-1 text-xs">Requirements: {challenge.requirements.join('; ')}</p>
          <p className="mt-1 text-xs">Acceptance: {challenge.evaluation.join('; ')}</p>
          <p className="mt-1 text-xs">Evaluation guide: {challenge.choices.join('; ')}</p>
        </article>
      ))}
    </section>
  );
}

function SourcesSection({ onOpenCase, onOpenStudio }: { onOpenCase: (caseId: string) => void; onOpenStudio: () => void }) {
  const cases = [
    'ecs-testing-unit-defect-hypothetical',
    'ecs-testing-integration-gap-hypothetical',
    'ecs-testing-flaky-browser-hypothetical',
    'ecs-testing-boundary-money-hypothetical',
    'ecs-testing-duplicate-payment-hypothetical',
    'ecs-testing-migration-regression-hypothetical',
    'ecs-testing-load-bottleneck-hypothetical',
    'ecs-testing-mutation-weak-hypothetical',
    'ecs-testing-network-failure-hypothetical',
    'ecs-testing-retry-cascade-hypothetical',
    'ecs-testing-a11y-workflow-hypothetical',
    'ecs-testing-ci-gate-hypothetical',
    'ecs-testing-data-contamination-hypothetical',
    'ecs-testing-contract-break-hypothetical',
    'ecs-testing-restore-gap-hypothetical',
  ];
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Cases and projects</h2>
      <p className="mt-2 text-[var(--text-secondary)]">Cases are hypothetical teaching scenarios. Studio projects are local scaffolds.</p>
      <Button className="mt-2" size="sm" onClick={onOpenStudio}>Open Project Studio</Button>
      <div className="mt-3 flex flex-wrap gap-2">
        {cases.map((id) => (
          <Button key={id} size="sm" variant="secondary" onClick={() => onOpenCase(id)}>{id}</Button>
        ))}
      </div>
    </section>
  );
}
