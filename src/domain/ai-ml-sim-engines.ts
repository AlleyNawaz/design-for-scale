// Deterministic pure simulation engines for Step 18: AI, ML, Deep Learning, LLMs, RAG, Agents & Production AI.
// All math is verified, bounded, side-effect-free, and safe for instant browser execution.

export function matMul2x2(a: [number, number, number, number], b: [number, number, number, number]): [number, number, number, number] {
  return [
    a[0] * b[0] + a[1] * b[2],
    a[0] * b[1] + a[1] * b[3],
    a[2] * b[0] + a[3] * b[2],
    a[2] * b[1] + a[3] * b[3],
  ];
}

export function dotProduct(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) s += a[i] * b[i];
  return Number(s.toFixed(4));
}

export function gradientDescent1D(startX: number, lr: number, steps: number): { finalX: number; loss: number; diverged: boolean } {
  // Minimizes f(x) = (x - 3)^2 -> f'(x) = 2(x - 3)
  let x = startX;
  for (let i = 0; i < Math.min(steps, 200); i++) {
    const grad = 2 * (x - 3);
    x = x - lr * grad;
    if (!Number.isFinite(x) || Math.abs(x) > 1e6) return { finalX: x, loss: Number.POSITIVE_INFINITY, diverged: true };
  }
  return { finalX: Number(x.toFixed(4)), loss: Number(((x - 3) ** 2).toFixed(6)), diverged: false };
}

export function bayesPosterior(prior: number, sensitivity: number, falsePositiveRate: number): number {
  const p = Math.max(0, Math.min(1, prior));
  const s = Math.max(0, Math.min(1, sensitivity));
  const fpr = Math.max(0, Math.min(1, falsePositiveRate));
  const denom = p * s + (1 - p) * fpr;
  return denom > 0 ? Number(((p * s) / denom).toFixed(4)) : 0;
}

export function normalPdf(x: number, mean = 0, std = 1): number {
  const sd = Math.max(0.001, std);
  const z = (x - mean) / sd;
  return Number(((1 / (sd * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * z * z)).toFixed(5));
}

export function linearRegressionPredict(x: number, weight: number, bias: number): number {
  return Number((weight * x + bias).toFixed(4));
}

export function sigmoid(z: number): number {
  const c = Math.max(-40, Math.min(40, z));
  return Number((1 / (1 + Math.exp(-c))).toFixed(5));
}

export function activationValue(x: number, fn: 'relu' | 'leaky_relu' | 'sigmoid' | 'tanh' | 'gelu'): number {
  if (fn === 'relu') return Number(Math.max(0, x).toFixed(4));
  if (fn === 'leaky_relu') return Number((x >= 0 ? x : 0.1 * x).toFixed(4));
  if (fn === 'sigmoid') return Number(sigmoid(x).toFixed(4));
  if (fn === 'tanh') return Number(Math.tanh(x).toFixed(4));
  // Tanh approximation of GELU
  const inner = Math.sqrt(2 / Math.PI) * (x + 0.044715 * x * x * x);
  return Number((0.5 * x * (1 + Math.tanh(inner))).toFixed(4));
}

export function softmax(logits: number[]): number[] {
  const max = Math.max(...logits);
  const exps = logits.map((v) => Math.exp(v - max));
  const sum = exps.reduce((s, v) => s + v, 0);
  return exps.map((v) => Number((v / sum).toFixed(4)));
}

export function confusionMetrics(tp: number, fp: number, fn: number, tn: number): {
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  fpr: number;
} {
  const total = Math.max(1, tp + fp + fn + tn);
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const fpr = fp + tn > 0 ? fp / (fp + tn) : 0;
  return {
    accuracy: Number(((tp + tn) / total).toFixed(4)),
    precision: Number(precision.toFixed(4)),
    recall: Number(recall.toFixed(4)),
    f1: Number(f1.toFixed(4)),
    fpr: Number(fpr.toFixed(4)),
  };
}

export function kMeansStep(points: Array<[number, number]>, k = 2): Array<{ centroid: [number, number]; count: number }> {
  let centroids: Array<[number, number]> = Array.from({ length: Math.min(k, points.length) }, (_, i) => [...points[i]] as [number, number]);
  let counts = new Array<number>(centroids.length).fill(0);
  for (let iter = 0; iter < 5; iter++) {
    const sums = centroids.map(() => [0, 0]);
    counts = new Array<number>(centroids.length).fill(0);
    for (const [px, py] of points) {
      let best = 0;
      let bestD = Infinity;
      for (let c = 0; c < centroids.length; c++) {
        const d = (px - centroids[c][0]) ** 2 + (py - centroids[c][1]) ** 2;
        if (d < bestD) { bestD = d; best = c; }
      }
      sums[best][0] += px;
      sums[best][1] += py;
      counts[best] += 1;
    }
    centroids = centroids.map((c, idx) => (counts[idx] > 0 ? [Number((sums[idx][0] / counts[idx]).toFixed(2)), Number((sums[idx][1] / counts[idx]).toFixed(2))] : c));
  }
  return centroids.map((centroid, i) => ({ centroid, count: counts[i] }));
}

export function singleNeuronForward(x: [number, number], w: [number, number], b: number): { z: number; out: number } {
  const z = x[0] * w[0] + x[1] * w[1] + b;
  return { z: Number(z.toFixed(4)), out: Number(sigmoid(z).toFixed(4)) };
}

export function conv2dSinglePatch(patch3x3: number[], kernel3x3: number[]): number {
  let s = 0;
  for (let i = 0; i < 9; i++) s += (patch3x3[i] ?? 0) * (kernel3x3[i] ?? 0);
  return Number(s.toFixed(3));
}

export function scaledDotProductAttention(q: number[], keys: number[][], values: number[][]): { weights: number[]; output: number[] } {
  const dk = Math.max(1, q.length);
  const scores = keys.map((k) => dotProduct(q, k) / Math.sqrt(dk));
  const weights = softmax(scores);
  const outLen = values[0]?.length ?? 0;
  const output = new Array<number>(outLen).fill(0);
  for (let i = 0; i < weights.length; i++) {
    for (let j = 0; j < outLen; j++) output[j] += weights[i] * (values[i][j] ?? 0);
  }
  return { weights, output: output.map((v) => Number(v.toFixed(4))) };
}

export function backpropStepLinear(x: number, y: number, w: number, lr: number): { loss: number; grad: number; newW: number } {
  const pred = w * x;
  const err = pred - y;
  const loss = 0.5 * err * err;
  const grad = err * x;
  return {
    loss: Number(loss.toFixed(4)),
    grad: Number(grad.toFixed(4)),
    newW: Number((w - lr * grad).toFixed(4)),
  };
}

export function estimateTokens(text: string): { words: number; chars: number; approxTokens: number } {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const chars = text.length;
  return { words, chars, approxTokens: Math.max(words, Math.ceil(chars / 4)) };
}

export function sampleWithTemperature(logits: number[], temperature: number): number[] {
  const t = Math.max(0.05, temperature);
  return softmax(logits.map((v) => v / t));
}

export function estimateLlmVram(params: {
  paramsB: number;
  precision: 'fp32' | 'fp16' | 'int8' | 'int4';
  layers: number;
  kvHeads: number;
  headDim: number;
  seqLen: number;
  batch: number;
}): { weightsGb: number; kvCacheGb: number; overheadGb: number; totalGb: number; fitsSingle80Gb: boolean } {
  const bpp = { fp32: 4, fp16: 2, int8: 1, int4: 0.5 }[params.precision];
  const weightsGb = params.paramsB * bpp;
  const kvBytes = 2 * params.layers * params.kvHeads * params.headDim * params.seqLen * params.batch * 2;
  const kvCacheGb = kvBytes / 1e9;
  const overheadGb = Math.max(1.5, weightsGb * 0.12);
  const totalGb = weightsGb + kvCacheGb + overheadGb;
  return {
    weightsGb: Number(weightsGb.toFixed(1)),
    kvCacheGb: Number(kvCacheGb.toFixed(2)),
    overheadGb: Number(overheadGb.toFixed(1)),
    totalGb: Number(totalGb.toFixed(2)),
    fitsSingle80Gb: totalGb <= 78,
  };
}

export function loraTrainableParams(dIn: number, dOut: number, rank: number): {
  fullParams: number;
  loraParams: number;
  reductionRatio: number;
} {
  const fullParams = dIn * dOut;
  const loraParams = rank * (dIn + dOut);
  return {
    fullParams,
    loraParams,
    reductionRatio: Number((fullParams / Math.max(1, loraParams)).toFixed(2)),
  };
}

export function estimateServingLatency(promptTokens: number, outputTokens: number, tpotMs: number): {
  ttftMs: number;
  decodeMs: number;
  totalMs: number;
} {
  const ttftMs = Number((22 + promptTokens * 0.045).toFixed(1));
  const decodeMs = Number((outputTokens * Math.max(1, tpotMs)).toFixed(1));
  return { ttftMs, decodeMs, totalMs: Number((ttftMs + decodeMs).toFixed(1)) };
}

export function calculateTokenCost(inputTokens: number, outputTokens: number, inPerM: number, outPerM: number): number {
  return Number(((inputTokens / 1e6) * inPerM + (outputTokens / 1e6) * outPerM).toFixed(5));
}

export function simulateDriftPsi(expectedPct: number[], actualPct: number[]): { psi: number; status: 'stable' | 'warning' | 'drift' } {
  let psi = 0;
  for (let i = 0; i < Math.min(expectedPct.length, actualPct.length); i++) {
    const e = Math.max(0.001, expectedPct[i]);
    const a = Math.max(0.001, actualPct[i]);
    psi += (a - e) * Math.log(a / e);
  }
  const rounded = Number(psi.toFixed(4));
  return { psi: rounded, status: rounded < 0.1 ? 'stable' : rounded < 0.25 ? 'warning' : 'drift' };
}

export function evaluateAgentBudget(steps: number, maxSteps: number, costUsd: number, maxCostUsd: number, toolAllowed: boolean): {
  allowed: boolean;
  reason: string;
} {
  if (!toolAllowed) return { allowed: false, reason: 'tool_not_allowlisted' };
  if (steps >= maxSteps) return { allowed: false, reason: 'max_steps_reached' };
  if (costUsd >= maxCostUsd) return { allowed: false, reason: 'cost_budget_exceeded' };
  return { allowed: true, reason: 'within_budget' };
}

export function computeRagRecallAndFaithfulness(relevantHits: number, totalRelevant: number, supportedClaims: number, totalClaims: number): {
  recall: number;
  faithfulness: number;
} {
  return {
    recall: totalRelevant > 0 ? Number((relevantHits / totalRelevant).toFixed(4)) : 0,
    faithfulness: totalClaims > 0 ? Number((supportedClaims / totalClaims).toFixed(4)) : 0,
  };
}

export function recommendAiArchitecture(opts: {
  needsPrivateFreshDocs: boolean;
  needsCustomStyle: boolean;
  needsMultiStepTools: boolean;
  monthlyMReq: number;
}): { pattern: string; notes: string[] } {
  const notes: string[] = [];
  let pattern = 'Direct Prompting + Structured Output (Hosted API)';
  if (opts.needsPrivateFreshDocs && opts.needsMultiStepTools) {
    pattern = 'Hybrid RAG + Bounded Tool-Using Agent (OWASP LLM 2026 Guardrails)';
    notes.push('Enforce mandatory ACL pre-filters and human approval on mutating tools.');
  } else if (opts.needsPrivateFreshDocs) {
    pattern = 'Hybrid BM25 + Vector RAG with RRF & Citations';
    notes.push('Avoid fine-tuning solely for changing facts; retrieve fresh chunks instead.');
  } else if (opts.needsCustomStyle) {
    pattern = 'QLoRA / LoRA Fine-Tuned Open-Weight Model';
    notes.push('Fine-tune style/format after verifying prompting baseline.');
  }
  if (opts.monthlyMReq >= 10) notes.push('Consider self-hosted vLLM 0.36.0 with continuous batching + prefix caching to cut per-token cost.');
  return { pattern, notes };
}
