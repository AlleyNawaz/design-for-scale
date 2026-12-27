import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ARCHITECTURE_CHALLENGES,
  ARCHITECTURE_COURSE_MODULES,
  ARCHITECTURE_JOURNEY,
  ARCHITECTURE_LESSON_LINKS,
  ARCHITECTURE_PATHS,
  ARCHITECTURE_STYLES,
  CLEAN_LAYERS,
  DESIGN_PATTERNS,
  ORDER_DDD_SCENARIO,
  SAMPLE_ADRS,
  SAMPLE_MODULES,
  SAMPLE_UML,
  SOFTWARE_ARCHITECTURE_SIMULATION_LABEL,
  SOLID_CASES,
  addDddElement,
  addDependency,
  addUmlEdge,
  addUmlNode,
  analyzeDependencies,
  compareSolidDesign,
  emptyCqrsLab,
  handleOrderCommand,
  inspectLayerDependency,
  inspectPattern,
  inspectPoorApp,
  inspectRefactoredApp,
  listSolidApproaches,
  loadSoftwareArchitectureProgress,
  masteryFromSoftwareArchitecture,
  replayEvents,
  restoreFromSnapshot,
  saveSoftwareArchitectureProgress,
  scoreSolidChoice,
  scoreSolidRefactor,
  takeSnapshot,
  validateAdr,
  validateDddModel,
  validateUmlDiagram,
  type AdrDraft,
  type ArchitectureStyle,
  type CleanLayer,
  type CqrsLabState,
  type DddKind,
  type DddModel,
  type DependencyGraph,
  type SoftwareArchitectureProgress,
  type SolidPrinciple,
  type UmlDiagram,
  type UmlKind,
} from '@/domain/software-architecture';

const SECTIONS = [
  'Learn',
  'SOLID',
  'Patterns',
  'UML',
  'Dependencies',
  'Clean',
  'DDD',
  'Compare',
  'CQRS',
  'Refactor',
  'ADR',
  'Paths',
  'Interview',
  'Sources',
] as const;

type Section = (typeof SECTIONS)[number];

function markLab(progress: SoftwareArchitectureProgress, id: string): SoftwareArchitectureProgress {
  return progress.completedLabIds.includes(id) ? progress : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function SoftwareArchitectureView({
  onOpenLesson,
  onOpenLab,
  onOpenCase,
  onOpenStudio,
  onOpenPlayground,
  onOpenDistributed,
  onOpenTesting,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenPlayground: () => void;
  onOpenDistributed: () => void;
  onOpenTesting: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [progress, setProgress] = useState<SoftwareArchitectureProgress>(() => loadSoftwareArchitectureProgress());
  const mastery = masteryFromSoftwareArchitecture(progress);
  const persist = (next: SoftwareArchitectureProgress) => {
    setProgress(next);
    saveSoftwareArchitectureProgress(next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Software architecture</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Structure code, modules, and decisions. {SOFTWARE_ARCHITECTURE_SIMULATION_LABEL}
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Software architecture sections">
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
              onOpenPlayground={onOpenPlayground}
              onOpenDistributed={onOpenDistributed}
              onOpenTesting={onOpenTesting}
              onOpenNotes={onOpenNotes}
              onOpenCurriculum={onOpenCurriculum}
            />
          ) : null}
          {section === 'SOLID' ? <SolidLab onComplete={() => persist({ ...markLab(progress, 'solid'), solidCompleted: true })} /> : null}
          {section === 'Patterns' ? <PatternLab onComplete={() => persist({ ...markLab(progress, 'patterns'), patternsCompleted: true })} /> : null}
          {section === 'UML' ? <UmlLab onComplete={() => persist({ ...markLab(progress, 'uml'), umlCompleted: true })} /> : null}
          {section === 'Dependencies' ? <DependencyLab onComplete={() => persist({ ...markLab(progress, 'deps'), depsCompleted: true })} /> : null}
          {section === 'Clean' ? <CleanLab onComplete={() => persist({ ...markLab(progress, 'clean'), cleanCompleted: true })} /> : null}
          {section === 'DDD' ? <DddLab onComplete={() => persist({ ...markLab(progress, 'ddd'), dddCompleted: true })} /> : null}
          {section === 'Compare' ? <CompareLab onComplete={() => persist({ ...markLab(progress, 'compare'), compareCompleted: true })} /> : null}
          {section === 'CQRS' ? <CqrsLab onComplete={() => persist({ ...markLab(progress, 'cqrs'), cqrsCompleted: true })} /> : null}
          {section === 'Refactor' ? <RefactorLab onComplete={() => persist({ ...markLab(progress, 'refactor'), refactorCompleted: true })} /> : null}
          {section === 'ADR' ? <AdrLab onComplete={() => persist({ ...markLab(progress, 'adr'), adrCompleted: true })} /> : null}
          {section === 'Paths' ? <PathsSection onOpenLesson={onOpenLesson} /> : null}
          {section === 'Interview' ? <InterviewSection onOpenInterviews={onOpenInterviews} /> : null}
          {section === 'Sources' ? <SourcesSection onOpenCase={onOpenCase} onOpenStudio={onOpenStudio} onOpenPlayground={onOpenPlayground} /> : null}
        </div>
      </div>
    </div>
  );
}

function LearnSection(props: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: string) => void;
  onOpenPlayground: () => void;
  onOpenDistributed: () => void;
  onOpenTesting: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
}) {
  const [moduleId, setModuleId] = useState(ARCHITECTURE_COURSE_MODULES[0]?.id ?? 'foundations');
  const current = ARCHITECTURE_COURSE_MODULES.find((item) => item.id === moduleId) ?? ARCHITECTURE_COURSE_MODULES[0];
  if (!current) return null;
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Learning journey</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[var(--text-secondary)]">
          {ARCHITECTURE_JOURNEY.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <div className="mt-3 flex flex-wrap gap-2">
          {ARCHITECTURE_LESSON_LINKS.map((lesson) => (
            <Button key={lesson.id} size="sm" variant="secondary" onClick={() => props.onOpenLesson(lesson.id)}>{lesson.id}</Button>
          ))}
          <Button size="sm" variant="secondary" onClick={() => props.onOpenLab('solid-patterns')}>Open SOLID lab</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenPlayground}>Open workbench</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenDistributed}>Open distributed systems</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenTesting}>Open testing</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenNotes}>Notes</Button>
          <Button size="sm" variant="secondary" onClick={props.onOpenCurriculum}>Curriculum</Button>
        </div>
      </section>
      <div className="flex flex-wrap gap-1.5">
        {ARCHITECTURE_COURSE_MODULES.map((item) => (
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
        <h3 className="mt-3 font-semibold">Diagram</h3>
        <p>{current.diagram.join(' -> ')}</p>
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
        <p className="mt-2 text-[var(--text-secondary)]">{current.whenToUse} {current.whenNot}</p>
        <p className="mt-2 text-[var(--text-secondary)]">{current.tradeoff}</p>
        <p className="mt-2 text-[var(--text-secondary)]">{current.connections} {current.reading}</p>
      </article>
    </>
  );
}

function SolidLab({ onComplete }: { onComplete: () => void }) {
  const [caseId, setCaseId] = useState(SOLID_CASES[0]?.id ?? 'srp-order');
  const [chosen, setChosen] = useState<SolidPrinciple[]>([]);
  const [approachId, setApproachId] = useState('');
  const current = SOLID_CASES.find((item) => item.id === caseId) ?? SOLID_CASES[0];
  const score = scoreSolidChoice(caseId, chosen);
  const refactor = scoreSolidRefactor(caseId, approachId);
  const approaches = listSolidApproaches(caseId);
  const comparison = compareSolidDesign(caseId);
  const toggle = (principle: SolidPrinciple) => {
    setChosen((prev) => (prev.includes(principle) ? prev.filter((item) => item !== principle) : [...prev, principle]));
  };
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">SOLID principles workbench</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{SOFTWARE_ARCHITECTURE_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {SOLID_CASES.map((item) => (
          <Button key={item.id} size="sm" variant={item.id === caseId ? 'primary' : 'secondary'} onClick={() => { setCaseId(item.id); setChosen([]); setApproachId(''); }}>{item.title}</Button>
        ))}
      </div>
      <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{current?.snippet}</pre>
      <p className="mt-2 text-[var(--text-secondary)]">{current?.problem}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {(['SRP', 'OCP', 'LSP', 'ISP', 'DIP'] as SolidPrinciple[]).map((principle) => (
          <Button key={principle} size="sm" variant={chosen.includes(principle) ? 'primary' : 'secondary'} onClick={() => toggle(principle)}>{principle}</Button>
        ))}
      </div>
      <p className="mt-3" role="status">{score.ok ? 'The selected principles match this case.' : 'Select the violated principles for this case.'}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {approaches.map((item) => (
          <Button key={item.id} size="sm" variant={approachId === item.id ? 'primary' : 'secondary'} onClick={() => setApproachId(item.id)}>{item.label}</Button>
        ))}
      </div>
      <p className="mt-2">{refactor.reason}</p>
      {comparison ? (
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{comparison.before}</pre>
          <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{comparison.after}</pre>
        </div>
      ) : null}
      <p className="mt-2">{comparison?.dependencyChange}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record SOLID lab</Button>
    </section>
  );
}

function PatternLab({ onComplete }: { onComplete: () => void }) {
  const [patternId, setPatternId] = useState(DESIGN_PATTERNS[0]?.id ?? 'singleton');
  const inspected = inspectPattern(patternId);
  const current = DESIGN_PATTERNS.find((item) => item.id === patternId);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Design pattern explorer</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{SOFTWARE_ARCHITECTURE_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {DESIGN_PATTERNS.map((item) => (
          <Button key={item.id} size="sm" variant={item.id === patternId ? 'primary' : 'secondary'} onClick={() => setPatternId(item.id)}>{item.name}</Button>
        ))}
      </div>
      <p className="mt-3">{current?.problem}</p>
      <p className="mt-2" role="status">Participants: {inspected?.participants.join(', ')}</p>
      <p>Relationships: {inspected?.relationships.join(' ')}</p>
      <p>Flow: {inspected?.flow.join(' -> ')}</p>
      <p className="mt-2 text-[var(--text-secondary)]">{current?.useWhen} {current?.avoidWhen}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record pattern lab</Button>
    </section>
  );
}

function UmlLab({ onComplete }: { onComplete: () => void }) {
  const [kind, setKind] = useState<UmlKind>('class');
  const [diagram, setDiagram] = useState<UmlDiagram>(SAMPLE_UML.class);
  const [nodeId, setNodeId] = useState('');
  const [edgeFrom, setEdgeFrom] = useState('');
  const [edgeTo, setEdgeTo] = useState('');
  const [edgeLabel, setEdgeLabel] = useState('uses');
  const result = validateUmlDiagram(diagram);
  const loadKind = (next: UmlKind) => {
    setKind(next);
    setDiagram(SAMPLE_UML[next]);
    setEdgeLabel(next === 'package' ? 'depends' : 'uses');
  };
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">UML diagram workbench</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{SOFTWARE_ARCHITECTURE_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {(['class', 'sequence', 'state', 'component', 'package'] as UmlKind[]).map((item) => (
          <Button key={item} size="sm" variant={item === kind ? 'primary' : 'secondary'} onClick={() => loadKind(item)}>{item}</Button>
        ))}
      </div>
      <p className="mt-3">Nodes: {diagram.nodes.map((node) => node.label).join(', ')}</p>
      <p>Edges: {diagram.edges.map((edge) => `${edge.from} ${edge.label} ${edge.to}`).join('; ')}</p>
      <label className="mt-3 block">New element id<input className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={nodeId} onChange={(event) => setNodeId(event.target.value)} /></label>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => {
          const id = nodeId.trim();
          if (!id) return;
          setDiagram(addUmlNode(diagram, { id, label: id }));
          setNodeId('');
        }}>Add element</Button>
        <Button size="sm" variant="secondary" onClick={() => setDiagram({ ...diagram, edges: [...diagram.edges, { from: diagram.nodes[0]?.id ?? 'A', to: 'Missing', label: kind === 'package' ? 'depends' : 'uses' }] })}>Broken reference</Button>
        <Button size="sm" variant="secondary" onClick={() => loadKind(kind)}>Reset sample</Button>
      </div>
      <div className="mt-3 grid gap-2 md:grid-cols-3">
        <label className="block">From<input className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={edgeFrom} onChange={(event) => setEdgeFrom(event.target.value)} /></label>
        <label className="block">Label<input className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={edgeLabel} onChange={(event) => setEdgeLabel(event.target.value)} /></label>
        <label className="block">To<input className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={edgeTo} onChange={(event) => setEdgeTo(event.target.value)} /></label>
      </div>
      <Button className="mt-2" size="sm" variant="secondary" onClick={() => {
        if (!edgeFrom.trim() || !edgeTo.trim()) return;
        setDiagram(addUmlEdge(diagram, { from: edgeFrom.trim(), to: edgeTo.trim(), label: edgeLabel.trim() || 'uses' }));
      }}>Add relationship</Button>
      <p className="mt-3" role="status">{result.ok ? 'Diagram structure is valid.' : result.issues.join(' ')}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record UML lab</Button>
    </section>
  );
}

function DependencyLab({ onComplete }: { onComplete: () => void }) {
  const [graph, setGraph] = useState<DependencyGraph>(SAMPLE_MODULES);
  const analysis = analyzeDependencies(graph);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Dependency graph explorer</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{SOFTWARE_ARCHITECTURE_SIMULATION_LABEL}</p>
      <p className="mt-3">{graph.edges.map((edge) => `${edge.from} -> ${edge.to}`).join('; ')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => setGraph(addDependency(graph, 'billing', 'api'))}>Add billing to API</Button>
        <Button size="sm" variant="secondary" onClick={() => setGraph(SAMPLE_MODULES)}>Reset graph</Button>
      </div>
      <p className="mt-3" role="status">
        {analysis.cycle ? `Cycle: ${analysis.cycle.join(' -> ')}` : 'No cycle.'} Coupling: {analysis.coupling}.
      </p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record dependency lab</Button>
    </section>
  );
}

function CleanLab({ onComplete }: { onComplete: () => void }) {
  const [from, setFrom] = useState<CleanLayer>('adapters');
  const [to, setTo] = useState<CleanLayer>('application');
  const result = inspectLayerDependency({ from, to });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Clean Architecture workbench</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{SOFTWARE_ARCHITECTURE_SIMULATION_LABEL}</p>
      <p className="mt-3">{CLEAN_LAYERS.map((layer) => layer.name).join(' / ')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {CLEAN_LAYERS.map((layer) => (
          <Button key={`from-${layer.id}`} size="sm" variant={from === layer.id ? 'primary' : 'secondary'} onClick={() => setFrom(layer.id)}>From {layer.name}</Button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {CLEAN_LAYERS.map((layer) => (
          <Button key={`to-${layer.id}`} size="sm" variant={to === layer.id ? 'primary' : 'secondary'} onClick={() => setTo(layer.id)}>To {layer.name}</Button>
        ))}
      </div>
      <p className="mt-3" role="status">{result.allowed ? 'Allowed. ' : 'Rejected. '}{result.reason}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record clean architecture lab</Button>
    </section>
  );
}

function DddLab({ onComplete }: { onComplete: () => void }) {
  const [model, setModel] = useState<DddModel>(ORDER_DDD_SCENARIO);
  const [name, setName] = useState('');
  const [kind, setKind] = useState<DddKind>('entity');
  const [contextId, setContextId] = useState('orders');
  const [aggregateId, setAggregateId] = useState('order-agg');
  const result = validateDddModel(model);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Domain-Driven Design modeling lab</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{SOFTWARE_ARCHITECTURE_SIMULATION_LABEL}</p>
      <p className="mt-3">Contexts: {model.contexts.map((item) => item.name).join(', ')}</p>
      <ul className="mt-2 list-disc pl-5">
        {model.elements.map((item) => (
          <li key={item.id}>{item.name} ({item.kind}) in {item.contextId}</li>
        ))}
      </ul>
      <div className="mt-3 grid gap-2 md:grid-cols-2">
        <label className="block">Name<input className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label className="block">Kind
          <select className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={kind} onChange={(event) => setKind(event.target.value as DddKind)}>
            <option value="entity">entity</option>
            <option value="value">value</option>
            <option value="aggregate">aggregate</option>
            <option value="root">root</option>
            <option value="event">event</option>
            <option value="repository">repository</option>
            <option value="context">context</option>
          </select>
        </label>
        <label className="block">Context
          <select className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={contextId} onChange={(event) => setContextId(event.target.value)}>
            {model.contexts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className="block">Aggregate id<input className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={aggregateId} onChange={(event) => setAggregateId(event.target.value)} /></label>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => {
          const trimmed = name.trim();
          if (!trimmed) return;
          setModel(addDddElement(model, {
            id: `${contextId}-${trimmed.toLowerCase().replace(/\s+/g, '-')}-${model.elements.length + 1}`,
            kind,
            name: trimmed,
            contextId,
            aggregateId: aggregateId.trim() || undefined,
          }));
          setName('');
        }}>Add element</Button>
        <Button size="sm" variant="secondary" onClick={() => setModel(addDddElement(ORDER_DDD_SCENARIO, {
          id: 'leak',
          kind: 'entity',
          name: 'LeakedLine',
          contextId: 'inventory',
          aggregateId: 'order-agg',
        }))}>Cross context leak</Button>
        <Button size="sm" variant="secondary" onClick={() => setModel(ORDER_DDD_SCENARIO)}>Reset model</Button>
      </div>
      <p className="mt-3" role="status">{result.ok ? 'The order model keeps aggregate and context boundaries.' : result.issues.join(' ')}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record DDD lab</Button>
    </section>
  );
}

function CompareLab({ onComplete }: { onComplete: () => void }) {
  const [left, setLeft] = useState<ArchitectureStyle>('modular-monolith');
  const [right, setRight] = useState<ArchitectureStyle>('microservices');
  const rows = ARCHITECTURE_STYLES.filter((item) => item.id === left || item.id === right);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Architecture pattern comparison</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Qualitative comparison. No numeric architecture score is assigned. {SOFTWARE_ARCHITECTURE_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {ARCHITECTURE_STYLES.map((item) => (
          <Button key={`l-${item.id}`} size="sm" variant={left === item.id ? 'primary' : 'secondary'} onClick={() => setLeft(item.id)}>{item.name}</Button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {ARCHITECTURE_STYLES.map((item) => (
          <Button key={`r-${item.id}`} size="sm" variant={right === item.id ? 'primary' : 'secondary'} onClick={() => setRight(item.id)}>{item.name}</Button>
        ))}
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {rows.map((item) => (
          <article key={item.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
            <h3 className="font-semibold">{item.name}</h3>
            <p>Maintainability: {item.maintainability}</p>
            <p>Complexity: {item.complexity}</p>
            <p>Deployment: {item.deployment}</p>
            <p>Testing: {item.testing}</p>
            <p>Operations: {item.operations}</p>
            <p>{item.useWhen}</p>
            <p>{item.avoidWhen}</p>
          </article>
        ))}
      </div>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record comparison lab</Button>
    </section>
  );
}

function CqrsLab({ onComplete }: { onComplete: () => void }) {
  const [state, setState] = useState<CqrsLabState>(() => emptyCqrsLab());
  const [message, setMessage] = useState('Event stream is empty. This laboratory keeps events in memory.');
  const place = () => {
    const result = handleOrderCommand(state, { type: 'PlaceOrder', id: `o${state.events.length + 1}`, total: 10 + state.events.length });
    setState(result.state);
    setMessage(result.error ?? `Placed. Events: ${result.state.events.length}`);
  };
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">CQRS and event sourcing simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">In-memory teaching model. This is not a persistent event store. {SOFTWARE_ARCHITECTURE_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={place}>Place order</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          const last = [...state.readModel].reverse().find((row) => row.status === 'placed');
          if (!last) { setMessage('No placed order to cancel.'); return; }
          const result = handleOrderCommand(state, { type: 'CancelOrder', id: last.id });
          setState(result.state);
          setMessage(result.error ?? `Cancelled ${last.id}`);
        }}>Cancel last placed</Button>
        <Button size="sm" variant="secondary" onClick={() => { setState({ ...state, readModel: [] }); setMessage('Read model cleared.'); }}>Clear projection</Button>
        <Button size="sm" variant="secondary" onClick={() => { setState(replayEvents(state)); setMessage('Projection rebuilt from the event stream.'); }}>Rebuild projection</Button>
        <Button size="sm" variant="secondary" onClick={() => { setState(takeSnapshot(state)); setMessage('Snapshot taken.'); }}>Take snapshot</Button>
        <Button size="sm" variant="secondary" onClick={() => { setState(restoreFromSnapshot({ ...state, readModel: [] })); setMessage('Restored from snapshot and later events.'); }}>Restore snapshot</Button>
        <Button size="sm" variant="secondary" onClick={() => { setState(emptyCqrsLab()); setMessage('Laboratory reset.'); }}>Reset</Button>
      </div>
      <p className="mt-3" role="status">{message}</p>
      <p>Events: {state.events.map((event) => `${event.seq}:${event.type}:${event.id}`).join(', ') || 'none'}</p>
      <p>Read model: {state.readModel.map((row) => `${row.id}:${row.status}`).join(', ') || 'empty'}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record CQRS lab</Button>
    </section>
  );
}

function RefactorLab({ onComplete }: { onComplete: () => void }) {
  const [showAfter, setShowAfter] = useState(false);
  const before = inspectPoorApp();
  const after = inspectRefactoredApp();
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Architecture refactoring lab</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{SOFTWARE_ARCHITECTURE_SIMULATION_LABEL}</p>
      <ul className="mt-3 list-disc pl-5">{before.problems.map((item) => <li key={item}>{item}</li>)}</ul>
      <p className="mt-2" role="status">{showAfter ? `After refactor, cycle: ${after.cycle ? after.cycle.join(' -> ') : 'none'}.` : `Before refactor, cycle: ${before.cycle?.join(' -> ') ?? 'none'}.`}</p>
      {showAfter ? <p>{after.boundaries.join(' ')}</p> : null}
      <Button className="mt-3" size="sm" variant="secondary" onClick={() => setShowAfter(true)}>Show refactored design</Button>
      <Button className="mt-3 ml-2" size="sm" onClick={onComplete}>Record refactor lab</Button>
    </section>
  );
}

function AdrLab({ onComplete }: { onComplete: () => void }) {
  const [draft, setDraft] = useState<AdrDraft>({
    title: '',
    context: '',
    problem: '',
    alternatives: ['', ''],
    decision: '',
    consequences: '',
    status: '',
  });
  const result = validateAdr(draft);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Architecture decision record builder</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Teaching ADR only. Product ADRs stay in the workbench. {SOFTWARE_ARCHITECTURE_SIMULATION_LABEL}</p>
      <p className="mt-2">Example: {SAMPLE_ADRS[0]?.title}</p>
      <label className="mt-3 block">Title<input className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label>
      <label className="mt-2 block">Context<textarea className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={draft.context} onChange={(event) => setDraft({ ...draft, context: event.target.value })} /></label>
      <label className="mt-2 block">Problem<textarea className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={draft.problem} onChange={(event) => setDraft({ ...draft, problem: event.target.value })} /></label>
      <label className="mt-2 block">Alternative A<input className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={draft.alternatives[0]} onChange={(event) => setDraft({ ...draft, alternatives: [event.target.value, draft.alternatives[1] ?? ''] })} /></label>
      <label className="mt-2 block">Alternative B<input className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={draft.alternatives[1]} onChange={(event) => setDraft({ ...draft, alternatives: [draft.alternatives[0] ?? '', event.target.value] })} /></label>
      <label className="mt-2 block">Decision<textarea className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={draft.decision} onChange={(event) => setDraft({ ...draft, decision: event.target.value })} /></label>
      <label className="mt-2 block">Consequences<textarea className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={draft.consequences} onChange={(event) => setDraft({ ...draft, consequences: event.target.value })} /></label>
      <label className="mt-2 block">Status
        <select className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1" value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as AdrDraft['status'] })}>
          <option value="">Select status</option>
          <option value="proposed">proposed</option>
          <option value="accepted">accepted</option>
          <option value="superseded">superseded</option>
          <option value="deprecated">deprecated</option>
        </select>
      </label>
      <p className="mt-3" role="status">{result.ok ? 'ADR quality checks passed.' : result.issues.join(' ')}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record ADR lab</Button>
    </section>
  );
}

function PathsSection({ onOpenLesson }: { onOpenLesson: (lessonId: string) => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Learning paths</h2>
      {ARCHITECTURE_PATHS.map((path) => (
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
      {ARCHITECTURE_CHALLENGES.map((challenge) => (
        <article key={challenge.id} className="mt-3">
          <h3 className="font-semibold">{challenge.title}</h3>
          <p>{challenge.requirements.join(' ')}</p>
          <p className="text-[var(--text-secondary)]">Acceptance: {challenge.evaluation.join(' ')}</p>
        </article>
      ))}
    </section>
  );
}

function SourcesSection({
  onOpenCase,
  onOpenStudio,
  onOpenPlayground,
}: {
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenPlayground: () => void;
}) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Cases, studio, and workbench</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-arch-modular-monolith-hypothetical')}>Modular monolith case</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-arch-microservices-cost-hypothetical')}>Microservices cost case</Button>
        <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Studio</Button>
        <Button size="sm" variant="secondary" onClick={onOpenPlayground}>Open workbench ADRs</Button>
      </div>
    </section>
  );
}
