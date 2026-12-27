import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Textarea } from '@/components/ui/field';
import {
  BYTECODE_INSTRUCTION_SET,
  compileBytecodeSource,
  createHeap,
  createVm,
  formatAst,
  formatBytecode,
  formatParseTree,
  interpretSource,
  LANGUAGE_COURSE_MODULES,
  LANGUAGE_DESIGN_PROMPTS,
  LANGUAGE_INTERVIEW_PROMPTS,
  LANGUAGE_JOURNEY,
  LANGUAGE_LESSON_LINKS,
  LANGUAGE_PATHS,
  LANGUAGE_REFERENCES,
  LANGUAGE_REFERENCES_VERIFIED_ON,
  LANGUAGE_SIMULATION_LABEL,
  lexSource,
  loadLanguageEngineeringProgress,
  markAndSweep,
  masteryFromLanguageEngineering,
  optimizeIr,
  parseSource,
  PARSER_GRAMMAR,
  reachableIds,
  runPipeline,
  SAMPLE_PROGRAMS,
  saveLanguageEngineeringProgress,
  seedGcExample,
  simulateConcurrency,
  stepVm,
  typecheckSource,
  addReference,
  allocateObject,
  compactHeap,
  setRoot,
  compileIr,
  formatIr,
  heapUsage,
  type ConcurrencyMode,
  type HeapState,
  type LanguageEngineeringProgress,
  type VmState,
  LEXER_GRAMMAR_NOTES,
} from '@/domain/language-engineering';

const SECTIONS = [
  'Learn',
  'Lex',
  'Parse',
  'IR',
  'Interpret',
  'Bytecode',
  'Types',
  'Memory',
  'Concurrency',
  'Optimize',
  'Paths',
  'Interview',
  'Sources',
] as const;

type Section = (typeof SECTIONS)[number];

function markLab(progress: LanguageEngineeringProgress, id: string): LanguageEngineeringProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function LanguageEngineeringView({
  onOpenLesson,
  onOpenCase,
  onOpenStudio,
  onOpenOs,
  onOpenDatabase,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
  onOpenPlayground,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenOs: () => void;
  onOpenDatabase: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
  onOpenPlayground: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [progress, setProgress] = useState<LanguageEngineeringProgress>(() => loadLanguageEngineeringProgress());
  const mastery = masteryFromLanguageEngineering(progress);

  const persist = (next: LanguageEngineeringProgress) => {
    setProgress(next);
    saveLanguageEngineeringProgress(next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Language and compiler engineering</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Learn how source becomes tokens, trees, intermediate code, and execution.
              Labs interpret the documented dfs-lang-v1 subset. They do not run JavaScript, Python, or host commands.
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Language engineering sections">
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
              onOpenOs={onOpenOs}
              onOpenDatabase={onOpenDatabase}
              onOpenNotes={onOpenNotes}
              onOpenCurriculum={onOpenCurriculum}
              onOpenPlayground={onOpenPlayground}
            />
          ) : null}
          {section === 'Lex' ? <LexSection onComplete={() => persist({ ...markLab(progress, 'lex'), lexerCompleted: true })} /> : null}
          {section === 'Parse' ? <ParseSection onComplete={() => persist({ ...markLab(progress, 'parse'), parserCompleted: true })} /> : null}
          {section === 'IR' ? <PipelineSection onComplete={() => persist(markLab(progress, 'pipeline'))} /> : null}
          {section === 'Interpret' ? <InterpretSection onComplete={() => persist({ ...markLab(progress, 'interpret'), interpreterCompleted: true })} /> : null}
          {section === 'Bytecode' ? <BytecodeSection onComplete={() => persist({ ...markLab(progress, 'bytecode'), bytecodeCompleted: true })} /> : null}
          {section === 'Types' ? <TypeSection onComplete={() => persist(markLab(progress, 'types'))} /> : null}
          {section === 'Memory' ? <MemorySection onComplete={() => persist({ ...markLab(progress, 'memory'), memoryCompleted: true })} /> : null}
          {section === 'Concurrency' ? <ConcurrencySection onComplete={() => persist(markLab(progress, 'concurrency'))} /> : null}
          {section === 'Optimize' ? <OptimizeSection onComplete={() => persist(markLab(progress, 'optimize'))} /> : null}
          {section === 'Paths' ? <PathsSection onOpenLesson={onOpenLesson} /> : null}
          {section === 'Interview' ? <InterviewSection onOpenInterviews={onOpenInterviews} /> : null}
          {section === 'Sources' ? <SourcesSection onOpenCase={onOpenCase} /> : null}
        </div>
      </div>
    </div>
  );
}

function LearnSection({
  onOpenLesson,
  onOpenCase,
  onOpenStudio,
  onOpenOs,
  onOpenDatabase,
  onOpenNotes,
  onOpenCurriculum,
  onOpenPlayground,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenOs: () => void;
  onOpenDatabase: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenPlayground: () => void;
}) {
  const [openId, setOpenId] = useState(LANGUAGE_COURSE_MODULES[0].id);
  const current = LANGUAGE_COURSE_MODULES.find((module) => module.id === openId) ?? LANGUAGE_COURSE_MODULES[0];
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Learning journey</h2>
        <ol className="mt-2 list-decimal pl-5">
          {LANGUAGE_JOURNEY.map((item) => <li key={item}>{item}</li>)}
        </ol>
        <p className="mt-2 text-[var(--text-secondary)]">{LANGUAGE_SIMULATION_LABEL}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {LANGUAGE_LESSON_LINKS.map((lesson) => (
            <Button key={lesson.id} size="sm" variant="secondary" onClick={() => onOpenLesson(lesson.id)}>{lesson.id}</Button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={onOpenOs}>Open operating systems</Button>
          <Button size="sm" variant="secondary" onClick={onOpenDatabase}>Open database engineering</Button>
          <Button size="sm" variant="secondary" onClick={onOpenCurriculum}>Open curriculum</Button>
          <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Project Studio</Button>
          <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-cpython-bytecode-docs')}>Open CPython case</Button>
          <Button size="sm" variant="secondary" onClick={onOpenNotes}>Open notes</Button>
          <Button size="sm" variant="secondary" onClick={onOpenPlayground}>Open architecture workbench</Button>
        </div>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap gap-1.5">
          {LANGUAGE_COURSE_MODULES.map((module) => (
            <Button key={module.id} size="sm" variant={openId === module.id ? 'primary' : 'ghost'} onClick={() => setOpenId(module.id)}>
              {module.title}
            </Button>
          ))}
        </div>
        <h2 className="mt-3 text-base font-semibold">{current.title}</h2>
        <p className="mt-2 text-[var(--text-secondary)]">Prerequisites: {current.prerequisites.join(', ')}</p>
        <p className="mt-2 font-medium">Objectives</p>
        <ul className="mt-1 list-disc pl-5">{current.objectives.map((item) => <li key={item}>{item}</li>)}</ul>
        <p className="mt-2">{current.simple}</p>
        <p className="mt-2 text-[var(--text-secondary)]">{current.technical}</p>
        <p className="mt-2 font-medium">Pipeline</p>
        <ol className="mt-1 list-decimal pl-5">{current.diagram.map((item) => <li key={item}>{item}</li>)}</ol>
        <p className="mt-2"><span className="font-medium">Example. </span>{current.example}</p>
        <p className="mt-2 font-medium">Steps</p>
        <ol className="mt-1 list-decimal pl-5">{current.steps.map((item) => <li key={item}>{item}</li>)}</ol>
        <p className="mt-2"><span className="font-medium">Common mistakes. </span>{current.mistakes.join(' ')}</p>
        <p className="mt-2"><span className="font-medium">Context. </span>{current.context}</p>
        <p className="mt-2"><span className="font-medium">If this fails. </span>{current.troubleshoot}</p>
        <p className="mt-2"><span className="font-medium">Exercise. </span>{current.exercise}</p>
        <p className="mt-2"><span className="font-medium">Check. </span>{current.assessment}</p>
        <p className="mt-2"><span className="font-medium">Interview. </span>{current.interview}</p>
        <p className="mt-2"><span className="font-medium">Reading. </span>{current.reading}</p>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Language design prompts</h2>
        <ul className="mt-2 list-disc pl-5">{LANGUAGE_DESIGN_PROMPTS.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
    </>
  );
}

function SourceEditor({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <Field label={label}>
      <Textarea value={value} onChange={(event) => onChange(event.target.value)} rows={8} aria-label={label} className="font-mono text-xs" />
    </Field>
  );
}

function LexSection({ onComplete }: { onComplete: () => void }) {
  const [source, setSource] = useState<string>(SAMPLE_PROGRAMS.arithmetic);
  const lexed = useMemo(() => lexSource(source), [source]);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Lexer explorer</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{lexed.label} Objective: classify tokens and find lexical errors in dfs-lang-v1.</p>
      <SourceEditor value={source} onChange={setSource} label="Lexer source" />
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={onComplete}>Record lexer evidence</Button>
        <Button size="sm" variant="ghost" onClick={() => setSource(SAMPLE_PROGRAMS.arithmetic)}>Reset sample</Button>
      </div>
      {lexed.errors.length > 0 ? <p className="mt-2" role="alert">{lexed.errors.map((error) => error.message).join(' ')}</p> : <p className="mt-2">No lexical errors.</p>}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead><tr><th>Kind</th><th>Lexeme</th><th>Line</th><th>Column</th></tr></thead>
          <tbody>
            {lexed.tokens.map((token, index) => (
              <tr key={`${token.start.index}-${index}`}>
                <td>{token.kind}</td>
                <td>{token.lexeme || 'EOF'}</td>
                <td>{token.start.line}</td>
                <td>{token.start.column}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-3 list-disc pl-5 text-[var(--text-secondary)]">{LEXER_GRAMMAR_NOTES.map((note) => <li key={note}>{note}</li>)}</ul>
    </section>
  );
}

function ParseSection({ onComplete }: { onComplete: () => void }) {
  const [source, setSource] = useState<string>(SAMPLE_PROGRAMS.arithmetic);
  const parsed = useMemo(() => parseSource(source), [source]);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Parser and AST explorer</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{parsed.label} This parser accepts only the documented dfs-lang-v1 grammar.</p>
      <SourceEditor value={source} onChange={setSource} label="Parser source" />
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={onComplete}>Record parser evidence</Button>
        <Button size="sm" variant="ghost" onClick={() => setSource(SAMPLE_PROGRAMS.arithmetic)}>Reset sample</Button>
      </div>
      {parsed.errors.length > 0 ? <p className="mt-2" role="alert">{parsed.errors.map((error) => error.message).join(' ')}</p> : <p className="mt-2">Parse succeeded.</p>}
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{parsed.parseTree ? formatParseTree(parsed.parseTree) : 'No parse tree.'}</pre>
        <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{parsed.ast ? formatAst(parsed.ast) : 'No AST.'}</pre>
      </div>
      <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{PARSER_GRAMMAR}</pre>
    </section>
  );
}

function PipelineSection({ onComplete }: { onComplete: () => void }) {
  const [source, setSource] = useState<string>(SAMPLE_PROGRAMS.fold);
  const pipeline = useMemo(() => runPipeline(source), [source]);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Compiler pipeline explorer</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{pipeline.label}</p>
      <SourceEditor value={source} onChange={setSource} label="Pipeline source" />
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={onComplete}>Record pipeline evidence</Button>
        <Button size="sm" variant="ghost" onClick={() => setSource(SAMPLE_PROGRAMS.fold)}>Reset sample</Button>
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{pipeline.tokens || 'No tokens.'}</pre>
        <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{pipeline.ast || pipeline.error || 'No AST.'}</pre>
        <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{pipeline.ir || 'No IR.'}</pre>
        <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{pipeline.optimizedIr || 'No optimized IR.'}</pre>
      </div>
      <p className="mt-2">Interpreter output: {pipeline.interpreterOutput || 'none'}. Bytecode VM output: {pipeline.vmOutput || 'none'}.</p>
    </section>
  );
}

function InterpretSection({ onComplete }: { onComplete: () => void }) {
  const [source, setSource] = useState<string>(SAMPLE_PROGRAMS.closure);
  const [ran, setRan] = useState(false);
  const result = ran ? interpretSource(source) : null;
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Interpreter playground</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{LANGUAGE_SIMULATION_LABEL} The interpreter walks dfs-lang-v1 and keeps a step limit. It does not evaluate host JavaScript.</p>
      <SourceEditor value={source} onChange={(value) => { setSource(value); setRan(false); }} label="Interpreter source" />
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={() => { setRan(true); onComplete(); }}>Run educational interpreter</Button>
        <Button size="sm" variant="ghost" onClick={() => { setSource(SAMPLE_PROGRAMS.closure); setRan(false); }}>Reset sample</Button>
      </div>
      {result ? (
        <>
          {result.error ? <p className="mt-2" role="alert">{result.error}</p> : <p className="mt-2">Output: {result.output.join(', ') || 'none'}</p>}
          <p className="mt-1">Steps: {result.steps}</p>
          <ol className="mt-2 max-h-64 overflow-y-auto pl-5 text-xs">
            {result.trace.slice(0, 40).map((entry, index) => (
              <li key={`${entry.step}-${index}`}>
                {entry.step}: {entry.node} {'->'} {entry.result}. Environment {Object.entries(entry.environment).map(([name, value]) => `${name}=${value}`).join(', ') || 'empty'}. Stack {entry.callStack.join(' / ')}.
              </li>
            ))}
          </ol>
        </>
      ) : <p className="mt-2">Run the interpreter to see the trace, environment, and call stack.</p>}
    </section>
  );
}

function BytecodeSection({ onComplete }: { onComplete: () => void }) {
  const [source, setSource] = useState<string>(SAMPLE_PROGRAMS.function);
  const compiled = useMemo(() => compileBytecodeSource(source), [source]);
  const [state, setState] = useState<VmState | null>(null);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Bytecode virtual machine</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Educational stack VM. Supported instructions: {BYTECODE_INSTRUCTION_SET.join(', ')}. Named calls only. This is not the JVM or CPython.</p>
      <SourceEditor value={source} onChange={(value) => { setSource(value); setState(null); }} label="Bytecode source" />
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={() => { if (compiled.bytecode) { setState(createVm(compiled.bytecode)); onComplete(); } }}>Load VM</Button>
        <Button size="sm" variant="secondary" onClick={() => { if (compiled.bytecode && state) setState(stepVm(compiled.bytecode, state)); }}>Step instruction</Button>
        <Button size="sm" variant="ghost" onClick={() => { setSource(SAMPLE_PROGRAMS.function); setState(null); }}>Reset sample</Button>
      </div>
      {compiled.error ? <p className="mt-2" role="alert">{compiled.error}</p> : null}
      <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{compiled.bytecode ? formatBytecode(compiled.bytecode) : 'No bytecode.'}</pre>
      {state ? (
        <div className="mt-2 text-xs">
          <p>PC {state.pc}. Last {state.last}. Halted {String(state.halted)}.</p>
          <p>Stack: {state.stack.map(String).join(', ') || 'empty'}</p>
          <p>Locals: {Object.entries(state.locals).map(([key, value]) => `${key}=${String(value)}`).join(', ') || 'empty'}</p>
          <p>Calls: {state.callStack.join(' / ')}</p>
          <p>Output: {state.output.join(', ') || 'none'}</p>
          {state.error ? <p role="alert">{state.error}</p> : null}
        </div>
      ) : null}
    </section>
  );
}

function TypeSection({ onComplete }: { onComplete: () => void }) {
  const [source, setSource] = useState<string>(SAMPLE_PROGRAMS.typed);
  const checked = useMemo(() => typecheckSource(source), [source]);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Type checker</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{checked.label} The checker covers number, string, bool, and function calls in dfs-lang-v1.</p>
      <SourceEditor value={source} onChange={setSource} label="Type checker source" />
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={onComplete}>Record type evidence</Button>
        <Button size="sm" variant="ghost" onClick={() => setSource(SAMPLE_PROGRAMS.typed)}>Reset sample</Button>
      </div>
      {checked.ok ? <p className="mt-2">No type errors.</p> : <p className="mt-2" role="alert">{checked.errors.map((error) => error.message).join(' ')}</p>}
      <ul className="mt-2 list-disc pl-5 text-xs">{checked.symbols.map((symbol) => <li key={`${symbol.scope}-${symbol.name}`}>{symbol.scope} {symbol.kind} {symbol.name}: {symbol.type}</li>)}</ul>
    </section>
  );
}

function MemorySection({ onComplete }: { onComplete: () => void }) {
  const [heap, setHeap] = useState<HeapState>(() => seedGcExample());
  const usage = heapUsage(heap);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Memory and garbage collection simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{heap.label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => setHeap((current) => allocateObject(current, 'temp', 2))}>Allocate temp</Button>
        <Button size="sm" variant="secondary" onClick={() => setHeap((current) => setRoot(current, 'o6', true))}>Root orphan</Button>
        <Button size="sm" variant="secondary" onClick={() => setHeap((current) => addReference(current, 'o1', 'o6'))}>Link root to orphan</Button>
        <Button size="sm" variant="primary" onClick={() => { setHeap((current) => markAndSweep(current)); onComplete(); }}>Mark and sweep</Button>
        <Button size="sm" variant="secondary" onClick={() => setHeap((current) => compactHeap(current))}>Compact heap</Button>
        <Button size="sm" variant="ghost" onClick={() => setHeap(seedGcExample())}>Reset heap</Button>
        <Button size="sm" variant="ghost" onClick={() => setHeap(createHeap())}>Empty heap</Button>
      </div>
      <p className="mt-2">Live {usage.liveObjects}. Used units {usage.usedUnits}. Free units {usage.freeUnits}. Largest contiguous free run {usage.contiguousFreeUnits}. Fragmented units {usage.fragmentedUnits}. Reachable {reachableIds(heap).join(', ') || 'none'}.</p>
      <ul className="mt-2 list-disc pl-5 text-xs">
        {heap.objects.map((object) => (
          <li key={object.id}>{object.id} {object.label} size {object.size} at {object.start} {object.rooted ? 'root' : 'not root'} {object.freed ? 'freed' : 'live'} refs {object.refs.join(', ') || 'none'}</li>
        ))}
      </ul>
      <ol className="mt-2 max-h-40 overflow-y-auto pl-5 text-xs">{heap.log.map((entry, index) => <li key={`${entry}-${index}`}>{entry}</li>)}</ol>
    </section>
  );
}

function ConcurrencySection({ onComplete }: { onComplete: () => void }) {
  const [mode, setMode] = useState<ConcurrencyMode>('race');
  const run = simulateConcurrency(mode);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Concurrency simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{run.label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {(['race', 'lock', 'atomic', 'message', 'async'] as const).map((item) => (
          <Button key={item} size="sm" variant={mode === item ? 'primary' : 'secondary'} onClick={() => { setMode(item); onComplete(); }}>{item}</Button>
        ))}
      </div>
      <p className="mt-2">Final counter {run.finalCounter}. {run.explanation}</p>
      <ol className="mt-2 list-decimal pl-5 text-xs">{run.steps.map((step) => <li key={step.tick}>{step.actor} {step.action}. Counter {step.counter}. {step.note}</li>)}</ol>
    </section>
  );
}

function OptimizeSection({ onComplete }: { onComplete: () => void }) {
  const [source, setSource] = useState<string>(SAMPLE_PROGRAMS.fold);
  const parsed = parseSource(source);
  const ir = parsed.ast ? compileIr(parsed.ast) : null;
  const optimized = ir ? optimizeIr(ir) : null;
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Compiler optimization explorer</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{LANGUAGE_SIMULATION_LABEL} The explorer folds constants, propagates constants, and removes unused temporaries. It does not publish benchmark results.</p>
      <SourceEditor value={source} onChange={setSource} label="Optimizer source" />
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={onComplete}>Record optimization evidence</Button>
        <Button size="sm" variant="ghost" onClick={() => setSource(SAMPLE_PROGRAMS.fold)}>Reset sample</Button>
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{ir ? formatIr(ir) : parsed.errors.map((error) => error.message).join('\n')}</pre>
        <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{optimized ? formatIr(optimized.optimized) : ''}</pre>
      </div>
      <ul className="mt-2 list-disc pl-5">{optimized?.notes.map((note) => <li key={note}>{note}</li>)}</ul>
    </section>
  );
}

function PathsSection({ onOpenLesson }: { onOpenLesson: (lessonId: string) => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Learning paths</h2>
      <p className="mt-1 text-[var(--text-secondary)]">These paths reuse published lessons and the existing mastery system. Route evidence stays local.</p>
      <ul className="mt-3 flex flex-col gap-3">
        {LANGUAGE_PATHS.map((path) => (
          <li key={path.id}>
            <p className="font-medium">{path.title}</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {path.lessons.map((lesson) => <Button key={lesson} size="sm" variant="secondary" onClick={() => onOpenLesson(lesson)}>{lesson}</Button>)}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function InterviewSection({ onOpenInterviews }: { onOpenInterviews: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Interview prompts</h2>
      <ul className="mt-2 flex flex-col gap-3">
        {LANGUAGE_INTERVIEW_PROMPTS.map((item) => (
          <li key={item.question}><p className="font-medium">{item.question}</p><p className="text-[var(--text-secondary)]">{item.answer}</p></li>
        ))}
      </ul>
      <Button className="mt-3" size="sm" variant="secondary" onClick={onOpenInterviews}>Open interviews</Button>
    </section>
  );
}

function SourcesSection({ onOpenCase }: { onOpenCase: (caseId: string) => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Sources</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Verified on {LANGUAGE_REFERENCES_VERIFIED_ON}. Documentation can change after that date.</p>
      <ul className="mt-2 list-disc pl-5">
        {LANGUAGE_REFERENCES.map((item) => (
          <li key={item.url}><a className="underline" href={item.url} target="_blank" rel="noreferrer">{item.title}</a>. {item.note}</li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-cpython-bytecode-docs')}>CPython bytecode</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-jvm-structure-docs')}>JVM structure</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-typescript-erasure-docs')}>TypeScript erasure</Button>
      </div>
    </section>
  );
}
