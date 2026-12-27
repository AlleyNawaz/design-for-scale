import { describe, expect, it } from 'vitest';
import {
  AI_OPS,
  RAG_EVAL_CASE,
  VECTOR_DOCS,
  allocateContext,
  approximateTokens,
  assembleContext,
  chunkDocument,
  compareQuantization,
  cosineSimilarity,
  estimateInferenceCost,
  estimateKvCache,
  estimateModelMemory,
  evaluateOutputs,
  evaluateRagCase,
  exactSearch,
  investigateAiIncident,
  loadAiEngineeringProgress,
  masteryFromAiEngineering,
  meanReciprocalRank,
  ndcgAtK,
  precisionAtK,
  recallAtK,
  retrieveChunks,
  runAgentLoop,
  saveAiEngineeringProgress,
  scorePromptOutput,
  searchComparison,
  simulateCache,
  simulateServing,
  validateToolCall,
} from '../ai-engineering';

describe('Step 41 AI engineering engines', () => {
  it('labels approximate tokens and truncates context overflow', () => {
    const tokens = approximateTokens('Reset password, now!');
    expect(tokens.label).toMatch(/not exact/i);
    expect(tokens.approxCount).toBeGreaterThan(3);
    const budget = allocateContext({ limit: 20, system: 6, history: 10, retrieved: 8, reservedOutput: 4 });
    expect(budget.overflow).toBe(8);
    expect(budget.truncatedHistory).toBe(8);
    expect(budget.allocated.history).toBe(2);
    expect(budget.fits).toBe(true);
  });

  it('ranks embedding neighbors and compares exact versus approximate search', () => {
    expect(cosineSimilarity([1, 0], [1, 0])).toBe(1);
    const hits = exactSearch([0.9, 0.1, 0.2, 0], VECTOR_DOCS, 2, 'shop');
    expect(hits[0].id).toBe('d1');
    const comparison = searchComparison([0.88, 0.12, 0.22, 0.04], 3, 1, 'shop');
    expect(comparison.recallAtK).toBeGreaterThan(0);
    expect(comparison.approxLatencyUnits).toBeLessThan(comparison.exactLatencyUnits);
    expect(comparison.label).toMatch(/Educational simulation/);
  });

  it('chunks documents, retrieves evidence, and scores RAG metrics', () => {
    const chunks = chunkDocument('one two three four five six', 3, 1);
    expect(chunks[0]).toBe('one two three');
    expect(chunks[1]).toBe('three four five');
    const retrieved = retrieveChunks('refund damaged', 12, 2, 3);
    expect(retrieved[0].text.toLowerCase()).toMatch(/refund/);
    const assembled = assembleContext(retrieved, 40);
    expect(assembled.citations.length).toBeGreaterThan(0);
    expect(precisionAtK(RAG_EVAL_CASE.retrievedDocIds, RAG_EVAL_CASE.relevantDocIds)).toBeCloseTo(0.6667, 3);
    expect(recallAtK(RAG_EVAL_CASE.retrievedDocIds, RAG_EVAL_CASE.relevantDocIds)).toBe(1);
    expect(meanReciprocalRank(RAG_EVAL_CASE.retrievedDocIds, RAG_EVAL_CASE.relevantDocIds)).toBe(1);
    expect(ndcgAtK(['refund', 'shipping', 'returns'], ['refund', 'returns'])).toBeGreaterThan(0.9);
    expect(evaluateRagCase().citationCorrect).toBe(true);
  });

  it('validates prompts, tool schemas, and agent termination', () => {
    expect(scorePromptOutput('{"summary":"ok","severity":"high"}', 'structured')).toBe(true);
    expect(scorePromptOutput('plain text', 'structured')).toBe(false);
    expect(validateToolCall('send_email', { to: 'a', body: 'b' }).ok).toBe(false);
    expect(validateToolCall('search_docs', {}).ok).toBe(false);
    const complete = runAgentLoop({ request: 'refund policy', maxSteps: 4, failFirstTool: false, requireApproval: false, approved: false });
    expect(complete.stopped).toBe('complete');
    const approval = runAgentLoop({ request: 'refund policy', maxSteps: 4, failFirstTool: false, requireApproval: true, approved: false });
    expect(approval.stopped).toBe('approval');
    const loop = runAgentLoop({ request: 'refund policy', maxSteps: 1, failFirstTool: true, requireApproval: false, approved: true });
    expect(loop.stopped).toBe('max_steps');
    expect(loop.retries).toBe(1);
  });

  it('computes serving, GPU, quantization, cost, cache, eval, and telemetry results', () => {
    const serving = simulateServing({
      requestRate: 20,
      inputTokens: 800,
      outputTokens: 200,
      batchSize: 4,
      workers: 2,
      capacityPerWorker: 8,
      coldStartMs: 100,
    });
    expect(serving.queueDepth).toBe(4);
    expect(serving.utilization).toBe(1);
    expect(estimateModelMemory(7, 'fp16').weightsGb).toBe(14);
    expect(estimateKvCache(2, 2, 4, 8, 1, 2).bytes).toBe(2 * 2 * 2 * 4 * 8 * 1 * 2);
    expect(compareQuantization(7)[0].weightsGb).toBeGreaterThan(compareQuantization(7)[3].weightsGb);
    const cost = estimateInferenceCost({
      dailyRequests: 1000,
      inputTokens: 1000,
      outputTokens: 1000,
      inputPricePer1k: 1,
      outputPricePer1k: 2,
      cacheHitRate: 0.5,
      retryRate: 0,
    });
    expect(cost.billableRequests).toBe(500);
    expect(cost.daily).toBe(1500);
    expect(cost.label).toMatch(/not live provider quotes/);
    const cache = simulateCache({ requests: 100, exactHitRate: 0.2, semanticHitRate: 0.5, semanticThreshold: 0.7 });
    expect(cache.semanticHits).toBe(0);
    expect(cache.warning).toMatch(/different question/);
    expect(evaluateOutputs('A').passed).toBe(2);
    expect(evaluateOutputs('B').passed).toBe(0);
    expect(AI_OPS.label).toMatch(/Prompts and user content are omitted/);
    expect(investigateAiIncident(['retrieval', 'prompt', 'latency']).complete).toBe(true);
  });

  it('persists local AI engineering progress without inventing mastery', () => {
    localStorage.clear();
    expect(masteryFromAiEngineering(loadAiEngineeringProgress()).score).toBe(0);
    saveAiEngineeringProgress({
      completedLabIds: ['tokens', 'rag', 'vectors', 'serving'],
      ragEvaluated: true,
      agentCompleted: true,
      incidentInvestigated: false,
    });
    expect(loadAiEngineeringProgress().completedLabIds).toHaveLength(4);
    expect(masteryFromAiEngineering(loadAiEngineeringProgress()).label).toBe('applied');
  });
});
