import { describe, expect, it } from 'vitest';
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

describe('AI, ML, Deep Learning, LLM & Agent simulation engines', () => {
  it('computes linear algebra, gradient descent, probability, and regression math', () => {
    expect(matMul2x2([1, 2, 3, 4], [1, 0, 0, 1])).toEqual([1, 2, 3, 4]);
    expect(dotProduct([1, 2, 3], [4, 5, 6])).toBe(32);
    expect(gradientDescent1D(0, 0.1, 40).finalX).toBeCloseTo(3, 2);
    expect(gradientDescent1D(0, 1.5, 40).diverged).toBe(true);
    expect(bayesPosterior(0.01, 0.99, 0.05)).toBeCloseTo(0.1667, 3);
    expect(normalPdf(0, 0, 1)).toBeCloseTo(0.39894, 4);
    expect(linearRegressionPredict(4, 2.5, 1)).toBe(11);
  });

  it('computes activations, softmax, confusion metrics, k-means, neuron, CNN patch, attention, and backprop', () => {
    expect(sigmoid(0)).toBe(0.5);
    expect(activationValue(-2, 'relu')).toBe(0);
    expect(activationValue(-2, 'leaky_relu')).toBe(-0.2);
    expect(activationValue(0, 'gelu')).toBe(0);
    expect(softmax([0, 0])[0]).toBe(0.5);
    const cm = confusionMetrics(80, 20, 10, 890);
    expect(cm.accuracy).toBe(0.97);
    expect(cm.precision).toBe(0.8);
    expect(cm.recall).toBe(0.8889);
    expect(kMeansStep([[0, 0], [1, 1], [10, 10], [11, 11]], 2)).toHaveLength(2);
    expect(singleNeuronForward([1, -1], [2, 2], 0).out).toBe(0.5);
    expect(conv2dSinglePatch([1, 1, 1, 0, 0, 0, -1, -1, -1], [1, 1, 1, 0, 0, 0, -1, -1, -1])).toBe(6);
    const attn = scaledDotProductAttention([1, 0], [[1, 0], [0, 1]], [[10, 0], [0, 10]]);
    expect(attn.weights[0]).toBeGreaterThan(attn.weights[1]);
    expect(backpropStepLinear(2, 6, 1, 0.1).newW).toBe(1.8);
  });

  it('computes LLM tokens, temperature sampling, VRAM, LoRA, latency, cost, drift PSI, RAG, and agent budgets', () => {
    expect(estimateTokens('Hello world test').words).toBe(3);
    expect(sampleWithTemperature([2, 0], 0.2)[0]).toBeGreaterThan(sampleWithTemperature([2, 0], 2)[0]);
    const fp16 = estimateLlmVram({ paramsB: 70, precision: 'fp16', layers: 80, kvHeads: 8, headDim: 128, seqLen: 4096, batch: 8 });
    const int4 = estimateLlmVram({ paramsB: 70, precision: 'int4', layers: 80, kvHeads: 8, headDim: 128, seqLen: 4096, batch: 8 });
    expect(fp16.fitsSingle80Gb).toBe(false);
    expect(int4.fitsSingle80Gb).toBe(true);
    expect(loraTrainableParams(4096, 4096, 16).reductionRatio).toBe(128);
    expect(estimateServingLatency(2000, 100, 20).decodeMs).toBe(2000);
    expect(calculateTokenCost(1_000_000, 1_000_000, 3, 15)).toBe(18);
    expect(simulateDriftPsi([0.5, 0.5], [0.5, 0.5]).status).toBe('stable');
    expect(simulateDriftPsi([0.8, 0.2], [0.2, 0.8]).status).toBe('drift');
    expect(evaluateAgentBudget(5, 5, 0.1, 2, true).allowed).toBe(false);
    expect(computeRagRecallAndFaithfulness(4, 5, 3, 4)).toEqual({ recall: 0.8, faithfulness: 0.75 });
    expect(recommendAiArchitecture({ needsPrivateFreshDocs: true, needsCustomStyle: false, needsMultiStepTools: true, monthlyMReq: 15 }).pattern).toContain('Hybrid RAG');
  });
});
