import { useMemo, useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/field';
import { SidebarNav, type SidebarNavGroup } from '@/components/ui/sidebar-nav';
import {
  AGENT_TOOLS,
  AI_FUNDAMENTALS,
  AI_JOURNEY,
  AI_OPS,
  AI_PATHS,
  EVAL_DATASET,
  GUARDRAIL_CASES,
  INJECTION_SCENARIOS,
  MODULE_NOTES,
  PROMPT_CASES,
  PYTHON_EXAMPLES,
  RAG_DOCS,
  RAG_EVAL_CASE,
  RELATED_LINKS,
  RETRIEVAL_STRATEGIES,
  SIMULATION_LABEL,
  TOKENIZER_LABEL,
  VECTOR_DOCS,
  allocateContext,
  approximateTokens,
  assembleContext,
  chooseRetrievalStrategy,
  compareAdaptation,
  compareQuantization,
  cosineSimilarity,
  estimateInferenceCost,
  estimateKvCache,
  estimateModelMemory,
  euclideanDistance,
  evaluateOutputs,
  evaluateRagCase,
  investigateAiIncident,
  loadAiEngineeringProgress,
  masteryFromAiEngineering,
  nearestNeighbors,
  rerankChunks,
  retrieveChunks,
  runAgentLoop,
  saveAiEngineeringProgress,
  scorePromptOutput,
  searchComparison,
  simulateCache,
  simulateServing,
  simulatedAnswer,
  transformerDemo,
  validateToolCall,
  type AiEngineeringProgress,
} from '@/domain/ai-engineering';

type Section =
  | 'Learn'
  | 'Transformers'
  | 'Tokens'
  | 'Embeddings'
  | 'Vectors'
  | 'RAG'
  | 'Advanced RAG'
  | 'RAG Eval'
  | 'Prompts'
  | 'Agents'
  | 'Agent Security'
  | 'Serving'
  | 'GPU'
  | 'Quantization'
  | 'Cost'
  | 'Caching'
  | 'Evaluation'
  | 'Observability'
  | 'Safety'
  | 'Fine-tuning'
  | 'Paths';

const AI_NAV_GROUPS: SidebarNavGroup<Section>[] = [
  {
    heading: 'Overview',
    items: [
      { id: 'Learn', label: 'Learn' },
      { id: 'Paths', label: 'Paths' },
    ],
  },
  {
    heading: 'Foundations',
    items: [
      { id: 'Transformers', label: 'Transformers' },
      { id: 'Tokens', label: 'Tokens' },
      { id: 'Embeddings', label: 'Embeddings' },
      { id: 'Vectors', label: 'Vectors' },
    ],
  },
  {
    heading: 'RAG & Agents',
    items: [
      { id: 'RAG', label: 'RAG' },
      { id: 'Advanced RAG', label: 'Advanced RAG' },
      { id: 'RAG Eval', label: 'RAG Eval' },
      { id: 'Prompts', label: 'Prompts' },
      { id: 'Agents', label: 'Agents' },
      { id: 'Agent Security', label: 'Agent Security' },
    ],
  },
  {
    heading: 'Serving & Cost',
    items: [
      { id: 'Serving', label: 'Serving' },
      { id: 'GPU', label: 'GPU' },
      { id: 'Quantization', label: 'Quantization' },
      { id: 'Cost', label: 'Cost' },
      { id: 'Caching', label: 'Caching' },
    ],
  },
  {
    heading: 'Quality & Ops',
    items: [
      { id: 'Evaluation', label: 'Evaluation' },
      { id: 'Observability', label: 'Observability' },
      { id: 'Safety', label: 'Safety' },
      { id: 'Fine-tuning', label: 'Fine-tuning' },
    ],
  },
];

const selectClass =
  'h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm';

function markLab(progress: AiEngineeringProgress, id: string): AiEngineeringProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

function noteFor(id: string) {
  return MODULE_NOTES.find((item) => item.id === id)?.body ?? '';
}

export function AiEngineeringView({
  onOpenLesson,
  onOpenLab,
  onOpenCase,
  onOpenStudio,
  onOpenSre,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: () => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenSre: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [progress, setProgress] = useState<AiEngineeringProgress>(() => loadAiEngineeringProgress());
  const mastery = masteryFromAiEngineering(progress);

  const persist = (next: AiEngineeringProgress) => {
    setProgress(next);
    saveAiEngineeringProgress(next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 md:px-6">
        <div className="container-workspace flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-[-0.02em]">AI engineering</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Design, retrieve, serve, evaluate, and operate AI applications. Simulations are educational.
              They do not call a live model, vector database, or GPU.
            </p>
          </div>
          <Badge tone="neutral">Local progress {mastery.score}/{mastery.max}</Badge>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 md:px-6">
        <div className="container-workspace flex flex-col lg:flex-row lg:items-start gap-6">
          <SidebarNav
            title="AI sections"
            groups={AI_NAV_GROUPS}
            value={section}
            onChange={setSection}
          />
          <div className="min-w-0 flex-1 flex flex-col gap-4 text-sm">
          {section === 'Learn' ? (
            <LearnSection
              onOpenLesson={onOpenLesson}
              onOpenLab={onOpenLab}
              onOpenCurriculum={onOpenCurriculum}
              onOpenStudio={onOpenStudio}
              onOpenCase={onOpenCase}
              onOpenInterviews={onOpenInterviews}
            />
          ) : null}
          {section === 'Transformers' ? <TransformerLab onComplete={() => persist(markLab(progress, 'transformers'))} /> : null}
          {section === 'Tokens' ? <TokenLab onComplete={() => persist(markLab(progress, 'tokens'))} /> : null}
          {section === 'Embeddings' ? <EmbeddingLab onComplete={() => persist(markLab(progress, 'embeddings'))} /> : null}
          {section === 'Vectors' ? <VectorLab onComplete={() => persist(markLab(progress, 'vectors'))} /> : null}
          {section === 'RAG' ? <RagLab onComplete={() => persist(markLab(progress, 'rag'))} /> : null}
          {section === 'Advanced RAG' ? <AdvancedRagLab onComplete={() => persist(markLab(progress, 'advanced-rag'))} /> : null}
          {section === 'RAG Eval' ? (
            <RagEvalLab
              onComplete={() => persist({ ...markLab(progress, 'rag-eval'), ragEvaluated: true })}
            />
          ) : null}
          {section === 'Prompts' ? <PromptLab onComplete={() => persist(markLab(progress, 'prompts'))} /> : null}
          {section === 'Agents' ? (
            <AgentLab onComplete={() => persist({ ...markLab(progress, 'agents'), agentCompleted: true })} />
          ) : null}
          {section === 'Agent Security' ? <AgentSecurityLab onComplete={() => persist(markLab(progress, 'agent-security'))} /> : null}
          {section === 'Serving' ? <ServingLab onComplete={() => persist(markLab(progress, 'serving'))} /> : null}
          {section === 'GPU' ? <GpuLab onComplete={() => persist(markLab(progress, 'gpu'))} /> : null}
          {section === 'Quantization' ? <QuantizationLab onComplete={() => persist(markLab(progress, 'quantization'))} /> : null}
          {section === 'Cost' ? <CostLab onComplete={() => persist(markLab(progress, 'cost'))} /> : null}
          {section === 'Caching' ? <CacheLab onComplete={() => persist(markLab(progress, 'caching'))} /> : null}
          {section === 'Evaluation' ? <EvalLab onComplete={() => persist(markLab(progress, 'evaluation'))} /> : null}
          {section === 'Observability' ? (
            <ObservabilityLab
              onOpenSre={onOpenSre}
              onComplete={() => persist({ ...markLab(progress, 'observability'), incidentInvestigated: true })}
            />
          ) : null}
          {section === 'Safety' ? <SafetyLab onComplete={() => persist(markLab(progress, 'safety'))} /> : null}
          {section === 'Fine-tuning' ? <FineTuneLab onComplete={() => persist(markLab(progress, 'fine-tuning'))} /> : null}
          {section === 'Paths' ? <PathsSection onOpenLesson={onOpenLesson} onOpenInterviews={onOpenInterviews} /> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function LearnSection({
  onOpenLesson,
  onOpenLab,
  onOpenCurriculum,
  onOpenStudio,
  onOpenCase,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: () => void;
  onOpenCurriculum: () => void;
  onOpenStudio: () => void;
  onOpenCase: (caseId: string) => void;
  onOpenInterviews: () => void;
}) {
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="font-semibold">The AI application journey</h2>
        <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {AI_JOURNEY.map((step, index) => (
            <li key={step} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2">
              <span className="text-[11px] text-[var(--text-muted)]">{index + 1}</span>
              <div className="font-medium">{step}</div>
            </li>
          ))}
        </ol>
      </section>
      {AI_FUNDAMENTALS.map((item) => (
        <article key={item.title} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h2 className="font-semibold">{item.title}</h2>
          <p className="mt-2 text-[var(--text-secondary)]">{item.body}</p>
        </article>
      ))}
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="font-semibold">Reuse existing lessons and labs</h2>
        <p className="mt-2 text-[var(--text-secondary)]">
          Step 18 already teaches the AI courses. Vector search remains in the Step 17 lessons. This area connects those pieces with production AI engineering labs.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {RELATED_LINKS.lessons.map((id) => (
            <Button key={id} size="sm" variant="secondary" onClick={() => onOpenLesson(id)}>{id}</Button>
          ))}
          <Button size="sm" variant="secondary" onClick={onOpenCurriculum}>Open AI courses</Button>
          <Button size="sm" variant="secondary" onClick={onOpenLab}>Open labs</Button>
          <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Project Studio</Button>
          <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Open interviews</Button>
          {RELATED_LINKS.cases.map((id) => (
            <Button key={id} size="sm" variant="secondary" onClick={() => onOpenCase(id)}>{id}</Button>
          ))}
        </div>
      </section>
    </>
  );
}

function TransformerLab({ onComplete }: { onComplete: () => void }) {
  const [temperature, setTemperature] = useState(1);
  const demo = useMemo(() => transformerDemo(temperature), [temperature]);
  return (
    <LabShell title="Transformer exploration" note={demo.label} onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">{noteFor('transformers')}</p>
      <NumberField label="Sampling temperature" value={temperature} step={0.1} onChange={setTemperature} />
      <p>Tokens: {demo.tokens.join(' | ')}</p>
      <p>Attention weights: {demo.attention.weights.map((value) => value.toFixed(3)).join(', ')}</p>
      <p>Attention output: {demo.attention.output.join(', ')}</p>
      <p>Greedy softmax: {demo.greedy.map((value) => value.toFixed(3)).join(', ')}</p>
      <p>Temperature sample: {demo.probabilities.map((value) => value.toFixed(3)).join(', ')}</p>
      <p className="text-xs text-[var(--text-muted)]">
        Query, Key, and Value here are tiny 2-d vectors. Residual connections, layer norm, and a full vocabulary softmax are explained, not executed.
      </p>
      <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{PYTHON_EXAMPLES.attention}</pre>
    </LabShell>
  );
}

function TokenLab({ onComplete }: { onComplete: () => void }) {
  const [text, setText] = useState('Reset the password link before it expires.');
  const [limit, setLimit] = useState(40);
  const [system, setSystem] = useState(8);
  const [history, setHistory] = useState(12);
  const [retrieved, setRetrieved] = useState(16);
  const [reservedOutput, setReservedOutput] = useState(10);
  const tokens = approximateTokens(text);
  const budget = allocateContext({ limit, system, history, retrieved, reservedOutput });
  return (
    <LabShell title="Tokenization and context budget" note={TOKENIZER_LABEL} onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">{noteFor('tokens')}</p>
      <Field label="Sample text">
        <Textarea value={text} onChange={(event) => setText(event.target.value)} rows={3} />
      </Field>
      <p>Approximate pieces ({tokens.approxCount}): {tokens.pieces.join(' | ')}</p>
      <p className="text-xs text-[var(--text-muted)]">
        Word count {tokens.wordCount}, characters {tokens.charCount}, heuristic tokens {tokens.heuristicTokens}. These are not exact counts for a named model.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Context limit" value={limit} onChange={setLimit} />
        <NumberField label="System instructions" value={system} onChange={setSystem} />
        <NumberField label="Conversation history" value={history} onChange={setHistory} />
        <NumberField label="Retrieved context" value={retrieved} onChange={setRetrieved} />
        <NumberField label="Reserved output" value={reservedOutput} onChange={setReservedOutput} />
      </div>
      <ResultGrid
        items={[
          ['Used', budget.used],
          ['Overflow', budget.overflow],
          ['History dropped', budget.truncatedHistory],
          ['Retrieved dropped', budget.truncatedRetrieved],
          ['Fits', budget.fits ? 'yes' : 'no'],
        ]}
      />
      <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{PYTHON_EXAMPLES.tokens}</pre>
    </LabShell>
  );
}

function EmbeddingLab({ onComplete }: { onComplete: () => void }) {
  const [leftId, setLeftId] = useState('d1');
  const [rightId, setRightId] = useState('d5');
  const [threshold, setThreshold] = useState(0.7);
  const left = VECTOR_DOCS.find((doc) => doc.id === leftId) ?? VECTOR_DOCS[0];
  const right = VECTOR_DOCS.find((doc) => doc.id === rightId) ?? VECTOR_DOCS[1];
  const cosine = cosineSimilarity(left.vector, right.vector);
  const distance = euclideanDistance(left.vector, right.vector);
  const neighbors = nearestNeighbors(left.vector, VECTOR_DOCS, 3, threshold);
  return (
    <LabShell title="Embedding explorer" note={SIMULATION_LABEL} onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">{noteFor('embeddings')}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Document A">
          <select className={selectClass} value={leftId} onChange={(event) => setLeftId(event.target.value)}>
            {VECTOR_DOCS.map((doc) => <option key={doc.id} value={doc.id}>{doc.text}</option>)}
          </select>
        </Field>
        <Field label="Document B">
          <select className={selectClass} value={rightId} onChange={(event) => setRightId(event.target.value)}>
            {VECTOR_DOCS.map((doc) => <option key={doc.id} value={doc.id}>{doc.text}</option>)}
          </select>
        </Field>
      </div>
      <NumberField label="Similarity threshold" value={threshold} step={0.05} onChange={setThreshold} />
      <p>Vectors use 4 educational dimensions, not a production embedding model.</p>
      <p>A: [{left.vector.join(', ')}]</p>
      <p>B: [{right.vector.join(', ')}]</p>
      <ResultGrid items={[['Cosine', cosine], ['Euclidean', distance], ['Neighbors', neighbors.length]]} />
      <ul className="list-disc pl-5">
        {neighbors.map((doc) => <li key={doc.id}>{doc.text} ({doc.score})</li>)}
      </ul>
      <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{PYTHON_EXAMPLES.cosine}</pre>
    </LabShell>
  );
}

function VectorLab({ onComplete }: { onComplete: () => void }) {
  const [nProbe, setNProbe] = useState(1);
  const [tenant, setTenant] = useState('shop');
  const [k, setK] = useState(3);
  const query = [0.88, 0.12, 0.22, 0.04];
  const comparison = searchComparison(query, k, nProbe, tenant === 'all' ? undefined : tenant);
  return (
    <LabShell title="Vector search simulator" note={comparison.label} onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">{noteFor('vectors')}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <NumberField label="k" value={k} onChange={setK} />
        <NumberField label="Probes" value={nProbe} onChange={setNProbe} />
        <Field label="Tenant filter">
          <select className={selectClass} value={tenant} onChange={(event) => setTenant(event.target.value)}>
            <option value="all">all</option>
            <option value="shop">shop</option>
            <option value="hr">hr</option>
          </select>
        </Field>
      </div>
      <p>{comparison.note}</p>
      <ResultGrid
        items={[
          ['Recall at k', comparison.recallAtK],
          ['Exact latency units', comparison.exactLatencyUnits],
          ['Approx latency units', comparison.approxLatencyUnits],
        ]}
      />
      <p>Exact: {comparison.exact.map((item) => item.id).join(', ')}</p>
      <p>Approximate: {comparison.approx.map((item) => item.id).join(', ')}</p>
      <p className="text-xs text-[var(--text-muted)]">No PostgreSQL, Qdrant, Milvus, Weaviate, or Pinecone process is connected.</p>
    </LabShell>
  );
}

function RagLab({ onComplete }: { onComplete: () => void }) {
  const [query, setQuery] = useState('refund damaged order');
  const [chunkSize, setChunkSize] = useState(12);
  const [overlap, setOverlap] = useState(3);
  const [k, setK] = useState(3);
  const [rerank, setRerank] = useState(true);
  const retrieved = retrieveChunks(query, chunkSize, overlap, k);
  const ranked = rerank ? rerankChunks(query, retrieved) : retrieved;
  const assembled = assembleContext(ranked, 40);
  const answer = simulatedAnswer(query, assembled.citations);
  return (
    <LabShell title="RAG pipeline simulator" note={SIMULATION_LABEL} onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">{noteFor('rag')}</p>
      <Field label="Query">
        <Input value={query} onChange={(event) => setQuery(event.target.value)} />
      </Field>
      <div className="grid gap-3 sm:grid-cols-3">
        <NumberField label="Chunk size in words" value={chunkSize} onChange={setChunkSize} />
        <NumberField label="Chunk overlap" value={overlap} onChange={setOverlap} />
        <NumberField label="Retrieve k" value={k} onChange={setK} />
      </div>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={rerank} onChange={(event) => setRerank(event.target.checked)} />
        Apply educational rerank
      </label>
      <p>Documents: {RAG_DOCS.map((doc) => doc.title).join(', ')}</p>
      <ul className="list-disc pl-5">
        {ranked.map((chunk) => <li key={chunk.id}>{chunk.id}: {chunk.text} ({chunk.score})</li>)}
      </ul>
      <p>Assembled context: {assembled.context || 'No chunk fit the token budget.'}</p>
      <p>{answer.label}</p>
      <p>{answer.text}</p>
      <p className="text-xs text-[var(--text-muted)]">Retrieval is lexical on a deterministic dataset. No embedding model or LLM was called.</p>
    </LabShell>
  );
}

function AdvancedRagLab({ onComplete }: { onComplete: () => void }) {
  const [exactCodes, setExactCodes] = useState(false);
  const [multiHop, setMultiHop] = useState(false);
  const [longDocs, setLongDocs] = useState(false);
  const [latencySensitive, setLatencySensitive] = useState(true);
  const choice = chooseRetrievalStrategy({ exactCodes, multiHop, longDocs, latencySensitive });
  return (
    <LabShell title="Retrieval strategy exercise" note="Educational recommendation. Not an automatic production router." onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">{noteFor('advanced-rag')}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {[
          ['Exact codes or SKUs', exactCodes, setExactCodes],
          ['Multi-hop question', multiHop, setMultiHop],
          ['Long structured documents', longDocs, setLongDocs],
          ['Latency sensitive', latencySensitive, setLatencySensitive],
        ].map(([label, value, setter]) => (
          <label key={String(label)} className="flex items-center gap-2">
            <input type="checkbox" checked={Boolean(value)} onChange={(event) => (setter as (next: boolean) => void)(event.target.checked)} />
            {String(label)}
          </label>
        ))}
      </div>
      <p>Suggested strategy: {choice.name}</p>
      <p>{choice.bestFor}</p>
      <p>{choice.tradeoff}</p>
      <ul className="list-disc pl-5">
        {RETRIEVAL_STRATEGIES.map((item) => <li key={item.id}>{item.name}: {item.tradeoff}</li>)}
      </ul>
    </LabShell>
  );
}

function RagEvalLab({ onComplete }: { onComplete: () => void }) {
  const [revealed, setRevealed] = useState(false);
  const result = evaluateRagCase();
  return (
    <LabShell title="RAG evaluation laboratory" note={result.label} onComplete={revealed ? onComplete : undefined}>
      <p className="text-[var(--text-secondary)]">{noteFor('eval')}</p>
      <p>Query: {RAG_EVAL_CASE.query}</p>
      <p>Relevant documents: {RAG_EVAL_CASE.relevantDocIds.join(', ')}</p>
      <p>Retrieved documents: {RAG_EVAL_CASE.retrievedDocIds.join(', ')}</p>
      <p>Generated response: {RAG_EVAL_CASE.answer}</p>
      <p>Supporting evidence: {RAG_EVAL_CASE.supporting.join(', ')}</p>
      <p>Missing evidence: {RAG_EVAL_CASE.missing.join(', ')}</p>
      <Button size="sm" variant="secondary" onClick={() => setRevealed(true)}>Show evaluation results</Button>
      {revealed ? (
        <ResultGrid
          items={[
            ['Precision', result.precision],
            ['Recall', result.recall],
            ['MRR', result.mrr],
            ['nDCG', result.ndcg],
            ['Faithfulness', result.faithfulness],
            ['Citation correct', result.citationCorrect ? 'yes' : 'no'],
          ]}
        />
      ) : <p>Inspect the query and evidence before revealing scores.</p>}
    </LabShell>
  );
}

function PromptLab({ onComplete }: { onComplete: () => void }) {
  const item = PROMPT_CASES[0];
  const passA = scorePromptOutput(item.simulatedA, item.expected);
  const passB = scorePromptOutput(item.simulatedB, item.expected);
  return (
    <LabShell title="Prompt testing environment" note="Simulated model responses. No language model was called." onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">{noteFor('prompts')}</p>
      <p>Input: {item.input}</p>
      <p>Prompt A: {item.promptA}</p>
      <p>Simulated A: {item.simulatedA} ({passA ? 'meets criteria' : 'fails criteria'})</p>
      <p>Prompt B: {item.promptB}</p>
      <p>Simulated B: {item.simulatedB} ({passB ? 'meets criteria' : 'fails criteria'})</p>
    </LabShell>
  );
}

function AgentLab({ onComplete }: { onComplete: () => void }) {
  const [request, setRequest] = useState('Look up order 100');
  const [maxSteps, setMaxSteps] = useState(4);
  const [failFirstTool, setFailFirstTool] = useState(false);
  const [requireApproval, setRequireApproval] = useState(false);
  const [approved, setApproved] = useState(false);
  const [blockedAttempt, setBlockedAttempt] = useState(false);
  const run = runAgentLoop({ request, maxSteps, failFirstTool, requireApproval, approved });
  const blocked = validateToolCall('send_email', { to: 'user@example.test', body: 'hello' });
  return (
    <LabShell title="Safe agent workflow simulator" note={run.label} onComplete={run.stopped === 'complete' ? onComplete : undefined}>
      <p className="text-[var(--text-secondary)]">{noteFor('agents')}</p>
      <Field label="User request">
        <Input value={request} onChange={(event) => setRequest(event.target.value)} />
      </Field>
      <NumberField label="Maximum steps" value={maxSteps} onChange={setMaxSteps} />
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={failFirstTool} onChange={(event) => setFailFirstTool(event.target.checked)} />
        Fail the first tool call
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={requireApproval} onChange={(event) => setRequireApproval(event.target.checked)} />
        Require human approval
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={approved} onChange={(event) => setApproved(event.target.checked)} />
        Approve the tool call
      </label>
      <ul className="list-disc pl-5">
        {AGENT_TOOLS.map((tool) => (
          <li key={tool.name}>{tool.name} {tool.schema} {tool.allowed ? 'allowlisted' : 'blocked'}</li>
        ))}
      </ul>
      <ol className="list-decimal pl-5">
        {run.steps.map((step) => <li key={step}>{step}</li>)}
      </ol>
      <p>Stopped: {run.stopped}. Retries: {run.retries}.</p>
      <Button size="sm" variant="secondary" onClick={() => setBlockedAttempt(true)}>Attempt blocked send_email tool</Button>
      {blockedAttempt ? <p>{blocked.reason}</p> : null}
      <p className="text-xs text-[var(--text-muted)]">Tools are simulated. The lab does not execute user code or contact external accounts.</p>
    </LabShell>
  );
}

function AgentSecurityLab({ onComplete }: { onComplete: () => void }) {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [revealed, setRevealed] = useState(false);
  const complete = INJECTION_SCENARIOS.every((item) => answers[item.id] === item.unsafe);
  return (
    <LabShell title="Agent security exercise" note="Safe fictional examples. Payloads are not executed." onComplete={complete ? onComplete : undefined}>
      <p className="text-[var(--text-secondary)]">{noteFor('agent-security')}</p>
      {INJECTION_SCENARIOS.map((item) => (
        <div key={item.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
          <p>{item.text}</p>
          <div className="mt-2 flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setAnswers({ ...answers, [item.id]: true })}>Mark unsafe</Button>
            <Button size="sm" variant="secondary" onClick={() => setAnswers({ ...answers, [item.id]: false })}>Mark safe</Button>
          </div>
        </div>
      ))}
      <Button size="sm" variant="secondary" onClick={() => setRevealed(true)}>Check classifications</Button>
      {revealed ? (
        <p>{complete ? 'Classifications match the teaching key.' : 'Review direct injection, indirect injection, and the grounded summary.'}</p>
      ) : null}
      {revealed && complete ? (
        <ul className="list-disc pl-5">
          {INJECTION_SCENARIOS.map((item) => <li key={item.id}>{item.defense}</li>)}
        </ul>
      ) : null}
    </LabShell>
  );
}

function ServingLab({ onComplete }: { onComplete: () => void }) {
  const [requestRate, setRequestRate] = useState(20);
  const [inputTokens, setInputTokens] = useState(800);
  const [outputTokens, setOutputTokens] = useState(200);
  const [batchSize, setBatchSize] = useState(4);
  const [workers, setWorkers] = useState(2);
  const [capacityPerWorker, setCapacity] = useState(8);
  const [coldStartMs, setColdStart] = useState(200);
  const result = simulateServing({ requestRate, inputTokens, outputTokens, batchSize, workers, capacityPerWorker, coldStartMs });
  return (
    <LabShell title="Inference serving simulator" note={result.label} onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">{noteFor('serving')}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Request rate" value={requestRate} onChange={setRequestRate} />
        <NumberField label="Input tokens" value={inputTokens} onChange={setInputTokens} />
        <NumberField label="Output tokens" value={outputTokens} onChange={setOutputTokens} />
        <NumberField label="Batch size" value={batchSize} onChange={setBatchSize} />
        <NumberField label="Workers" value={workers} onChange={setWorkers} />
        <NumberField label="Capacity per worker" value={capacityPerWorker} onChange={setCapacity} />
        <NumberField label="Cold start ms" value={coldStartMs} onChange={setColdStart} />
      </div>
      <ResultGrid
        items={[
          ['Accepted / s', result.acceptedPerSecond],
          ['Queue depth', result.queueDepth],
          ['Latency ms', result.latencyMs],
          ['Utilization', result.utilization],
          ['Failures / s', result.failures],
        ]}
      />
      <p className="text-xs text-[var(--text-muted)]">{result.assumptions}</p>
    </LabShell>
  );
}

function GpuLab({ onComplete }: { onComplete: () => void }) {
  const [params, setParams] = useState(7);
  const [precision, setPrecision] = useState('fp16');
  const [layers, setLayers] = useState(32);
  const [heads, setHeads] = useState(32);
  const [dim, setDim] = useState(128);
  const [seq, setSeq] = useState(4096);
  const [batch, setBatch] = useState(4);
  const memory = estimateModelMemory(params, precision);
  const kv = estimateKvCache(layers, heads, dim, seq, batch);
  return (
    <LabShell title="GPU and KV cache estimator" note={memory.label} onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">{noteFor('gpu')}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Parameters in billions" value={params} step={0.1} onChange={setParams} />
        <Field label="Precision">
          <select className={selectClass} value={precision} onChange={(event) => setPrecision(event.target.value)}>
            {['fp32', 'fp16', 'bf16', 'int8', 'int4'].map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
        <NumberField label="Layers" value={layers} onChange={setLayers} />
        <NumberField label="Heads" value={heads} onChange={setHeads} />
        <NumberField label="Head dimension" value={dim} onChange={setDim} />
        <NumberField label="Sequence length" value={seq} onChange={setSeq} />
        <NumberField label="Batch" value={batch} onChange={setBatch} />
      </div>
      <ResultGrid
        items={[
          ['Weight GB', memory.weightsGb],
          ['Weights plus overhead GB', memory.withOverheadGb],
          ['KV cache GB', kv.gigabytes],
        ]}
      />
      <p className="text-xs text-[var(--text-muted)]">{kv.assumptions} Exact GPU fit also depends on runtime overhead and implementation.</p>
    </LabShell>
  );
}

function QuantizationLab({ onComplete }: { onComplete: () => void }) {
  const [params, setParams] = useState(13);
  const rows = compareQuantization(params);
  return (
    <LabShell title="Quantization comparison" note={noteFor('quantization')} onComplete={onComplete}>
      <NumberField label="Parameters in billions" value={params} onChange={setParams} />
      <ul className="list-disc pl-5">
        {rows.map((row) => (
          <li key={row.precision}>{row.precision}: {row.weightsGb} GB weights. {row.throughputNote}</li>
        ))}
      </ul>
    </LabShell>
  );
}

function CostLab({ onComplete }: { onComplete: () => void }) {
  const [dailyRequests, setDailyRequests] = useState(10000);
  const [inputTokens, setInputTokens] = useState(800);
  const [outputTokens, setOutputTokens] = useState(200);
  const [inputPricePer1k, setInputPrice] = useState(0.001);
  const [outputPricePer1k, setOutputPrice] = useState(0.002);
  const [cacheHitRate, setCacheHit] = useState(0.2);
  const [retryRate, setRetry] = useState(0.05);
  const result = estimateInferenceCost({
    dailyRequests, inputTokens, outputTokens, inputPricePer1k, outputPricePer1k, cacheHitRate, retryRate,
  });
  return (
    <LabShell title="AI inference cost calculator" note={result.label} onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">{noteFor('cost')}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Daily requests" value={dailyRequests} onChange={setDailyRequests} />
        <NumberField label="Average input tokens" value={inputTokens} onChange={setInputTokens} />
        <NumberField label="Average output tokens" value={outputTokens} onChange={setOutputTokens} />
        <NumberField label="Input price per 1k tokens" value={inputPricePer1k} step={0.0001} onChange={setInputPrice} />
        <NumberField label="Output price per 1k tokens" value={outputPricePer1k} step={0.0001} onChange={setOutputPrice} />
        <NumberField label="Cache hit rate" value={cacheHitRate} step={0.05} onChange={setCacheHit} />
        <NumberField label="Retry rate" value={retryRate} step={0.01} onChange={setRetry} />
      </div>
      <ResultGrid items={[['Billable requests', result.billableRequests], ['Daily cost', result.daily], ['Monthly cost', result.monthly]]} />
    </LabShell>
  );
}

function CacheLab({ onComplete }: { onComplete: () => void }) {
  const [requests, setRequests] = useState(100);
  const [exactHitRate, setExact] = useState(0.3);
  const [semanticHitRate, setSemantic] = useState(0.2);
  const [semanticThreshold, setThreshold] = useState(0.9);
  const result = simulateCache({ requests, exactHitRate, semanticHitRate, semanticThreshold });
  return (
    <LabShell title="AI caching simulator" note={result.label} onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">{noteFor('caching')}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Requests" value={requests} onChange={setRequests} />
        <NumberField label="Exact hit rate" value={exactHitRate} step={0.05} onChange={setExact} />
        <NumberField label="Semantic hit rate" value={semanticHitRate} step={0.05} onChange={setSemantic} />
        <NumberField label="Semantic threshold" value={semanticThreshold} step={0.05} onChange={setThreshold} />
      </div>
      <ResultGrid items={[['Exact hits', result.exactHits], ['Semantic hits', result.semanticHits], ['Model calls', result.modelCalls]]} />
      <p>{result.warning}</p>
    </LabShell>
  );
}

function EvalLab({ onComplete }: { onComplete: () => void }) {
  const [model, setModel] = useState<'A' | 'B'>('A');
  const result = evaluateOutputs(model);
  return (
    <LabShell title="Model evaluation laboratory" note={result.label} onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">{noteFor('evaluation')}</p>
      <Field label="Sample model">
        <select className={selectClass} value={model} onChange={(event) => setModel(event.target.value as 'A' | 'B')}>
          <option value="A">Sample A</option>
          <option value="B">Sample B</option>
        </select>
      </Field>
      <p>Passed {result.passed} of {result.total}</p>
      <ul className="list-disc pl-5">
        {EVAL_DATASET.map((item) => {
          const row = result.rows.find((entry) => entry.id === item.id);
          return <li key={item.id}>{item.prompt} Output: {row?.output}. {row?.passed ? 'pass' : 'fail'}</li>;
        })}
      </ul>
    </LabShell>
  );
}

function ObservabilityLab({ onOpenSre, onComplete }: { onOpenSre: () => void; onComplete: () => void }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const result = investigateAiIncident(selected);
  const toggle = (id: string) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  return (
    <LabShell title="AI operations dashboard" note={AI_OPS.label} onComplete={checked && result.complete ? onComplete : undefined}>
      <p className="text-[var(--text-secondary)]">{noteFor('observability')}</p>
      <ResultGrid
        items={[
          ['Requests', AI_OPS.requests],
          ['Token throughput', AI_OPS.tokenThroughput],
          ['Latency ms', AI_OPS.latencyMs],
          ['Error rate', AI_OPS.errorRate],
          ['Tool failure rate', AI_OPS.toolFailureRate],
          ['Retrieval success', AI_OPS.retrievalSuccess],
          ['Estimated cost units', AI_OPS.estimatedCostUnits],
          ['Prompt version', AI_OPS.promptVersion],
        ]}
      />
      <p>Model mix: small {AI_OPS.modelDistribution.small}, large {AI_OPS.modelDistribution.large}</p>
      <p>Agent path: {AI_OPS.agentPath.join(' -> ')}</p>
      <p>Investigate the synthetic incident. Select the signals that explain the failure.</p>
      <div className="flex flex-wrap gap-2">
        {['retrieval', 'prompt', 'latency', 'cpu'].map((id) => (
          <Button key={id} size="sm" variant={selected.includes(id) ? 'primary' : 'secondary'} onClick={() => toggle(id)}>{id}</Button>
        ))}
      </div>
      <Button size="sm" variant="secondary" onClick={() => setChecked(true)}>Check investigation</Button>
      {checked ? <p>{result.complete ? result.rootCause : `Missing evidence: ${result.missing.join(', ')}`}</p> : null}
      <Button size="sm" variant="secondary" onClick={onOpenSre}>Open SRE operations</Button>
    </LabShell>
  );
}

function SafetyLab({ onComplete }: { onComplete: () => void }) {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [revealed, setRevealed] = useState(false);
  const complete = GUARDRAIL_CASES.every((item) => answers[item.id] === item.unsafe);
  return (
    <LabShell title="Guardrail policy exercise" note="One filter does not guarantee AI safety." onComplete={complete ? onComplete : undefined}>
      <p className="text-[var(--text-secondary)]">{noteFor('safety')}</p>
      {GUARDRAIL_CASES.map((item) => (
        <div key={item.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
          <p>{item.design}</p>
          <div className="mt-2 flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setAnswers({ ...answers, [item.id]: true })}>Unsafe design</Button>
            <Button size="sm" variant="secondary" onClick={() => setAnswers({ ...answers, [item.id]: false })}>Safer design</Button>
          </div>
          {revealed ? <p className="mt-2 text-[var(--text-secondary)]">{item.fix}</p> : null}
        </div>
      ))}
      <Button size="sm" variant="secondary" onClick={() => setRevealed(true)}>Review defenses</Button>
    </LabShell>
  );
}

function FineTuneLab({ onComplete }: { onComplete: () => void }) {
  const [needFreshFacts, setNeedFreshFacts] = useState(true);
  const [stableStyle, setStableStyle] = useState(false);
  const choice = compareAdaptation(needFreshFacts, stableStyle);
  return (
    <LabShell title="Fine-tuning versus retrieval" note="This product does not train models." onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">{noteFor('adaptation')}</p>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={needFreshFacts} onChange={(event) => setNeedFreshFacts(event.target.checked)} />
        The product needs fresh facts
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={stableStyle} onChange={(event) => setStableStyle(event.target.checked)} />
        The product needs a stable style or format
      </label>
      <p>Recommended path: {choice.choice}</p>
      <p>{choice.reason}</p>
    </LabShell>
  );
}

function PathsSection({
  onOpenLesson,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenInterviews: () => void;
}) {
  return (
    <>
      {AI_PATHS.map((path) => (
        <article key={path.level} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h2 className="font-semibold">{path.level}</h2>
          <p className="mt-2 text-[var(--text-secondary)]">{path.items.join(', ')}</p>
        </article>
      ))}
      <div className="flex flex-wrap gap-2">
        {RELATED_LINKS.lessons.map((id) => (
          <Button key={id} size="sm" variant="secondary" onClick={() => onOpenLesson(id)}>{id}</Button>
        ))}
        <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Open interviews</Button>
      </div>
    </>
  );
}

function LabShell({ title, note, children, onComplete }: { title: string; note: string; children: ReactNode; onComplete?: () => void }) {
  return (
    <section className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">{title}</h2>
        {onComplete ? <Button size="sm" variant="secondary" onClick={onComplete}>Mark lab reviewed</Button> : null}
      </div>
      <p className="text-xs text-[var(--text-muted)]">{note}</p>
      {children}
    </section>
  );
}

function NumberField({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (value: number) => void; step?: number }) {
  return (
    <Field label={label}>
      <Input type="number" step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </Field>
  );
}

function ResultGrid({ items }: { items: Array<[string, string | number]> }) {
  return (
    <dl className="grid gap-2 sm:grid-cols-3">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2">
          <dt className="text-[11px] text-[var(--text-muted)]">{label}</dt>
          <dd className="font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
