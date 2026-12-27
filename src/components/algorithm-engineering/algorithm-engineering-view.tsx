import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import {
  ALGORITHM_COURSE_MODULES,
  ALGORITHM_DESIGN_PROMPTS,
  ALGORITHM_INTERVIEW_PROMPTS,
  ALGORITHM_JOURNEY,
  ALGORITHM_LESSON_LINKS,
  ALGORITHM_LIMITS,
  ALGORITHM_PATHS,
  ALGORITHM_REFERENCES,
  ALGORITHM_REFERENCES_VERIFIED_ON,
  ALGORITHM_SIMULATION_LABEL,
  COMPLEXITY_SNIPPETS,
  COMPLEXITY_THEORY_NOTES,
  GREEDY_EXERCISES,
  MinHeap,
  SegmentTree,
  TeachingHashTable,
  TeachingTrie,
  UnionFind,
  analyzeSnippet,
  analyticalSortModel,
  avlInorder,
  avlInsert,
  bellmanFord,
  bfs,
  binarySearch,
  bstDelete,
  bstInorder,
  bstInsert,
  bstSearch,
  btreeInsert,
  btreeKeys,
  btreeSearch,
  createBTree,
  dfs,
  dijkstra,
  editDistance,
  evaluate3Sat,
  fibonacciBottomUp,
  fibonacciTopDown,
  generateSortInput,
  insertionSortTrace,
  isVertexCover,
  kmpMatch,
  knapsack01,
  kruskal,
  loadAlgorithmEngineeringProgress,
  longestCommonSubsequence,
  masteryFromAlgorithmEngineering,
  naiveMatch,
  parseGraphEdges,
  parseIntList,
  prefixFunction,
  prim,
  randomizedQuickSort,
  rbInorder,
  rbInsert,
  reconstructPath,
  reservoirSample,
  saveAlgorithmEngineeringProgress,
  sortTrace,
  topologicalSort,
  type AlgorithmEngineeringProgress,
  type AvlNode,
  type BstNode,
  type BTreeNode,
  type RbNode,
  type SortAlgorithm,
  type TeachingGraph,
} from '@/domain/algorithm-engineering';

const SECTIONS = [
  'Learn',
  'Complexity',
  'Sort',
  'Structures',
  'DP',
  'Graphs',
  'Strings',
  'Random',
  'Theory',
  'Performance',
  'Paths',
  'Interview',
  'Sources',
] as const;

type Section = (typeof SECTIONS)[number];

function markLab(progress: AlgorithmEngineeringProgress, id: string): AlgorithmEngineeringProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function AlgorithmEngineeringView({
  onOpenLesson,
  onOpenCase,
  onOpenStudio,
  onOpenLab,
  onOpenDatabase,
  onOpenLanguage,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenLab: (labId: string) => void;
  onOpenDatabase: () => void;
  onOpenLanguage: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [progress, setProgress] = useState<AlgorithmEngineeringProgress>(() => loadAlgorithmEngineeringProgress());
  const mastery = masteryFromAlgorithmEngineering(progress);

  const persist = (next: AlgorithmEngineeringProgress) => {
    setProgress(next);
    saveAlgorithmEngineeringProgress(next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Algorithm engineering</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Learn how to choose structures, prove algorithms, and reason about cost.
              Laboratories run the documented dfs-algo-v1 models. They do not execute learner code or report measured benchmarks.
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Algorithm engineering sections">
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
              onOpenLab={onOpenLab}
              onOpenDatabase={onOpenDatabase}
              onOpenLanguage={onOpenLanguage}
              onOpenNotes={onOpenNotes}
              onOpenCurriculum={onOpenCurriculum}
            />
          ) : null}
          {section === 'Complexity' ? <ComplexitySection onComplete={() => persist({ ...markLab(progress, 'complexity'), complexityCompleted: true })} /> : null}
          {section === 'Sort' ? <SortSection onComplete={() => persist({ ...markLab(progress, 'sort'), sortCompleted: true })} /> : null}
          {section === 'Structures' ? <StructuresSection onComplete={() => persist({ ...markLab(progress, 'structures'), structuresCompleted: true })} /> : null}
          {section === 'DP' ? <DpSection onComplete={() => persist({ ...markLab(progress, 'dp'), dpCompleted: true })} /> : null}
          {section === 'Graphs' ? <GraphSection onComplete={() => persist({ ...markLab(progress, 'graphs'), graphCompleted: true })} /> : null}
          {section === 'Strings' ? <StringSection onComplete={() => persist({ ...markLab(progress, 'strings'), stringCompleted: true })} /> : null}
          {section === 'Random' ? <RandomSection onComplete={() => persist({ ...markLab(progress, 'random'), randomCompleted: true })} /> : null}
          {section === 'Theory' ? <TheorySection onComplete={() => persist({ ...markLab(progress, 'theory'), theoryCompleted: true })} /> : null}
          {section === 'Performance' ? <PerformanceSection onComplete={() => persist({ ...markLab(progress, 'performance'), performanceCompleted: true })} /> : null}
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
  onOpenLab,
  onOpenDatabase,
  onOpenLanguage,
  onOpenNotes,
  onOpenCurriculum,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenLab: (labId: string) => void;
  onOpenDatabase: () => void;
  onOpenLanguage: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
}) {
  const [moduleId, setModuleId] = useState(ALGORITHM_COURSE_MODULES[0].id);
  const current = ALGORITHM_COURSE_MODULES.find((item) => item.id === moduleId) ?? ALGORITHM_COURSE_MODULES[0];
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Learning journey</h2>
        <ol className="mt-2 list-decimal pl-5">{ALGORITHM_JOURNEY.map((item) => <li key={item}>{item}</li>)}</ol>
        <p className="mt-3 text-[var(--text-secondary)]">{ALGORITHM_SIMULATION_LABEL}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ALGORITHM_LESSON_LINKS.map((lesson) => (
            <Button key={lesson.id} size="sm" variant="secondary" onClick={() => onOpenLesson(lesson.id)}>{lesson.id}</Button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => onOpenLab('dsa-hashing')}>Open existing hash lab</Button>
          <Button size="sm" variant="secondary" onClick={() => onOpenLab('btree-acid')}>Open existing B+ tree lab</Button>
          <Button size="sm" variant="secondary" onClick={onOpenDatabase}>Open database engineering</Button>
          <Button size="sm" variant="secondary" onClick={onOpenLanguage}>Open language engineering</Button>
          <Button size="sm" variant="secondary" onClick={onOpenNotes}>Open notes</Button>
          <Button size="sm" variant="secondary" onClick={onOpenCurriculum}>Open curriculum</Button>
          <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Project Studio</Button>
          <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-postgres-btree-indexes')}>Open B-tree case</Button>
        </div>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap gap-1.5">
          {ALGORITHM_COURSE_MODULES.map((item) => (
            <Button key={item.id} size="sm" variant={item.id === moduleId ? 'primary' : 'secondary'} onClick={() => setModuleId(item.id)}>
              {item.title}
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
        <h2 className="text-base font-semibold">Greedy decision exercises</h2>
        <ul className="mt-2 space-y-2">
          {GREEDY_EXERCISES.map((item) => (
            <li key={item.id}>
              <p className="font-medium">{item.prompt}</p>
              <p className="text-[var(--text-secondary)]">{item.answer}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Algorithm design prompts</h2>
        <ul className="mt-2 list-disc pl-5">{ALGORITHM_DESIGN_PROMPTS.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
    </>
  );
}

function ComplexitySection({ onComplete }: { onComplete: () => void }) {
  const [snippetId, setSnippetId] = useState<string>(COMPLEXITY_SNIPPETS[0].id);
  const analyzed = analyzeSnippet(snippetId);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Complexity analyzer</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Lab A. Objective: analyze a documented snippet and name time and space cost. This analyzer does not parse arbitrary learner code.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {COMPLEXITY_SNIPPETS.map((item) => (
          <Button key={item.id} size="sm" variant={item.id === snippetId ? 'primary' : 'secondary'} onClick={() => setSnippetId(item.id)}>{item.title}</Button>
        ))}
      </div>
      {analyzed.ok ? (
        <>
          <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{analyzed.snippet.code}</pre>
          <p className="mt-2">Time: {analyzed.snippet.time}. Space: {analyzed.snippet.space}.</p>
          <p className="mt-1 text-[var(--text-secondary)]">{analyzed.snippet.reason}</p>
        </>
      ) : <p role="alert">{analyzed.reason}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={onComplete}>Record complexity evidence</Button>
        <Button size="sm" variant="ghost" onClick={() => setSnippetId(COMPLEXITY_SNIPPETS[0].id)}>Reset</Button>
      </div>
    </section>
  );
}

function SortSection({ onComplete }: { onComplete: () => void }) {
  const [raw, setRaw] = useState('5, 1, 4, 2, 8');
  const [algorithm, setAlgorithm] = useState<SortAlgorithm>('insertion');
  const [compareAlgo, setCompareAlgo] = useState<SortAlgorithm>('merge');
  const [size, setSize] = useState('5');
  const [seed, setSeed] = useState('7');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const parsed = useMemo(() => {
    try {
      return { values: parseIntList(raw), error: null as string | null };
    } catch (caught) {
      return { values: null, error: caught instanceof Error ? caught.message : 'Enter a bounded integer array.' };
    }
  }, [raw]);
  const trace = useMemo(() => {
    if (!parsed.values) return null;
    try {
      return sortTrace(algorithm, parsed.values);
    } catch {
      return null;
    }
  }, [parsed.values, algorithm]);
  const compared = useMemo(() => {
    if (!parsed.values) return null;
    try {
      return sortTrace(compareAlgo, parsed.values);
    } catch {
      return null;
    }
  }, [parsed.values, compareAlgo]);
  useEffect(() => {
    if (!playing || !trace) return undefined;
    const id = window.setInterval(() => {
      setStep((value) => {
        if (value >= trace.steps.length - 1) {
          setPlaying(false);
          return value;
        }
        return value + 1;
      });
    }, 350);
    return () => window.clearInterval(id);
  }, [playing, trace]);
  const parseError = parsed.error ?? (parsed.values && !trace ? 'This algorithm rejected the current array.' : null);
  const current = trace?.steps[Math.min(step, (trace.steps.length || 1) - 1)];
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Sorting visualizer</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Lab B. Objective: generate a bounded array, then step the actual comparisons and writes. Arrays are limited to {ALGORITHM_LIMITS.maxArrayLength} values.</p>
      <Field label="Input array">
        <Input aria-label="Sorting input array" value={raw} onChange={(event) => { setRaw(event.target.value); setStep(0); setPlaying(false); }} />
      </Field>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <Field label="Generated size">
          <Input aria-label="Generated array size" value={size} onChange={(event) => setSize(event.target.value)} />
        </Field>
        <Field label="Generation seed">
          <Input aria-label="Array generation seed" value={seed} onChange={(event) => setSeed(event.target.value)} />
        </Field>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => {
          const length = Number(size);
          const nextSeed = Number(seed);
          if (!Number.isInteger(length) || !Number.isInteger(nextSeed)) return;
          setRaw(generateSortInput(length, nextSeed).join(', '));
          setStep(0);
          setPlaying(false);
        }}>Generate array</Button>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {(['insertion', 'merge', 'quick', 'heap', 'counting'] as const).map((item) => (
          <Button key={item} size="sm" variant={algorithm === item ? 'primary' : 'secondary'} onClick={() => { setAlgorithm(item); setStep(0); setPlaying(false); }}>{item}</Button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {(['insertion', 'merge', 'quick', 'heap', 'counting'] as const).map((item) => (
          <Button key={`compare-${item}`} size="sm" variant={compareAlgo === item ? 'primary' : 'secondary'} onClick={() => setCompareAlgo(item)}>Compare {item}</Button>
        ))}
      </div>
      {trace && current ? (
        <>
          <p className="mt-3 font-mono text-xs">{current.array.join(', ') || '(empty)'}</p>
          <p className="mt-1">{current.note}</p>
          <p className="mt-1 text-[var(--text-secondary)]">Compared indexes: {current.compared.join(', ') || 'none'}. Written indexes: {current.swapped.join(', ') || 'none'}.</p>
          <p className="mt-1 text-[var(--text-secondary)]">Comparisons {trace.comparisons}. Writes {trace.writes}. {trace.complexity}</p>
          <p className="mt-1 text-[var(--text-secondary)]">Stable: {trace.stable ? 'yes' : 'no'}. In place: {trace.inPlace ? 'yes' : 'no'}.</p>
          <p className="mt-1">Sorted result: {trace.output.join(', ')}</p>
          {compared ? <p className="mt-1 text-[var(--text-secondary)]">{compareAlgo} on the same input: {compared.comparisons} comparisons and {compared.writes} writes.</p> : null}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => { setPlaying(false); setStep((value) => Math.max(0, value - 1)); }}>Previous step</Button>
            <Button size="sm" variant="secondary" onClick={() => { setPlaying(false); setStep((value) => Math.min(trace.steps.length - 1, value + 1)); }}>Next step</Button>
            <Button size="sm" variant="secondary" onClick={() => setPlaying((value) => !value)}>{playing ? 'Pause' : 'Play'}</Button>
            <Button size="sm" variant="ghost" onClick={() => { setRaw('5, 1, 4, 2, 8'); setAlgorithm('insertion'); setCompareAlgo('merge'); setSize('5'); setSeed('7'); setStep(0); setPlaying(false); }}>Reset</Button>
            <Button size="sm" variant="primary" onClick={onComplete}>Record sort evidence</Button>
          </div>
          <p className="mt-2 text-xs text-[var(--text-muted)]">Step {Math.min(step, trace.steps.length - 1) + 1} of {trace.steps.length}.</p>
        </>
      ) : <p role="alert">{parseError ?? 'Enter a bounded integer array.'}</p>}
      <div className="mt-3">
        <p className="font-medium">Binary search on a sorted copy</p>
        <SearchOnSorted raw={raw} />
      </div>
    </section>
  );
}

function SearchOnSorted({ raw }: { raw: string }) {
  const [target, setTarget] = useState('4');
  const result = useMemo(() => {
    try {
      const values = parseIntList(raw).slice().sort((a, b) => a - b);
      return binarySearch(values, Number(target));
    } catch {
      return null;
    }
  }, [raw, target]);
  return (
    <div className="mt-2">
      <Field label="Search target">
        <Input aria-label="Binary search target" value={target} onChange={(event) => setTarget(event.target.value)} />
      </Field>
      {result ? <p className="mt-2">Binary search index {result.index}. Comparisons {result.comparisons}.</p> : <p role="alert">Search needs a bounded integer array.</p>}
    </div>
  );
}

function seedHashTable(mode: 'chaining' | 'linear'): TeachingHashTable {
  const next = new TeachingHashTable(mode, 3);
  next.set('ab', '1');
  next.set('ba', '2');
  return next;
}

function seedHeap(): MinHeap {
  const next = new MinHeap();
  for (const value of [5, 1, 4]) next.push(value);
  return next;
}

function seedTrie(): TeachingTrie {
  const next = new TeachingTrie();
  next.insert('cat');
  next.insert('car');
  return next;
}

function seedUnionFind(): UnionFind {
  const next = new UnionFind(5);
  next.union(0, 1);
  next.union(1, 2);
  return next;
}

function StructuresSection({ onComplete }: { onComplete: () => void }) {
  const [hashKey, setHashKey] = useState('ab');
  const [hashMode, setHashMode] = useState<'chaining' | 'linear'>('chaining');
  const [hashLog, setHashLog] = useState('Insert colliding keys ab and ba.');
  const [hashRevision, setHashRevision] = useState(0);
  const [table, setTable] = useState(() => seedHashTable('chaining'));
  const [bstKeys, setBstKeys] = useState('5, 2, 8');
  const [bstQuery, setBstQuery] = useState('2');
  const [avlKeys, setAvlKeys] = useState('30, 20, 10');
  const [rbKeys, setRbKeys] = useState('10, 20, 30');
  const [heapValue, setHeapValue] = useState('0');
  const [heapRevision, setHeapRevision] = useState(0);
  const [trieWord, setTrieWord] = useState('can');
  const [triePrefix, setTriePrefix] = useState('ca');
  const [trieRevision, setTrieRevision] = useState(0);
  const [segmentIndex, setSegmentIndex] = useState('1');
  const [segmentValue, setSegmentValue] = useState('10');
  const [segmentRevision, setSegmentRevision] = useState(0);
  const [unionA, setUnionA] = useState('2');
  const [unionB, setUnionB] = useState('3');
  const [unionRevision, setUnionRevision] = useState(0);
  const [btreeKeysRaw, setBtreeKeysRaw] = useState('10, 20, 5, 6, 12');
  const [btreeQuery, setBtreeQuery] = useState('12');
  const bst = useMemo(() => {
    try {
      return parseIntList(bstKeys, ALGORITHM_LIMITS.maxTreeKeys).reduce<BstNode | null>((root, key) => bstInsert(root, key), null);
    } catch {
      return null;
    }
  }, [bstKeys]);
  const avl = useMemo(() => {
    try {
      return parseIntList(avlKeys, ALGORITHM_LIMITS.maxTreeKeys).reduce<AvlNode | null>((root, key) => avlInsert(root, key), null);
    } catch {
      return null;
    }
  }, [avlKeys]);
  const rb = useMemo(() => {
    try {
      return parseIntList(rbKeys, ALGORITHM_LIMITS.maxTreeKeys).reduce<RbNode | null>((root, key) => rbInsert(root, key), null);
    } catch {
      return null;
    }
  }, [rbKeys]);
  const [heap, setHeap] = useState(seedHeap);
  const [trie, setTrie] = useState(seedTrie);
  const [segment, setSegment] = useState(() => new SegmentTree([1, 3, 5, 7]));
  const [uf, setUf] = useState(seedUnionFind);
  const btree = useMemo(() => {
    try {
      return parseIntList(btreeKeysRaw, ALGORITHM_LIMITS.maxTreeKeys).reduce<BTreeNode>((root, key) => btreeInsert(root, key), createBTree());
    } catch {
      return null;
    }
  }, [btreeKeysRaw]);
  void hashRevision;
  void heapRevision;
  void trieRevision;
  void segmentRevision;
  void unionRevision;

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Data structure explorer</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Lab C. Objective: insert, search, delete, and inspect invariants. The existing hash lab and Step 46 B+ tree lab remain the production-oriented companions.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant={hashMode === 'chaining' ? 'primary' : 'secondary'} onClick={() => { setHashMode('chaining'); setTable(seedHashTable('chaining')); setHashLog('Switched to separate chaining.'); }}>Chaining</Button>
        <Button size="sm" variant={hashMode === 'linear' ? 'primary' : 'secondary'} onClick={() => { setHashMode('linear'); setTable(seedHashTable('linear')); setHashLog('Switched to linear probing.'); }}>Linear probing</Button>
      </div>
      <Field label="Hash key">
        <Input aria-label="Hash table key" value={hashKey} onChange={(event) => setHashKey(event.target.value)} />
      </Field>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => {
          try {
            table.set(hashKey, hashKey);
            setHashRevision((value) => value + 1);
            setHashLog(`Stored ${hashKey}. Lookup ${hashKey} = ${table.get(hashKey) ?? 'missing'}. Load ${table.loadFactor().toFixed(2)}.`);
          } catch (caught) {
            setHashLog(caught instanceof Error ? caught.message : 'Hash insert rejected.');
          }
        }}>Insert hash key</Button>
        <Button size="sm" variant="secondary" onClick={() => setHashLog(`Lookup ${hashKey} = ${table.get(hashKey) ?? 'missing'}.`)}>Search hash key</Button>
      </div>
      <p className="mt-2">{hashLog}</p>
      <p className="mt-2">Seeded collisions: ab -&gt; {table.get('ab')}, ba -&gt; {table.get('ba')}.</p>
      <Field label="BST keys">
        <Input aria-label="BST keys" value={bstKeys} onChange={(event) => setBstKeys(event.target.value)} />
      </Field>
      <Field label="BST search or delete key">
        <Input aria-label="BST query key" value={bstQuery} onChange={(event) => setBstQuery(event.target.value)} />
      </Field>
      <p className="mt-1">BST inorder: {bst ? bstInorder(bst).join(', ') : 'invalid keys'}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => {
          const key = Number(bstQuery);
          setHashLog(Number.isInteger(key) ? `BST search ${key}: ${bstSearch(bst, key) ? 'found' : 'missing'}.` : 'BST query needs an integer.');
        }}>Search BST</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          const key = Number(bstQuery);
          if (!Number.isInteger(key) || !bst) return;
          const next = bstDelete(bst, key);
          setBstKeys(next ? bstInorder(next).join(', ') : '');
        }}>Delete BST key</Button>
      </div>
      <Field label="AVL keys">
        <Input aria-label="AVL keys" value={avlKeys} onChange={(event) => setAvlKeys(event.target.value)} />
      </Field>
      <p className="mt-1">AVL root {avl?.key ?? 'none'}. Inorder: {avl ? avlInorder(avl).join(', ') : 'invalid keys'}</p>
      <Field label="Red-black keys">
        <Input aria-label="Red-black keys" value={rbKeys} onChange={(event) => setRbKeys(event.target.value)} />
      </Field>
      <p className="mt-1">Red-black inorder: {rb ? rbInorder(rb).join(', ') : 'invalid keys'}</p>
      <Field label="Heap value">
        <Input aria-label="Heap value" value={heapValue} onChange={(event) => setHeapValue(event.target.value)} />
      </Field>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => {
          const value = Number(heapValue);
          if (!Number.isInteger(value)) return;
          try {
            heap.push(value);
            setHeapRevision((current) => current + 1);
          } catch {
            setHashLog('Heap is full.');
          }
        }}>Push heap</Button>
        <Button size="sm" variant="secondary" onClick={() => { heap.pop(); setHeapRevision((current) => current + 1); }}>Pop heap</Button>
      </div>
      <p className="mt-2">Min-heap: {heap.values().join(', ') || 'empty'}. Peek {heap.peek() ?? 'none'}.</p>
      <Field label="Trie word">
        <Input aria-label="Trie word" value={trieWord} onChange={(event) => setTrieWord(event.target.value)} />
      </Field>
      <Field label="Trie prefix">
        <Input aria-label="Trie prefix" value={triePrefix} onChange={(event) => setTriePrefix(event.target.value)} />
      </Field>
      <Button size="sm" className="mt-2" variant="secondary" onClick={() => {
        try {
          trie.insert(trieWord);
          setTrieRevision((value) => value + 1);
        } catch (caught) {
          setHashLog(caught instanceof Error ? caught.message : 'Trie insert rejected.');
        }
      }}>Insert trie word</Button>
      <p className="mt-1">Trie autocomplete {triePrefix}: {trie.autocomplete(triePrefix).join(', ') || 'none'}.</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <Field label="Segment index">
          <Input aria-label="Segment tree index" value={segmentIndex} onChange={(event) => setSegmentIndex(event.target.value)} />
        </Field>
        <Field label="Segment value">
          <Input aria-label="Segment tree value" value={segmentValue} onChange={(event) => setSegmentValue(event.target.value)} />
        </Field>
      </div>
      <Button size="sm" className="mt-2" variant="secondary" onClick={() => {
        const index = Number(segmentIndex);
        const value = Number(segmentValue);
        if (!Number.isInteger(index) || !Number.isInteger(value)) return;
        try {
          segment.update(index, value);
          setSegmentRevision((current) => current + 1);
        } catch (caught) {
          setHashLog(caught instanceof Error ? caught.message : 'Segment update rejected.');
        }
      }}>Update segment tree</Button>
      <p className="mt-1">Segment tree range 1..2 sum: {segment.query(1, 2)}.</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <Field label="Union left">
          <Input aria-label="Union-find left" value={unionA} onChange={(event) => setUnionA(event.target.value)} />
        </Field>
        <Field label="Union right">
          <Input aria-label="Union-find right" value={unionB} onChange={(event) => setUnionB(event.target.value)} />
        </Field>
      </div>
      <Button size="sm" className="mt-2" variant="secondary" onClick={() => {
        const left = Number(unionA);
        const right = Number(unionB);
        if (!Number.isInteger(left) || !Number.isInteger(right)) return;
        try {
          uf.union(left, right);
          setUnionRevision((value) => value + 1);
        } catch (caught) {
          setHashLog(caught instanceof Error ? caught.message : 'Union rejected.');
        }
      }}>Union items</Button>
      <p className="mt-1">Union-find connected 0 and 2: {uf.connected(0, 2) ? 'yes' : 'no'}. Connected {unionA} and {unionB}: {(() => {
        const left = Number(unionA);
        const right = Number(unionB);
        if (!Number.isInteger(left) || !Number.isInteger(right) || left < 0 || right < 0 || left > 4 || right > 4) return 'invalid';
        return uf.connected(left, right) ? 'yes' : 'no';
      })()}.</p>
      <Field label="B-tree keys">
        <Input aria-label="B-tree keys" value={btreeKeysRaw} onChange={(event) => setBtreeKeysRaw(event.target.value)} />
      </Field>
      <Field label="B-tree search key">
        <Input aria-label="B-tree search key" value={btreeQuery} onChange={(event) => setBtreeQuery(event.target.value)} />
      </Field>
      <p className="mt-1">B-tree keys: {btree ? btreeKeys(btree).join(', ') : 'invalid keys'}. Search {btreeQuery}: {btree && Number.isInteger(Number(btreeQuery)) ? (btreeSearch(btree, Number(btreeQuery)) ? 'found' : 'missing') : 'invalid'}.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={onComplete}>Record structure evidence</Button>
        <Button size="sm" variant="ghost" onClick={() => {
          setHashKey('ab');
          setHashMode('chaining');
          setHashLog('Insert colliding keys ab and ba.');
          setBstKeys('5, 2, 8');
          setBstQuery('2');
          setAvlKeys('30, 20, 10');
          setRbKeys('10, 20, 30');
          setHeapValue('0');
          setTrieWord('can');
          setTriePrefix('ca');
          setSegmentIndex('1');
          setSegmentValue('10');
          setUnionA('2');
          setUnionB('3');
          setBtreeKeysRaw('10, 20, 5, 6, 12');
          setBtreeQuery('12');
          setTable(seedHashTable('chaining'));
          setHeap(seedHeap());
          setTrie(seedTrie());
          setSegment(new SegmentTree([1, 3, 5, 7]));
          setUf(seedUnionFind());
          setHashRevision(0);
          setHeapRevision(0);
          setTrieRevision(0);
          setSegmentRevision(0);
          setUnionRevision(0);
        }}>Reset</Button>
      </div>
    </section>
  );
}

function DpSection({ onComplete }: { onComplete: () => void }) {
  const [weights, setWeights] = useState('2, 3, 4');
  const [values, setValues] = useState('3, 4, 5');
  const [capacity, setCapacity] = useState('5');
  const [left, setLeft] = useState('ABCB');
  const [right, setRight] = useState('BDCAB');
  const [fibN, setFibN] = useState('6');
  const [fillRow, setFillRow] = useState(0);
  const knapsack = useMemo(() => {
    try {
      return knapsack01(parseIntList(weights, ALGORITHM_LIMITS.maxDpDimension), parseIntList(values, ALGORITHM_LIMITS.maxDpDimension), Number(capacity));
    } catch {
      return null;
    }
  }, [weights, values, capacity]);
  const lcs = useMemo(() => {
    try {
      return longestCommonSubsequence(left, right);
    } catch {
      return null;
    }
  }, [left, right]);
  const edit = useMemo(() => {
    try {
      return editDistance(left, right);
    } catch {
      return null;
    }
  }, [left, right]);
  const fib = useMemo(() => {
    const n = Number(fibN);
    if (!Number.isInteger(n)) return null;
    try {
      return { bottom: fibonacciBottomUp(n), top: fibonacciTopDown(n) };
    } catch {
      return null;
    }
  }, [fibN]);
  const visibleRows = lcs ? Math.min(fillRow + 1, lcs.table.length) : 0;
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Dynamic programming workbench</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Lab D. Objective: define a bounded state, inspect transitions, step table filling, and reconstruct one solution. Tables stay within {ALGORITHM_LIMITS.maxDpDimension}.</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        <Field label="Knapsack weights">
          <Input aria-label="Knapsack weights" value={weights} onChange={(event) => setWeights(event.target.value)} />
        </Field>
        <Field label="Knapsack values">
          <Input aria-label="Knapsack values" value={values} onChange={(event) => setValues(event.target.value)} />
        </Field>
        <Field label="Capacity">
          <Input aria-label="Knapsack capacity" value={capacity} onChange={(event) => setCapacity(event.target.value)} />
        </Field>
      </div>
      {knapsack ? (
        <>
          <p className="mt-2">{knapsack.explanation}</p>
          <p className="mt-1">Knapsack value {knapsack.value}. Reconstruction: {knapsack.reconstruction.join('; ') || 'none'}.</p>
          <DpTable table={knapsack.table} />
        </>
      ) : <p role="alert">Knapsack inputs must be bounded non-negative integers of equal length.</p>}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Field label="LCS left string">
          <Input aria-label="LCS left string" value={left} onChange={(event) => { setLeft(event.target.value); setFillRow(0); }} />
        </Field>
        <Field label="LCS right string">
          <Input aria-label="LCS right string" value={right} onChange={(event) => { setRight(event.target.value); setFillRow(0); }} />
        </Field>
      </div>
      {lcs ? (
        <>
          <p className="mt-2">{lcs.explanation}</p>
          <p className="mt-1">LCS length {lcs.value}. One subsequence: {lcs.reconstruction.join('') || 'empty'}.</p>
          <DpTable table={lcs.table.slice(0, visibleRows)} />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setFillRow((value) => Math.max(0, value - 1))}>Previous table row</Button>
            <Button size="sm" variant="secondary" onClick={() => setFillRow((value) => Math.min(lcs.table.length - 1, value + 1))}>Next table row</Button>
          </div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Showing rows 0 through {visibleRows - 1} of the LCS table.</p>
        </>
      ) : <p role="alert">LCS strings must stay inside the documented bound.</p>}
      {edit ? (
        <>
          <p className="mt-3">{edit.explanation}</p>
          <p className="mt-1">Edit distance {edit.value}.</p>
        </>
      ) : null}
      <Field label="Fibonacci n">
        <Input aria-label="Fibonacci n" value={fibN} onChange={(event) => setFibN(event.target.value)} />
      </Field>
      {fib ? (
        <>
          <p className="mt-2">Bottom-up table: {fib.bottom.join(', ')}.</p>
          <p className="mt-1">Top-down memoized value: {fib.top.value}. Cache: {fib.top.cache.map((value) => value ?? '-').join(', ')}.</p>
          <p className="mt-1 text-[var(--text-secondary)]">Space optimization keeps only the previous Fibonacci values. The full table is shown so the recurrence stays visible.</p>
        </>
      ) : <p role="alert">Fibonacci n must be a bounded integer.</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={onComplete}>Record DP evidence</Button>
        <Button size="sm" variant="ghost" onClick={() => { setWeights('2, 3, 4'); setValues('3, 4, 5'); setCapacity('5'); setLeft('ABCB'); setRight('BDCAB'); setFibN('6'); setFillRow(0); }}>Reset</Button>
      </div>
    </section>
  );
}

function DpTable({ table }: { table: number[][] }) {
  return (
    <div className="mt-2 overflow-x-auto">
      <table className="text-left text-xs">
        <tbody>
          {table.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => <td key={cellIndex} className="border border-[var(--border-subtle)] px-1.5 py-1">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const SAMPLE_EDGES = '0-1:1, 1-2:2, 0-2:4, 2-3:3';
const NEGATIVE_EDGES = '0-1:4, 0-2:5, 1-2:-2';
const TOPO_EDGES = '0-1:1, 0-2:1, 1-2:1';

function GraphSection({ onComplete }: { onComplete: () => void }) {
  const [algorithm, setAlgorithm] = useState<'bfs' | 'dfs' | 'dijkstra' | 'bellman' | 'kruskal' | 'prim' | 'topo'>('bfs');
  const [nodeCount, setNodeCount] = useState('4');
  const [directed, setDirected] = useState(false);
  const [edgeText, setEdgeText] = useState(SAMPLE_EDGES);
  const [goal, setGoal] = useState('3');
  const [step, setStep] = useState(0);
  const parsed = useMemo(() => {
    const count = Number(nodeCount);
    if (!Number.isInteger(count)) return { graph: null as TeachingGraph | null, error: 'Node count must be an integer.' };
    try {
      return {
        graph: { nodeCount: count, directed, edges: parseGraphEdges(edgeText, count) } satisfies TeachingGraph,
        error: null as string | null,
      };
    } catch (caught) {
      return { graph: null, error: caught instanceof Error ? caught.message : 'Enter a bounded graph.' };
    }
  }, [nodeCount, directed, edgeText]);
  const run = useMemo(() => {
    if (!parsed.graph) return null;
    try {
      if (algorithm === 'bfs') return bfs(parsed.graph, 0);
      if (algorithm === 'dfs') return dfs(parsed.graph, 0);
      if (algorithm === 'dijkstra') return dijkstra(parsed.graph, 0);
      if (algorithm === 'bellman') return bellmanFord(parsed.graph, 0);
      if (algorithm === 'kruskal') return kruskal(parsed.graph);
      if (algorithm === 'prim') return prim(parsed.graph);
      return topologicalSort(parsed.graph);
    } catch (caught) {
      return {
        label: ALGORITHM_SIMULATION_LABEL,
        ok: false,
        reason: caught instanceof Error ? caught.message : 'The graph laboratory rejected this input.',
        order: [],
        distances: [],
        predecessors: [],
        steps: [],
      };
    }
  }, [parsed.graph, algorithm]);
  const current = run?.steps[Math.min(step, Math.max(0, (run.steps.length || 1) - 1))];
  const path = run?.ok && parsed.graph && Number.isInteger(Number(goal))
    ? reconstructPath(run.predecessors, 0, Number(goal))
    : null;
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Graph algorithm workbench</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Lab E. Objective: edit a bounded graph, run a documented algorithm, and inspect distances, predecessors, or refused constraints. Graphs stay at most {ALGORITHM_LIMITS.maxGraphNodes} nodes.</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <Field label="Node count">
          <Input aria-label="Graph node count" value={nodeCount} onChange={(event) => { setNodeCount(event.target.value); setStep(0); }} />
        </Field>
        <Field label="Path goal">
          <Input aria-label="Shortest path goal" value={goal} onChange={(event) => setGoal(event.target.value)} />
        </Field>
      </div>
      <Field label="Edges as from-to:weight">
        <Input aria-label="Graph edges" value={edgeText} onChange={(event) => { setEdgeText(event.target.value); setStep(0); }} />
      </Field>
      <label className="mt-2 flex items-center gap-2">
        <input type="checkbox" checked={directed} onChange={(event) => { setDirected(event.target.checked); setStep(0); }} />
        Directed graph
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        {(['bfs', 'dfs', 'dijkstra', 'bellman', 'kruskal', 'prim', 'topo'] as const).map((item) => (
          <Button key={item} size="sm" variant={algorithm === item ? 'primary' : 'secondary'} onClick={() => { setAlgorithm(item); setStep(0); }}>{item}</Button>
        ))}
        <Button size="sm" variant="secondary" onClick={() => { setNodeCount('3'); setDirected(true); setEdgeText(NEGATIVE_EDGES); setAlgorithm('dijkstra'); setStep(0); }}>Toggle negative edge</Button>
        <Button size="sm" variant="secondary" onClick={() => { setNodeCount('3'); setDirected(true); setEdgeText(TOPO_EDGES); setAlgorithm('topo'); setStep(0); }}>Load topological sample</Button>
      </div>
      {parsed.graph ? <p className="mt-3">Edges: {parsed.graph.edges.map((edge) => `${edge.from}-${edge.to}:${edge.weight}`).join(', ') || 'none'}</p> : null}
      {parsed.error ? <p className="mt-2" role="alert">{parsed.error}</p> : null}
      {run && run.ok ? (
        <>
          <p className="mt-2">Order or tree nodes: {run.order.join(', ') || 'see distances'}.</p>
          <p className="mt-1">Visited: {(current?.visited ?? []).join(', ') || 'none'}.</p>
          <p className="mt-1">Distances: {run.distances.map((value, index) => `${index}:${value ?? 'unreachable'}`).join(', ')}</p>
          <p className="mt-1">Predecessors: {run.predecessors.map((value, index) => `${index}:${value ?? '-'}`).join(', ')}</p>
          <p className="mt-1">Path to {goal}: {path ? path.join(' -> ') : 'none or not applicable'}.</p>
          {run.result !== undefined ? <p className="mt-1">Result: {String(run.result)}</p> : null}
          {current ? <p className="mt-1">{current.note}</p> : null}
        </>
      ) : run ? <p className="mt-2" role="alert">{run.reason}</p> : null}
      {run ? (
        <div className="mt-2 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => setStep((value) => Math.max(0, value - 1))}>Previous graph step</Button>
          <Button size="sm" variant="secondary" onClick={() => setStep((value) => Math.min(Math.max(0, run.steps.length - 1), value + 1))}>Next graph step</Button>
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={onComplete}>Record graph evidence</Button>
        <Button size="sm" variant="ghost" onClick={() => { setAlgorithm('bfs'); setNodeCount('4'); setDirected(false); setEdgeText(SAMPLE_EDGES); setGoal('3'); setStep(0); }}>Reset</Button>
      </div>
    </section>
  );
}

function StringSection({ onComplete }: { onComplete: () => void }) {
  const [text, setText] = useState('ABABCABAB');
  const [pattern, setPattern] = useState('ABAB');
  const [step, setStep] = useState(0);
  const matched = useMemo(() => {
    try {
      return kmpMatch(text, pattern);
    } catch {
      return null;
    }
  }, [text, pattern]);
  const naive = useMemo(() => {
    try {
      return naiveMatch(text, pattern);
    } catch {
      return null;
    }
  }, [text, pattern]);
  const current = matched?.steps[Math.min(step, Math.max(0, (matched.steps.length || 1) - 1))];
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">String algorithm explorer</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Lab F. Objective: inspect the KMP prefix function, step the search, and compare it with naive matching. Strings are limited to {ALGORITHM_LIMITS.maxStringLength} characters.</p>
      <Field label="Text">
        <Input aria-label="String text" value={text} onChange={(event) => { setText(event.target.value); setStep(0); }} />
      </Field>
      <Field label="Pattern">
        <Input aria-label="String pattern" value={pattern} onChange={(event) => { setPattern(event.target.value); setStep(0); }} />
      </Field>
      {matched && naive ? (
        <>
          <p className="mt-2">Prefix function: {(matched.prefix ?? prefixFunction(pattern)).join(', ') || 'empty'}</p>
          <p className="mt-1">Match indexes: {matched.indexes.join(', ') || 'none'}</p>
          <p className="mt-1 text-[var(--text-secondary)]">KMP comparisons: {matched.comparisons}. Naive comparisons: {naive.comparisons}.</p>
          <p className="mt-1">{current}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setStep((value) => Math.max(0, value - 1))}>Previous string step</Button>
            <Button size="sm" variant="secondary" onClick={() => setStep((value) => Math.min(matched.steps.length - 1, value + 1))}>Next string step</Button>
          </div>
        </>
      ) : <p role="alert">Keep the text and pattern inside the documented length bound.</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={onComplete}>Record string evidence</Button>
        <Button size="sm" variant="ghost" onClick={() => { setText('ABABCABAB'); setPattern('ABAB'); setStep(0); }}>Reset</Button>
      </div>
    </section>
  );
}

function RandomSection({ onComplete }: { onComplete: () => void }) {
  const [seed, setSeed] = useState('7');
  const parsed = Number(seed);
  const sorted = Number.isInteger(parsed) ? randomizedQuickSort([5, 1, 4, 2, 8, 3], parsed) : null;
  const sample = Number.isInteger(parsed) ? reservoirSample([1, 2, 3, 4, 5, 6, 7, 8], 3, parsed) : null;
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Randomized algorithm simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Lab G. Objective: reproduce randomized quicksort and reservoir sampling from a documented seed.</p>
      <Field label="Seed">
        <Input aria-label="Random seed" value={seed} onChange={(event) => setSeed(event.target.value)} />
      </Field>
      {sorted && sample ? (
        <>
          <p className="mt-2">Sorted output: {sorted.output.join(', ')}</p>
          <p className="mt-1">Pivot sequence: {sorted.pivots.join(', ')}</p>
          <p className="mt-1">Reservoir sample: {sample.sample.join(', ')}</p>
          <p className="mt-1 text-[var(--text-secondary)]">{sorted.label}</p>
        </>
      ) : <p role="alert">Enter an integer seed.</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={onComplete}>Record random evidence</Button>
        <Button size="sm" variant="ghost" onClick={() => setSeed('7')}>Reset seed</Button>
      </div>
    </section>
  );
}

function TheorySection({ onComplete }: { onComplete: () => void }) {
  const [assignA, setAssignA] = useState(false);
  const [assignB, setAssignB] = useState(false);
  const [assignC, setAssignC] = useState(false);
  const [coverText, setCoverText] = useState('1');
  const sat = evaluate3Sat(
    [{ literals: [{ variable: 'a', negated: false }, { variable: 'b', negated: true }, { variable: 'c', negated: false }] }],
    { a: assignA, b: assignB, c: assignC },
  );
  const coverNodes = coverText.split(/[,\s]+/).map((part) => part.trim()).filter(Boolean).map((part) => Number(part));
  const coverValid = coverNodes.every((node) => Number.isInteger(node)) && isVertexCover(3, [[0, 1], [1, 2]], coverNodes);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Complexity theory explorer</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Lab H. Objective: verify tiny certificates and keep unsolved claims labeled as unsolved. Checking a certificate is not a solver.</p>
      <ul className="mt-2 list-disc pl-5">{COMPLEXITY_THEORY_NOTES.map((note) => <li key={note}>{note}</li>)}</ul>
      <p className="mt-3 font-medium">3-SAT clause (a or not b or c)</p>
      <div className="mt-2 flex flex-wrap gap-3">
        <label className="flex items-center gap-2"><input type="checkbox" checked={assignA} onChange={(event) => setAssignA(event.target.checked)} /> a true</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={assignB} onChange={(event) => setAssignB(event.target.checked)} /> b true</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={assignC} onChange={(event) => setAssignC(event.target.checked)} /> c true</label>
      </div>
      <p className="mt-2">3-SAT assignment check: {sat.ok ? 'satisfied' : `failed clause ${sat.failedClause}`}.</p>
      <Field label="Proposed vertex cover">
        <Input aria-label="Proposed vertex cover" value={coverText} onChange={(event) => setCoverText(event.target.value)} />
      </Field>
      <p className="mt-1">Vertex cover on edges 0-1 and 1-2: {coverValid ? 'valid' : 'invalid'}.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={onComplete}>Record theory evidence</Button>
        <Button size="sm" variant="ghost" onClick={() => { setAssignA(false); setAssignB(false); setAssignC(false); setCoverText('1'); }}>Reset</Button>
      </div>
    </section>
  );
}

function PerformanceSection({ onComplete }: { onComplete: () => void }) {
  const [n, setN] = useState('8');
  const size = Number(n);
  const model = Number.isInteger(size) ? analyticalSortModel(size) : null;
  const bounded = Number.isInteger(size) && size >= 1 && size <= ALGORITHM_LIMITS.maxArrayLength ? size : null;
  const sortedTrace = bounded ? insertionSortTrace(Array.from({ length: bounded }, (_, index) => index + 1)) : null;
  const reverseTrace = bounded ? insertionSortTrace(Array.from({ length: bounded }, (_, index) => bounded - index)) : null;
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Algorithm performance lab</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Lab I. Objective: compare analytical costs and controlled input distributions. This laboratory does not invent measured runtimes.</p>
      <Field label="Input size n">
        <Input aria-label="Performance input size" value={n} onChange={(event) => setN(event.target.value)} />
      </Field>
      {model ? (
        <>
          <p className="mt-2">Insertion sort worst-case comparisons: {model.insertionWorstComparisons}</p>
          <p className="mt-1">Merge sort comparison upper model: {model.mergeComparisonsUpper}</p>
          <p className="mt-1 text-[var(--text-secondary)]">{model.note}</p>
          <p className="mt-1 text-[var(--text-secondary)]">{model.label}</p>
        </>
      ) : <p role="alert">Enter an integer n.</p>}
      {sortedTrace && reverseTrace ? (
        <>
          <p className="mt-2">Insertion trace on a sorted array of length {bounded}: {sortedTrace.comparisons} comparisons.</p>
          <p className="mt-1">Insertion trace on a reverse array of length {bounded}: {reverseTrace.comparisons} comparisons.</p>
        </>
      ) : <p className="mt-2 text-[var(--text-secondary)]">Trace comparison uses n from 1 to {ALGORITHM_LIMITS.maxArrayLength}.</p>}
      <p className="mt-2">Insertion trace on 1,2,3 uses {insertionSortTrace([1, 2, 3]).comparisons} comparisons.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={onComplete}>Record performance evidence</Button>
        <Button size="sm" variant="ghost" onClick={() => setN('8')}>Reset</Button>
      </div>
    </section>
  );
}

function PathsSection({ onOpenLesson }: { onOpenLesson: (lessonId: string) => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Learning paths</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Paths reuse published lessons. Completing a laboratory does not mark a learner as an expert.</p>
      <ul className="mt-3 space-y-2">
        {ALGORITHM_PATHS.map((path) => (
          <li key={path.id}>
            <p className="font-medium">{path.title}</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {path.lessons.map((lessonId) => (
                <Button key={lessonId} size="sm" variant="secondary" onClick={() => onOpenLesson(lessonId)}>{lessonId}</Button>
              ))}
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
      <ul className="mt-2 space-y-2">
        {ALGORITHM_INTERVIEW_PROMPTS.map((item) => (
          <li key={item.question}>
            <p className="font-medium">{item.question}</p>
            <p className="text-[var(--text-secondary)]">{item.answer}</p>
          </li>
        ))}
      </ul>
      <div className="mt-3">
        <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Open Question Bank</Button>
      </div>
    </section>
  );
}

function SourcesSection({ onOpenCase }: { onOpenCase: (caseId: string) => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Sources</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Verified on {ALGORITHM_REFERENCES_VERIFIED_ON}. These pages describe products. This app does not run PostgreSQL or Redis.</p>
      <ul className="mt-2 list-disc pl-5">
        {ALGORITHM_REFERENCES.map((item) => (
          <li key={item.url}><a className="text-[var(--accent)]" href={item.url}>{item.title}</a>. {item.note}</li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-postgres-btree-indexes')}>PostgreSQL B-tree case</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-redis-eviction-docs')}>Redis eviction case</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-dijkstra-negative-hypothetical')}>Hypothetical negative-weight case</Button>
      </div>
    </section>
  );
}
