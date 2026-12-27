import { useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  MATH_CHALLENGES,
  MATH_COURSE_MODULES,
  MATH_JOURNEY,
  MATH_LABS,
  MATH_LESSON_LINKS,
  MATH_PATHS,
  MATHEMATICS_ENGINEERING_SIMULATION_LABEL,
  amortizedAppend,
  bayesTheorem,
  birthdayCollision,
  colorGraph,
  compareGrowth,
  constructProof,
  countCombinatorics,
  describeSample,
  diffieHellmanToy,
  discreteProbability,
  euclidSteps,
  exploreComplexity,
  exploreGraph,
  explorePredicate,
  factorize,
  floatingPointDemo,
  gaussianSolve,
  gradientDescent,
  hamming74,
  hoareTriple,
  huffmanCodes,
  hypothesisZ,
  inductionSum,
  linearProgram2d,
  loadMathematicsEngineeringProgress,
  markMathLab,
  masteryFromMathematicsEngineering,
  maxFlowTeaching,
  modularCalc,
  multiplyMatrices,
  operateSets,
  parseCfg,
  rsaToy,
  runDfa,
  runTuring,
  saveMathematicsEngineeringProgress,
  shannonEntropy,
  simplifyBoolean,
  solveRecurrence,
  transformVector,
  traverseGraph,
  treeStats,
  truthTable,
  vennCounts,
  type MathLabId,
  type MathLabResult,
  type MathematicsEngineeringProgress,
} from '@/domain/mathematics-engineering';

const SECTIONS = [
  'Learn',
  'Sets',
  'Logic',
  'Proofs',
  'Counting',
  'Probability',
  'Graphs',
  'Numbers',
  'Algebra',
  'Algorithms',
  'Theory',
  'Information',
  'Crypto',
  'Optimization',
  'Numerics',
  'Statistics',
  'Formal',
  'Paths',
  'Interview',
  'Sources',
] as const;

type Section = (typeof SECTIONS)[number];

function LabFrame({
  title,
  objective,
  children,
  result,
  onReset,
}: {
  title: string;
  objective: string;
  children: ReactNode;
  result: MathLabResult | null;
  onReset: () => void;
}) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="mt-1 max-w-[72ch] text-xs text-[var(--text-secondary)]">{objective}</p>
        </div>
        <Button size="sm" variant="secondary" onClick={onReset} aria-label={`Reset ${title}`}>
          Reset
        </Button>
      </div>
      <p className="mt-2 text-xs text-[var(--text-muted)]">{MATHEMATICS_ENGINEERING_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
      {result ? (
        <div className="mt-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3 text-xs" role="status">
          <p className="font-medium">{result.ok ? result.output : result.error}</p>
          <p className="mt-1 text-[var(--text-muted)]">{result.exact ? 'Exact teaching result.' : 'Approximate or floating-point teaching result. Not a proof by itself.'}</p>
          <ol className="mt-2 list-decimal pl-4">
            {result.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      ) : null}
    </section>
  );
}

export function MathematicsEngineeringView({
  onOpenLesson,
  onOpenCase,
  onOpenStudio,
  onOpenAlgorithms,
  onOpenLanguage,
  onOpenSecurity,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenAlgorithms: () => void;
  onOpenLanguage: () => void;
  onOpenSecurity: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [moduleId, setModuleId] = useState(MATH_COURSE_MODULES[0].id);
  const [progress, setProgress] = useState<MathematicsEngineeringProgress>(() => loadMathematicsEngineeringProgress());
  const mastery = masteryFromMathematicsEngineering(progress);
  const persist = (next: MathematicsEngineeringProgress) => {
    setProgress(next);
    saveMathematicsEngineeringProgress(next);
  };
  const complete = (id: MathLabId) => persist(markMathLab(progress, id));
  const active = MATH_COURSE_MODULES.find((item) => item.id === moduleId) ?? MATH_COURSE_MODULES[0];

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Mathematics and theoretical computer science</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Study discrete mathematics, proofs, probability, graphs, and theory for software engineering. {MATHEMATICS_ENGINEERING_SIMULATION_LABEL}
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Mathematics sections">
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
            <>
              <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <h2 className="text-sm font-semibold">Learning journey</h2>
                <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">
                  {MATH_JOURNEY.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap gap-2">
                  {MATH_COURSE_MODULES.map((item) => (
                    <Button key={item.id} size="sm" variant={item.id === moduleId ? 'primary' : 'secondary'} onClick={() => setModuleId(item.id)}>
                      {item.title}
                    </Button>
                  ))}
                </div>
              </section>
              <article className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <h2 className="text-base font-semibold">{active.title}</h2>
                <p className="mt-2 text-[var(--text-secondary)]">{active.simple}</p>
                {active.technical.split('\n\n').map((paragraph) => (
                  <p key={paragraph} className="mt-2 max-w-[80ch] text-[var(--text-secondary)]">{paragraph}</p>
                ))}
                <p className="mt-3 overflow-x-auto font-mono text-xs">{active.diagram.join(' -> ')}</p>
                <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{active.code}</pre>
                <p className="mt-2 text-xs">Example: {active.example}</p>
                <p className="mt-1 text-xs">Exercise: {active.exercise}</p>
                <p className="mt-1 text-xs">Check: {active.assessment}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {active.prerequisites.map((id) => (
                    <Button key={id} size="sm" variant="secondary" onClick={() => onOpenLesson(id)}>{id}</Button>
                  ))}
                </div>
              </article>
              <div className="flex flex-wrap gap-2">
                {MATH_LESSON_LINKS.map((lesson) => (
                  <Button key={lesson.id} size="sm" variant="secondary" onClick={() => onOpenLesson(lesson.id)}>
                    {lesson.id} {lesson.title}
                  </Button>
                ))}
                <Button size="sm" variant="secondary" onClick={onOpenAlgorithms}>Algorithms route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenLanguage}>Language route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenSecurity}>Security route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenCurriculum}>Curriculum</Button>
                <Button size="sm" variant="secondary" onClick={onOpenNotes}>Notes</Button>
              </div>
            </>
          ) : null}
          {section === 'Sets' ? <SetsLabs onComplete={complete} /> : null}
          {section === 'Logic' ? <LogicLabs onComplete={complete} /> : null}
          {section === 'Proofs' ? <ProofLabs onComplete={complete} /> : null}
          {section === 'Counting' ? <CountLabs onComplete={complete} /> : null}
          {section === 'Probability' ? <ProbLabs onComplete={complete} /> : null}
          {section === 'Graphs' ? <GraphLabs onComplete={complete} /> : null}
          {section === 'Numbers' ? <NumberLabs onComplete={complete} /> : null}
          {section === 'Algebra' ? <AlgebraLabs onComplete={complete} /> : null}
          {section === 'Algorithms' ? <AlgoLabs onComplete={complete} /> : null}
          {section === 'Theory' ? <TheoryLabs onComplete={complete} /> : null}
          {section === 'Information' ? <InfoLabs onComplete={complete} /> : null}
          {section === 'Crypto' ? <CryptoLabs onComplete={complete} /> : null}
          {section === 'Optimization' ? <OptLabs onComplete={complete} /> : null}
          {section === 'Numerics' ? <NumericLabs onComplete={complete} /> : null}
          {section === 'Statistics' ? <StatLabs onComplete={complete} /> : null}
          {section === 'Formal' ? <FormalLabs onComplete={complete} /> : null}
          {section === 'Paths' ? (
            <ul className="grid gap-2">
              {MATH_PATHS.map((path) => (
                <li key={path.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3 text-xs">
                  <p className="font-medium">{path.title}</p>
                  <p>{path.lessonIds.join(', ')}</p>
                </li>
              ))}
            </ul>
          ) : null}
          {section === 'Interview' ? (
            <div className="grid gap-3">
              {MATH_CHALLENGES.map((challenge) => (
                <section key={challenge.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                  <h2 className="text-sm font-semibold">{challenge.title}</h2>
                  <ul className="mt-2 list-disc pl-5 text-xs">{challenge.requirements.map((item) => <li key={item}>{item}</li>)}</ul>
                </section>
              ))}
              <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Open interviews</Button>
              <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-math-index-hypothetical')}>Open a mathematics case</Button>
              <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Studio</Button>
            </div>
          ) : null}
          {section === 'Sources' ? (
            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4 text-xs">
              <h2 className="text-sm font-semibold">Sources and limits</h2>
              <p className="mt-2">Published lessons LES-019 through LES-025 remain the canonical discrete math, probability, and complexity lessons. Step 48 remains the algorithm trace route. Step 47 remains the language route.</p>
              <p className="mt-2">P versus NP is unsolved. Teaching RSA and Diffie-Hellman values are public examples, not production cryptography. Floating-point laboratories show rounding limits. Laboratories do not execute learner code on the host.</p>
              <p className="mt-2">Implemented laboratories: {MATH_LABS.length}.</p>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function SetsLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const [left, setLeft] = useState('a,b,c');
  const [right, setRight] = useState('c,d');
  const [result, setResult] = useState<MathLabResult | null>(null);
  const [venn, setVenn] = useState<MathLabResult | null>(null);
  return (
    <>
      <LabFrame title="Set theory visualizer" objective="Compute union, intersection, difference, complement, Cartesian product, or power set on bounded finite sets." result={result} onReset={() => { setLeft('a,b,c'); setRight('c,d'); setResult(null); }}>
        <input aria-label="Left set" className="rounded border px-2 py-1 text-xs" value={left} onChange={(event) => setLeft(event.target.value)} />
        <input aria-label="Right set" className="rounded border px-2 py-1 text-xs" value={right} onChange={(event) => setRight(event.target.value)} />
        <Button size="sm" onClick={() => { setResult(operateSets(left, right, 'a,b,c,d,e', 'union')); onComplete('set-theory'); }}>Union</Button>
        <Button size="sm" variant="secondary" onClick={() => { setResult(operateSets(left, right, 'a,b,c,d,e', 'intersection')); onComplete('set-theory'); }}>Intersection</Button>
        <Button size="sm" variant="secondary" onClick={() => { setResult(operateSets(left, right, 'a,b,c,d,e', 'power')); onComplete('set-theory'); }}>Power set of A</Button>
      </LabFrame>
      <LabFrame title="Venn diagram workbench" objective="Count only-A, intersection, and only-B for two finite sets." result={venn} onReset={() => setVenn(null)}>
        <Button size="sm" onClick={() => { setVenn(vennCounts(left, right)); onComplete('venn'); }}>Compute Venn counts</Button>
      </LabFrame>
    </>
  );
}

function LogicLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const [table, setTable] = useState<MathLabResult | null>(null);
  const [simp, setSimp] = useState<MathLabResult | null>(null);
  const [pred, setPred] = useState<MathLabResult | null>(null);
  return (
    <>
      <LabFrame title="Logic truth-table generator" objective="Generate a truth table for a Boolean formula in A, B, C, and D." result={table} onReset={() => setTable(null)}>
        <Button size="sm" onClick={() => { setTable(truthTable('A|B&!A', ['A', 'B'])); onComplete('truth-table'); }}>Table for A OR B AND NOT A</Button>
        <Button size="sm" variant="secondary" onClick={() => { setTable(truthTable('A->B', ['A', 'B'])); onComplete('truth-table'); }}>Reject unsupported implication token</Button>
      </LabFrame>
      <LabFrame title="Boolean algebra simplifier" objective="Apply a covered identity such as De Morgan." result={simp} onReset={() => setSimp(null)}>
        <Button size="sm" onClick={() => { setSimp(simplifyBoolean('!(A&B)')); onComplete('boolean-simplify'); }}>Simplify !(A&B)</Button>
      </LabFrame>
      <LabFrame title="Predicate logic explorer" objective="Evaluate a quantified claim on a small integer domain." result={pred} onReset={() => setPred(null)}>
        <Button size="sm" onClick={() => { setPred(explorePredicate('2,4,6', 'forall-even')); onComplete('predicate-logic'); }}>forall even on 2,4,6</Button>
        <Button size="sm" variant="secondary" onClick={() => { setPred(explorePredicate('1,2,3', 'forall-exists-greater')); onComplete('predicate-logic'); }}>forall x exists y greater</Button>
      </LabFrame>
    </>
  );
}

function ProofLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const [proof, setProof] = useState<MathLabResult | null>(null);
  const [ind, setInd] = useState<MathLabResult | null>(null);
  return (
    <>
      <LabFrame title="Proof construction workbench" objective="Read a worked proof of a standard claim." result={proof} onReset={() => setProof(null)}>
        <Button size="sm" onClick={() => { setProof(constructProof('direct')); onComplete('proof-construct'); }}>Direct proof</Button>
        <Button size="sm" variant="secondary" onClick={() => { setProof(constructProof('contradiction')); onComplete('proof-construct'); }}>Contradiction</Button>
      </LabFrame>
      <LabFrame title="Mathematical induction visualizer" objective="Check 1 + ... + n = n(n+1)/2 and show the induction outline." result={ind} onReset={() => setInd(null)}>
        <Button size="sm" onClick={() => { setInd(inductionSum(10)); onComplete('induction'); }}>Sum to 10</Button>
      </LabFrame>
    </>
  );
}

function CountLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const [result, setResult] = useState<MathLabResult | null>(null);
  return (
    <LabFrame title="Permutation and combination calculator" objective="Compute P(n,k), C(n,k), or a password search space." result={result} onReset={() => setResult(null)}>
      <Button size="sm" onClick={() => { setResult(countCombinatorics(10, 3, 'comb')); onComplete('combinatorics'); }}>C(10,3)</Button>
      <Button size="sm" variant="secondary" onClick={() => { setResult(countCombinatorics(10, 3, 'perm')); onComplete('combinatorics'); }}>P(10,3)</Button>
      <Button size="sm" variant="secondary" onClick={() => { setResult(countCombinatorics(10, 4, 'password')); onComplete('combinatorics'); }}>PIN space</Button>
    </LabFrame>
  );
}

function ProbLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const [p, setP] = useState<MathLabResult | null>(null);
  const [b, setB] = useState<MathLabResult | null>(null);
  const [y, setY] = useState<MathLabResult | null>(null);
  return (
    <>
      <LabFrame title="Probability simulator" objective="Compute a discrete probability for equally likely outcomes." result={p} onReset={() => setP(null)}>
        <Button size="sm" onClick={() => { setP(discreteProbability(1, 6)); onComplete('probability'); }}>Fair die shows 6</Button>
      </LabFrame>
      <LabFrame title="Birthday paradox simulator" objective="Compute the collision probability for n people and 365 days." result={b} onReset={() => setB(null)}>
        <Button size="sm" onClick={() => { setB(birthdayCollision(23)); onComplete('birthday'); }}>23 people</Button>
      </LabFrame>
      <LabFrame title="Bayes theorem visualizer" objective="Compute a posterior from prior, likelihood, and false-positive rate." result={y} onReset={() => setY(null)}>
        <Button size="sm" onClick={() => { setY(bayesTheorem(0.01, 0.99, 0.05)); onComplete('bayes'); }}>Rare event posterior</Button>
      </LabFrame>
    </>
  );
}

function GraphLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const nodes = 'A,B,C,D';
  const edges = 'A-B,B-C,C-A';
  const [g, setG] = useState<MathLabResult | null>(null);
  const [t, setT] = useState<MathLabResult | null>(null);
  const [c, setC] = useState<MathLabResult | null>(null);
  const [f, setF] = useState<MathLabResult | null>(null);
  return (
    <>
      <LabFrame title="Graph theory explorer" objective="Compute degrees and connected components on a bounded undirected graph." result={g} onReset={() => setG(null)}>
        <Button size="sm" onClick={() => { setG(exploreGraph(nodes, edges)); onComplete('graph-theory'); }}>Explore A-B-C and isolated D</Button>
      </LabFrame>
      <LabFrame title="Graph traversal visualizer" objective="Run BFS or DFS from a start node." result={t} onReset={() => setT(null)}>
        <Button size="sm" onClick={() => { setT(traverseGraph(nodes, edges, 'A', 'bfs')); onComplete('graph-traversal'); }}>BFS from A</Button>
      </LabFrame>
      <LabFrame title="Graph coloring simulator" objective="Apply a greedy coloring. The result is not a chromatic-number proof." result={c} onReset={() => setC(null)}>
        <Button size="sm" onClick={() => { setC(colorGraph(nodes, edges)); onComplete('graph-coloring'); }}>Greedy color</Button>
      </LabFrame>
      <LabFrame title="Maximum flow workbench" objective="Compute max flow on a fixed teaching network." result={f} onReset={() => setF(null)}>
        <Button size="sm" onClick={() => { setF(maxFlowTeaching()); onComplete('max-flow'); }}>Compute teaching max flow</Button>
      </LabFrame>
    </>
  );
}

function NumberLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const [m, setM] = useState<MathLabResult | null>(null);
  const [f, setF] = useState<MathLabResult | null>(null);
  const [e, setE] = useState<MathLabResult | null>(null);
  return (
    <>
      <LabFrame title="Modular arithmetic calculator" objective="Compute modular sums, products, or inverses." result={m} onReset={() => setM(null)}>
        <Button size="sm" onClick={() => { setM(modularCalc(7, 15, 26, 'mul')); onComplete('modular'); }}>7 * 15 mod 26</Button>
        <Button size="sm" variant="secondary" onClick={() => { setM(modularCalc(7, 0, 26, 'inv')); onComplete('modular'); }}>Inverse of 7 mod 26</Button>
      </LabFrame>
      <LabFrame title="Prime factorization explorer" objective="Factor an integer by trial division." result={f} onReset={() => setF(null)}>
        <Button size="sm" onClick={() => { setF(factorize(84)); onComplete('prime-factor'); }}>Factor 84</Button>
      </LabFrame>
      <LabFrame title="Euclidean algorithm visualizer" objective="Show Euclid steps for a gcd." result={e} onReset={() => setE(null)}>
        <Button size="sm" onClick={() => { setE(euclidSteps(48, 18)); onComplete('euclidean'); }}>gcd(48,18)</Button>
      </LabFrame>
    </>
  );
}

function AlgebraLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const [m, setM] = useState<MathLabResult | null>(null);
  const [g, setG] = useState<MathLabResult | null>(null);
  const [v, setV] = useState<MathLabResult | null>(null);
  return (
    <>
      <LabFrame title="Matrix operation workbench" objective="Multiply two matrices up to 3x3." result={m} onReset={() => setM(null)}>
        <Button size="sm" onClick={() => { setM(multiplyMatrices('1,2;3,4', '5,6;7,8')); onComplete('matrix'); }}>Multiply 2x2</Button>
      </LabFrame>
      <LabFrame title="Gaussian elimination visualizer" objective="Solve a 2x2 linear system from an augmented matrix." result={g} onReset={() => setG(null)}>
        <Button size="sm" onClick={() => { setG(gaussianSolve('2,1,5;1,3,8')); onComplete('gaussian'); }}>Solve 2x+y=5, x+3y=8</Button>
      </LabFrame>
      <LabFrame title="Vector transformation explorer" objective="Apply a named linear transform to a 2D vector." result={v} onReset={() => setV(null)}>
        <Button size="sm" onClick={() => { setV(transformVector(2, 3, 'rotate90')); onComplete('vector-transform'); }}>Rotate (2,3)</Button>
      </LabFrame>
    </>
  );
}

function AlgoLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const [r, setR] = useState<MathLabResult | null>(null);
  const [o, setO] = useState<MathLabResult | null>(null);
  const [a, setA] = useState<MathLabResult | null>(null);
  const [t, setT] = useState<MathLabResult | null>(null);
  return (
    <>
      <LabFrame title="Recurrence relation solver" objective="Evaluate a teaching recurrence on a power of two." result={r} onReset={() => setR(null)}>
        <Button size="sm" onClick={() => { setR(solveRecurrence('merge', 16)); onComplete('recurrence'); }}>Merge cost at n=16</Button>
      </LabFrame>
      <LabFrame title="Big O growth comparison" objective="Compare analytical growth values. These are not measured runtimes." result={o} onReset={() => setO(null)}>
        <Button size="sm" onClick={() => { setO(compareGrowth(16)); onComplete('big-o'); }}>Compare at n=16</Button>
      </LabFrame>
      <LabFrame title="Amortized analysis workbench" objective="Count copies during dynamic-array doubling." result={a} onReset={() => setA(null)}>
        <Button size="sm" onClick={() => { setA(amortizedAppend(8)); onComplete('amortized'); }}>8 appends</Button>
      </LabFrame>
      <LabFrame title="Tree structure visualizer" objective="Report node count and height for a complete level-order tree." result={t} onReset={() => setT(null)}>
        <Button size="sm" onClick={() => { setT(treeStats('1,2,3,4,5,6,7')); onComplete('tree'); }}>Perfect tree of 7</Button>
      </LabFrame>
    </>
  );
}

function TheoryLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const [d, setD] = useState<MathLabResult | null>(null);
  const [c, setC] = useState<MathLabResult | null>(null);
  const [t, setT] = useState<MathLabResult | null>(null);
  const [x, setX] = useState<MathLabResult | null>(null);
  return (
    <>
      <LabFrame title="DFA and NFA simulator" objective="Run a DFA that accepts an even number of 1s." result={d} onReset={() => setD(null)}>
        <Button size="sm" onClick={() => { setD(runDfa('1010')); onComplete('dfa-nfa'); }}>Run 1010</Button>
      </LabFrame>
      <LabFrame title="Context-free grammar parser explorer" objective="Check membership in a^n b^n for n at least 1." result={c} onReset={() => setC(null)}>
        <Button size="sm" onClick={() => { setC(parseCfg('aabb')); onComplete('cfg-parser'); }}>Parse aabb</Button>
        <Button size="sm" variant="secondary" onClick={() => { setC(parseCfg('aaab')); onComplete('cfg-parser'); }}>Reject aaab</Button>
      </LabFrame>
      <LabFrame title="Turing machine educational simulator" objective="Flip every bit on a bounded tape and halt." result={t} onReset={() => setT(null)}>
        <Button size="sm" onClick={() => { setT(runTuring('101')); onComplete('turing'); }}>Flip 101</Button>
      </LabFrame>
      <LabFrame title="Complexity class explorer" objective="Classify a named problem and refuse a P versus NP solution claim." result={x} onReset={() => setX(null)}>
        <Button size="sm" onClick={() => { setX(exploreComplexity('sat')); onComplete('complexity'); }}>Classify SAT</Button>
      </LabFrame>
    </>
  );
}

function InfoLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const [e, setE] = useState<MathLabResult | null>(null);
  const [h, setH] = useState<MathLabResult | null>(null);
  const [c, setC] = useState<MathLabResult | null>(null);
  return (
    <>
      <LabFrame title="Entropy calculator" objective="Compute Shannon entropy from probabilities that sum to 1." result={e} onReset={() => setE(null)}>
        <Button size="sm" onClick={() => { setE(shannonEntropy([0.5, 0.5])); onComplete('entropy'); }}>Fair coin</Button>
        <Button size="sm" variant="secondary" onClick={() => { setE(shannonEntropy([0.9, 0.1])); onComplete('entropy'); }}>Biased coin</Button>
      </LabFrame>
      <LabFrame title="Huffman coding visualizer" objective="Build a Huffman code for small frequencies." result={h} onReset={() => setH(null)}>
        <Button size="sm" onClick={() => { setH(huffmanCodes('a:5,b:2,c:1,d:1')); onComplete('huffman'); }}>Build codes</Button>
      </LabFrame>
      <LabFrame title="Error correction simulator" objective="Encode Hamming (7,4), optionally flip one bit, and correct." result={c} onReset={() => setC(null)}>
        <Button size="sm" onClick={() => { setC(hamming74('1011', 5)); onComplete('error-correction'); }}>Encode 1011 and flip bit 5</Button>
      </LabFrame>
    </>
  );
}

function CryptoLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const [r, setR] = useState<MathLabResult | null>(null);
  const [d, setD] = useState<MathLabResult | null>(null);
  return (
    <>
      <LabFrame title="RSA mathematics workbench" objective="Encrypt and decrypt with public teaching RSA values. These keys are not secure." result={r} onReset={() => setR(null)}>
        <Button size="sm" onClick={() => { setR(rsaToy(65)); onComplete('rsa-math'); }}>Encrypt 65</Button>
      </LabFrame>
      <LabFrame title="Diffie-Hellman educational simulator" objective="Compute a shared secret with public teaching parameters." result={d} onReset={() => setD(null)}>
        <Button size="sm" onClick={() => { setD(diffieHellmanToy()); onComplete('diffie-hellman'); }}>Default teaching exchange</Button>
      </LabFrame>
    </>
  );
}

function OptLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const [l, setL] = useState<MathLabResult | null>(null);
  const [g, setG] = useState<MathLabResult | null>(null);
  return (
    <>
      <LabFrame title="Linear programming visualizer" objective="Evaluate a fixed 2D linear program at its feasible vertices." result={l} onReset={() => setL(null)}>
        <Button size="sm" onClick={() => { setL(linearProgram2d()); onComplete('linear-programming'); }}>Evaluate vertices</Button>
      </LabFrame>
      <LabFrame title="Gradient descent visualizer" objective="Descend x^2 from a start value. This is not a general optimizer." result={g} onReset={() => setG(null)}>
        <Button size="sm" onClick={() => { setG(gradientDescent(4, 0.1, 5)); onComplete('gradient-descent'); }}>Five steps from 4</Button>
      </LabFrame>
    </>
  );
}

function NumericLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const [result, setResult] = useState<MathLabResult | null>(null);
  return (
    <LabFrame title="Floating-point precision explorer" objective="Show binary64 rounding and reject division by zero." result={result} onReset={() => setResult(null)}>
      <Button size="sm" onClick={() => { setResult(floatingPointDemo('add')); onComplete('floating-point'); }}>Add 0.1 and 0.2</Button>
      <Button size="sm" variant="secondary" onClick={() => { setResult(floatingPointDemo('div0')); onComplete('floating-point'); }}>Reject division by zero</Button>
    </LabFrame>
  );
}

function StatLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const [s, setS] = useState<MathLabResult | null>(null);
  const [h, setH] = useState<MathLabResult | null>(null);
  return (
    <>
      <LabFrame title="Statistical distribution simulator" objective="Compute mean, sample variance, median, and a nearest-rank p95." result={s} onReset={() => setS(null)}>
        <Button size="sm" onClick={() => { setS(describeSample('10,12,11,13,80')); onComplete('stats-distribution'); }}>Summarize sample</Button>
      </LabFrame>
      <LabFrame title="Hypothesis testing workbench" objective="Compute a z score. A z score is not a p-value by itself." result={h} onReset={() => setH(null)}>
        <Button size="sm" onClick={() => { setH(hypothesisZ(12, 10, 4, 16)); onComplete('hypothesis'); }}>Compute z</Button>
      </LabFrame>
    </>
  );
}

function FormalLabs({ onComplete }: { onComplete: (id: MathLabId) => void }) {
  const [result, setResult] = useState<MathLabResult | null>(null);
  return (
    <LabFrame title="Hoare logic verification explorer" objective="Read a worked Hoare triple or loop invariant." result={result} onReset={() => setResult(null)}>
      <Button size="sm" onClick={() => { setResult(hoareTriple('assign')); onComplete('hoare'); }}>Assignment triple</Button>
      <Button size="sm" variant="secondary" onClick={() => { setResult(hoareTriple('loop')); onComplete('hoare'); }}>Sum loop invariant</Button>
    </LabFrame>
  );
}
