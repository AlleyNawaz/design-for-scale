import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AI_ML_LAB_SPECS } from '@/data/ai-ml/labs';
import type { AiLabSpec } from '@/data/ai-ml/types';
import {
  activationValue,
  backpropStepLinear,
  bayesPosterior,
  calculateTokenCost,
  computeRagRecallAndFaithfulness,
  confusionMetrics,
  conv2dSinglePatch,
  dotProduct,
  estimateLlmVram,
  estimateServingLatency,
  estimateTokens,
  evaluateAgentBudget,
  gradientDescent1D,
  kMeansStep,
  linearRegressionPredict,
  loraTrainableParams,
  matMul2x2,
  normalPdf,
  recommendAiArchitecture,
  sampleWithTemperature,
  scaledDotProductAttention,
  sigmoid,
  simulateDriftPsi,
  singleNeuronForward,
  softmax,
} from '@/domain/ai-ml-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

function AiLabBody({ spec }: { spec: AiLabSpec }) {
  const [lr, setLr] = useState(0.1);
  const [prior, setPrior] = useState(0.01);
  const [z, setZ] = useState(0);
  const [fp, setFp] = useState(20);
  const [actFn, setActFn] = useState<'relu' | 'leaky_relu' | 'sigmoid' | 'tanh' | 'gelu'>('relu');
  const [temp, setTemp] = useState(0.7);
  const [prec, setPrec] = useState<'fp32' | 'fp16' | 'int8' | 'int4'>('int4');
  const [rank, setRank] = useState(16);
  const [steps, setSteps] = useState(2);
  const [drifted, setDrifted] = useState(false);
  const [privateDocs, setPrivateDocs] = useState(true);
  const [multiStep, setMultiStep] = useState(false);

  const n = spec.number;
  if (n === 1) return <div role="status" aria-live="polite" className="font-mono-tabular">dot([1,2,3], [4,5,6]) = {dotProduct([1, 2, 3], [4, 5, 6])} | dot([1,0], [0,1]) = {dotProduct([1, 0], [0, 1])} (orthogonal)</div>;
  if (n === 2) return <div role="status" aria-live="polite" className="font-mono-tabular">[[1,2],[3,4]] x I = {JSON.stringify(matMul2x2([1, 2, 3, 4], [1, 0, 0, 1]))}</div>;
  if (n === 3 || n === 4 || n === 20) {
    const r = gradientDescent1D(0, lr, 25);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">{[0.02, 0.1, 0.5, 1.5].map((v) => <Button key={v} size="sm" variant={lr === v ? 'primary' : 'secondary'} onClick={() => setLr(v)}>lr={v}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">finalX={r.finalX} | loss={String(r.loss)} | {r.diverged ? 'DIVERGED!' : 'converged toward 3.0'}</div>
      </div>
    );
  }
  if (n === 5) return <div role="status" aria-live="polite" className="font-mono-tabular">N(0,1): pdf(0)={normalPdf(0)} | pdf(1)={normalPdf(1)} | pdf(2)={normalPdf(2)}</div>;
  if (n === 6) {
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[0.001, 0.01, 0.1].map((v) => <Button key={v} size="sm" variant={prior === v ? 'primary' : 'secondary'} onClick={() => setPrior(v)}>prior={v * 100}%</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Posterior P(disease|+) = {(bayesPosterior(prior, 0.99, 0.05) * 100).toFixed(2)}% (sens=99%, FPR=5%)</div>
      </div>
    );
  }
  if (n === 7) return <div role="status" aria-live="polite" className="font-mono-tabular">y = 2.5 * 4 + 1 = {linearRegressionPredict(4, 2.5, 1)}</div>;
  if (n === 8 || n === 16 || n === 17) {
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[-3, 0, 2, 5].map((v) => <Button key={v} size="sm" variant={z === v ? 'primary' : 'secondary'} onClick={() => setZ(v)}>z={v}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">sigmoid({z}) = {sigmoid(z)} | singleNeuron([1,-1],[2,2],0) = {singleNeuronForward([1, -1], [2, 2], 0).out}</div>
      </div>
    );
  }
  if (n === 9) return <div role="status" aria-live="polite" className="font-mono-tabular">K-Means (k=2): {JSON.stringify(kMeansStep([[0, 0], [1, 1], [10, 10], [11, 11]], 2))}</div>;
  if (n === 13 || n === 14 || n === 15) {
    const cm = confusionMetrics(80, fp, 10, 910 - fp);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[5, 20, 80].map((v) => <Button key={v} size="sm" variant={fp === v ? 'primary' : 'secondary'} onClick={() => setFp(v)}>FP={v}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Acc={cm.accuracy} | Prec={cm.precision} | Rec={cm.recall} | F1={cm.f1} | FPR={cm.fpr}</div>
      </div>
    );
  }
  if (n === 18) return <div role="status" aria-live="polite" className="font-mono-tabular">Backprop linear step (x=2, y=6, w=1, lr=0.1): {JSON.stringify(backpropStepLinear(2, 6, 1, 0.1))}</div>;
  if (n === 19) {
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">{(['relu', 'leaky_relu', 'sigmoid', 'tanh', 'gelu'] as const).map((fn) => <Button key={fn} size="sm" variant={actFn === fn ? 'primary' : 'secondary'} onClick={() => setActFn(fn)}>{fn}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">{actFn}(-2)={activationValue(-2, actFn)} | {actFn}(0)={activationValue(0, actFn)} | {actFn}(2)={activationValue(2, actFn)}</div>
      </div>
    );
  }
  if (n === 22 || n === 23) return <div role="status" aria-live="polite" className="font-mono-tabular">3x3 edge patch conv response = {conv2dSinglePatch([1, 1, 1, 0, 0, 0, -1, -1, -1], [1, 1, 1, 0, 0, 0, -1, -1, -1])}</div>;
  if (n === 24 || n === 25) return <div role="status" aria-live="polite" className="font-mono-tabular">Attention Q=[1,0]: {JSON.stringify(scaledDotProductAttention([1, 0], [[1, 0], [0, 1]], [[10, 0], [0, 10]]))}</div>;
  if (n === 26 || n === 27 || n === 53) {
    const t = estimateTokens('Design for Scale teaches production AI systems from math to serving.');
    const c = calculateTokenCost(1_000_000, 250_000, 3, 15);
    return <div role="status" aria-live="polite" className="font-mono-tabular">Sample: {t.words} words ~ {t.approxTokens} tokens | Illustrative 1M in + 250K out = ${c}</div>;
  }
  if (n === 28 || n === 29) {
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[0.2, 0.7, 1.5, 2.5].map((v) => <Button key={v} size="sm" variant={temp === v ? 'primary' : 'secondary'} onClick={() => setTemp(v)}>T={v}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Logits [3, 1, 0] -&gt; probs {JSON.stringify(sampleWithTemperature([3, 1, 0], temp))} (softmax baseline: {JSON.stringify(softmax([3, 1, 0]))})</div>
      </div>
    );
  }
  if (n === 30 || n === 31 || n === 32 || n === 47) {
    const v = estimateLlmVram({ paramsB: 70, precision: prec, layers: 80, kvHeads: 8, headDim: 128, seqLen: 4096, batch: 8 });
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">{(['fp32', 'fp16', 'int8', 'int4'] as const).map((p) => <Button key={p} size="sm" variant={prec === p ? 'primary' : 'secondary'} onClick={() => setPrec(p)}>{p.toUpperCase()}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">70B {prec.toUpperCase()} b=8: weights={v.weightsGb}GB | KV={v.kvCacheGb}GB | total={v.totalGb}GB | fits 80GB GPU: {String(v.fitsSingle80Gb)}</div>
      </div>
    );
  }
  if (n === 33 || n === 34) {
    const l = loraTrainableParams(4096, 4096, rank);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[4, 16, 64].map((r) => <Button key={r} size="sm" variant={rank === r ? 'primary' : 'secondary'} onClick={() => setRank(r)}>r={r}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Full={l.fullParams.toLocaleString()} | LoRA(r={rank})={l.loraParams.toLocaleString()} | Reduction={l.reductionRatio}x</div>
      </div>
    );
  }
  if (n === 35 || n === 48 || n === 49 || n === 51) {
    const lat = estimateServingLatency(2048, 128, 18);
    return <div role="status" aria-live="polite" className="font-mono-tabular">TTFT={lat.ttftMs}ms | Decode(128 tok)={lat.decodeMs}ms | Total={lat.totalMs}ms</div>;
  }
  if (n === 40) return <div role="status" aria-live="polite" className="font-mono-tabular">{JSON.stringify(computeRagRecallAndFaithfulness(4, 5, 3, 4))}</div>;
  if (n === 42 || n === 43 || n === 46) {
    const b = evaluateAgentBudget(steps, 5, steps * 0.25, 1.0, true);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[1, 3, 5].map((s) => <Button key={s} size="sm" variant={steps === s ? 'primary' : 'secondary'} onClick={() => setSteps(s)}>step={s}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Allowed: {String(b.allowed)} ({b.reason}) | cost=${(steps * 0.25).toFixed(2)}</div>
      </div>
    );
  }
  if (n === 50) {
    const d = simulateDriftPsi([0.5, 0.3, 0.2], drifted ? [0.2, 0.3, 0.5] : [0.49, 0.31, 0.2]);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">
          <Button size="sm" variant={!drifted ? 'primary' : 'secondary'} onClick={() => setDrifted(false)}>Stable traffic</Button>
          <Button size="sm" variant={drifted ? 'primary' : 'secondary'} onClick={() => setDrifted(true)}>Shifted traffic</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">PSI={d.psi} | Status={d.status.toUpperCase()}</div>
      </div>
    );
  }
  if (n === 54) {
    const rec = recommendAiArchitecture({ needsPrivateFreshDocs: privateDocs, needsCustomStyle: false, needsMultiStepTools: multiStep, monthlyMReq: 12 });
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">
          <Button size="sm" variant={privateDocs ? 'primary' : 'secondary'} onClick={() => setPrivateDocs((v) => !v)}>Fresh private docs: {privateDocs ? 'YES' : 'NO'}</Button>
          <Button size="sm" variant={multiStep ? 'primary' : 'secondary'} onClick={() => setMultiStep((v) => !v)}>Multi-step tools: {multiStep ? 'YES' : 'NO'}</Button>
        </div>
        <div role="status" aria-live="polite"><strong>{rec.pattern}</strong> | {rec.notes.join(' ')}</div>
      </div>
    );
  }
  return <div role="status" aria-live="polite" className="font-mono-tabular">{spec.expectedOutcome}</div>;
}

export function AiMlLabsSuite({ onOpenLesson }: { onOpenLesson?: (lessonId: string) => void }) {
  const [groupFilter, setGroupFilter] = useState<'All' | AiLabSpec['group']>('All');
  const [selectedId, setSelectedId] = useState(AI_ML_LAB_SPECS[0].id);
  const visible = groupFilter === 'All' ? AI_ML_LAB_SPECS : AI_ML_LAB_SPECS.filter((l) => l.group === groupFilter);
  const spec = visible.find((l) => l.id === selectedId) ?? visible[0];

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter AI labs by group">
        {(['All', 'Math & ML', 'Deep Learning', 'LLMs', 'RAG & Agents', 'Production AI'] as const).map((g) => (
          <Button key={g} size="sm" variant={groupFilter === g ? 'primary' : 'secondary'} onClick={() => setGroupFilter(g)}>
            {g}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5 max-h-[168px] overflow-y-auto pr-1" role="tablist" aria-label="AI and ML interactive labs">
        {visible.map((lab) => (
          <button
            key={lab.id}
            type="button"
            role="tab"
            aria-selected={lab.id === spec.id}
            onClick={() => setSelectedId(lab.id)}
            className={`rounded-[var(--radius-sm)] border px-2 py-1 text-[11px] font-medium cursor-pointer ${
              lab.id === spec.id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {lab.number}. {lab.title.replace(' Simulator', '').replace(' Calculator', '').replace(' Explorer', '').replace(' Lab', '')}
          </button>
        ))}
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{spec.number}. {spec.title}</h3>
            <p className="mt-0.5 text-[var(--text-secondary)]">{spec.scenario}</p>
          </div>
          <div className="flex gap-1.5">
            <Badge tone="neutral">{spec.group}</Badge>
            <Badge tone="accent">{spec.courseId}</Badge>
          </div>
        </div>
        <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <AiLabBody spec={spec} />
        </div>
        <p className="text-[11px] text-[var(--text-muted)]">
          <strong>Expected:</strong> {spec.expectedOutcome} | <strong>Common mistake:</strong> {spec.commonMistake}
        </p>
        {onOpenLesson ? (
          <div className="flex flex-wrap gap-1.5">
            <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-126')}>LES-126 (ML Eval)</Button>
            <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-127')}>LES-127 (Transformers)</Button>
            <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-128')}>LES-128 (KV &amp; VRAM)</Button>
            <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-130')}>LES-130 (Agents &amp; OWASP 2026)</Button>
          </div>
        ) : null}
      </div>

      <DsLabGuide
        objective={spec.objective}
        caveat={`Educational simulation on synthetic inputs (no GPU or paid APIs required). ${spec.explanation}`}
        experiments={spec.instructions}
        exercises={spec.exercises}
      />
    </div>
  );
}
