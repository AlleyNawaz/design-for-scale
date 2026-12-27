import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyDistFault,
  auditSampleInterface,
  buildTestStrategy,
  classifyRegistration,
  createDistLab,
  createPaymentDouble,
  generateRegistrationScenarios,
  handleMockApi,
  measureCoverage,
  passwordBoundaries,
  processDistMessage,
  recoverDistLab,
  resetFlakySharedState,
  resetMockApi,
  runFlakyScenario,
  runMutationLab,
  runUnitCase,
  simulateEducationalLoad,
  validateMockResponse,
  DEFAULT_MUTATION_SUITE,
  WEAK_MUTATION_SUITE,
  TESTING_COURSE_MODULES,
} from '@/domain/testing-engineering';

describe('testing engineering engines', () => {
  beforeEach(() => {
    resetMockApi();
    resetFlakySharedState();
  });

  it('classifies registration boundaries and generates scenarios', () => {
    expect(classifyRegistration({ email: 'learner@example.test', password: 'Correct1!', confirm: 'Correct1!', existingEmails: [] })).toBe('valid');
    expect(classifyRegistration({ email: 'learner@example.test', password: 'short', confirm: 'short', existingEmails: [] })).toBe('password_too_short');
    expect(classifyRegistration({ email: 'bad', password: 'Correct1!', confirm: 'Correct1!', existingEmails: [] })).toBe('invalid_email');
    expect(classifyRegistration({ email: 12 as unknown as string, password: 'Correct1!' })).toBe('invalid_type');
    expect(passwordBoundaries()).toEqual([7, 8, 9, 36, 63, 64, 65]);
    expect(generateRegistrationScenarios('admin role').some((item) => item.includes('administrator'))).toBe(true);
  });

  it('evaluates unit cases against correct and defective implementations', () => {
    expect(runUnitCase({ input: -1, expected: 0, assertion: 'equals' }, 'correct').passed).toBe(true);
    expect(runUnitCase({ input: -1, expected: 0, assertion: 'equals' }, 'missing_lower_bound').passed).toBe(false);
    expect(runUnitCase({ input: 100, expected: 100, assertion: 'equals' }, 'off_by_one_upper').passed).toBe(false);
  });

  it('distinguishes payment doubles and injected failure', () => {
    const stub = createPaymentDouble('stub');
    expect(stub.charge({ amountCents: -1 }).ok).toBe(true);
    const real = createPaymentDouble('real', true);
    expect(real.charge({ amountCents: 2500 }).ok).toBe(false);
    const fake = createPaymentDouble('fake');
    expect(fake.charge({ amountCents: 2500 }).chargeId).toBe('fake-1');
  });

  it('blocks external URLs and supports mock API pagination and idempotency', () => {
    expect(handleMockApi({ method: 'GET', path: 'https://example.com' }).status).toBe(400);
    const page = handleMockApi({ method: 'GET', path: '/items', page: 2 });
    expect(page.status).toBe(200);
    expect(validateMockResponse(page, 200, 'items').ok).toBe(true);
    expect(handleMockApi({ method: 'GET', path: '/secure' }).status).toBe(401);
    const created = handleMockApi({ method: 'POST', path: '/payments', idempotencyKey: 'k1', body: { amountCents: 2500 } });
    const replay = handleMockApi({ method: 'POST', path: '/payments', idempotencyKey: 'k1', body: { amountCents: 2500 } });
    expect(created.status).toBe(201);
    expect(replay.status).toBe(200);
    expect(replay.body.id).toBe(created.body.id);
    expect(handleMockApi({ method: 'POST', path: '/payments', idempotencyKey: 'k2', body: { amountCents: -3 } }).status).toBe(400);
    expect(handleMockApi({ method: 'GET', path: '/items', timeoutMs: 10 }).status).toBe(504);
  });

  it('calculates coverage and mutation detection accurately', () => {
    const partial = measureCoverage([20]);
    expect(partial.statementPct).toBe(33.3);
    expect(partial.uncoveredBranches.length).toBeGreaterThan(0);
    const full = measureCoverage([-1, 10, 20]);
    expect(full.branchPct).toBe(100);
    expect(runMutationLab(WEAK_MUTATION_SUITE).mutationScorePct).toBeLessThan(100);
    expect(runMutationLab(DEFAULT_MUTATION_SUITE).rows.find((row) => row.mutant === 'gte_to_gt')?.killed).toBe(true);
  });

  it('diagnoses flakes, simulates load, and processes distributed faults', () => {
    expect(runFlakyScenario({ cause: 'shared_state', fixed: false, seed: 1, attempt: 1 }).passed).toBe(true);
    expect(runFlakyScenario({ cause: 'shared_state', fixed: false, seed: 1, attempt: 2 }).passed).toBe(false);
    expect(runFlakyScenario({ cause: 'shared_state', fixed: true, seed: 1, attempt: 2 }).passed).toBe(true);
    const load = simulateEducationalLoad({
      concurrentUsers: 20,
      requestRate: 40,
      responseLatencyMs: 80,
      errorProbability: 0.1,
      resourceCapacity: 10,
      durationSec: 4,
      seed: 52,
    });
    expect(load.simulated).toBe(true);
    expect(load.percentiles.p99).toBeGreaterThanOrEqual(load.percentiles.p50);
    let state = createDistLab();
    state = applyDistFault(state, 'duplicate');
    state = processDistMessage(state, 'msg-1');
    state = processDistMessage(state, 'msg-1');
    expect(state.applied).toEqual(['msg-1']);
    state = applyDistFault(state, 'node_failure');
    state = processDistMessage(state, 'msg-2');
    expect(state.applied).toEqual(['msg-1']);
    state = recoverDistLab(state);
    expect(state.nodes.every((node) => node.alive)).toBe(true);
  });

  it('audits accessibility defects and builds a deterministic strategy', () => {
    const audit = auditSampleInterface({
      labeled: false,
      contrastOk: false,
      keyboardReachable: true,
      headingOrderOk: true,
      imageAlt: false,
      focusVisible: true,
    });
    expect(audit.remaining).toBe(3);
    const strategy = buildTestStrategy({
      application: 'Checkout',
      paymentRisk: true,
      publicApi: true,
      browserUi: true,
      database: true,
      distributed: true,
      regulated: false,
    });
    expect(strategy.gates.some((gate) => gate.includes('Duplicate payment'))).toBe(true);
    expect(TESTING_COURSE_MODULES).toHaveLength(20);
  });
});
