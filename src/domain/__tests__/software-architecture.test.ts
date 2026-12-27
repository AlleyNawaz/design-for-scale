import { describe, expect, it } from 'vitest';
import {
  ARCHITECTURE_CHALLENGES,
  ARCHITECTURE_COURSE_MODULES,
  DESIGN_PATTERNS,
  ORDER_DDD_SCENARIO,
  POOR_APP,
  SAMPLE_MODULES,
  SAMPLE_UML,
  SOLID_CASES,
  addDependency,
  addDddElement,
  analyzeDependencies,
  compareArchitectureStyles,
  addUmlEdge,
  addUmlNode,
  compareSolidDesign,
  detectSolidViolations,
  emptyCqrsLab,
  handleOrderCommand,
  inspectLayerDependency,
  inspectPattern,
  inspectPoorApp,
  inspectRefactoredApp,
  rebuildProjection,
  replayEvents,
  restoreFromSnapshot,
  scoreSolidChoice,
  scoreSolidRefactor,
  takeSnapshot,
  validateAdr,
  validateDddModel,
  validateUmlDiagram,
} from '@/domain/software-architecture';

describe('software architecture engines', () => {
  it('detects SOLID violations and compares a refactor', () => {
    expect(SOLID_CASES).toHaveLength(5);
    expect(detectSolidViolations('srp-order')).toEqual(['SRP', 'DIP']);
    expect(scoreSolidChoice('srp-order', ['SRP', 'DIP']).ok).toBe(true);
    expect(scoreSolidChoice('srp-order', ['LSP']).ok).toBe(false);
    expect(compareSolidDesign('ocp-pay')?.after).toContain('strategy.charge');
    expect(scoreSolidRefactor('ocp-pay', 'strategy').ok).toBe(true);
    expect(scoreSolidRefactor('ocp-pay', 'longer-switch').ok).toBe(false);
  });

  it('inspects design pattern participants and flow', () => {
    expect(DESIGN_PATTERNS).toHaveLength(24);
    expect(DESIGN_PATTERNS.some((item) => item.id === 'interpreter')).toBe(true);
    expect(DESIGN_PATTERNS.some((item) => item.id === 'object-pool')).toBe(true);
    expect(inspectPattern('adapter')?.participants).toContain('Adapter');
    expect(inspectPattern('missing')).toBeNull();
  });

  it('validates UML diagrams and rejects a missing reference', () => {
    expect(validateUmlDiagram(SAMPLE_UML.class).ok).toBe(true);
    expect(validateUmlDiagram({
      kind: 'class',
      nodes: [{ id: 'Order', label: 'Order' }, { id: 'Line', label: 'Line' }],
      edges: [{ from: 'Order', to: 'Missing', label: 'contains' }],
    }).ok).toBe(false);
    const withNode = addUmlNode(SAMPLE_UML.class, { id: 'Payment', label: 'Payment' });
    expect(validateUmlDiagram(addUmlEdge(withNode, { from: 'Order', to: 'Payment', label: 'uses' })).ok).toBe(true);
  });

  it('builds a dependency graph and detects a cycle', () => {
    expect(analyzeDependencies(SAMPLE_MODULES).cycle).toBeNull();
    const cyclic = addDependency(SAMPLE_MODULES, 'billing', 'api');
    expect(analyzeDependencies(cyclic).cycle).not.toBeNull();
    expect(analyzeDependencies(cyclic).coupling).toBe('high');
  });

  it('allows inward Clean Architecture dependencies and rejects outward ones', () => {
    expect(inspectLayerDependency({ from: 'adapters', to: 'application' }).allowed).toBe(true);
    expect(inspectLayerDependency({ from: 'domain', to: 'infrastructure' }).allowed).toBe(false);
    expect(inspectLayerDependency({ from: 'application', to: 'adapters' }).allowed).toBe(false);
  });

  it('validates a DDD model and rejects a cross-context aggregate', () => {
    expect(validateDddModel(ORDER_DDD_SCENARIO).ok).toBe(true);
    const broken = addDddElement(ORDER_DDD_SCENARIO, {
      id: 'leak',
      kind: 'entity',
      name: 'LeakedLine',
      contextId: 'inventory',
      aggregateId: 'order-agg',
    });
    expect(validateDddModel(broken).ok).toBe(false);
  });

  it('compares architecture styles without numeric scores', () => {
    const rows = compareArchitectureStyles(['modular-monolith', 'microservices']);
    expect(rows).toHaveLength(2);
    expect(rows[1]?.avoidWhen).toMatch(/modular monolith/i);
    expect(JSON.stringify(rows)).not.toMatch(/\b\d{2,}\b/);
  });

  it('handles CQRS commands, replay, rebuild, and snapshots', () => {
    let state = emptyCqrsLab();
    state = handleOrderCommand(state, { type: 'PlaceOrder', id: 'o1', total: 20 }).state;
    state = handleOrderCommand(state, { type: 'PlaceOrder', id: 'o2', total: 15 }).state;
    state = handleOrderCommand(state, { type: 'CancelOrder', id: 'o1' }).state;
    expect(state.readModel).toEqual([
      { id: 'o1', total: 20, status: 'cancelled' },
      { id: 'o2', total: 15, status: 'placed' },
    ]);
    const cleared = { ...state, readModel: [] };
    expect(replayEvents(cleared).readModel).toEqual(state.readModel);
    expect(rebuildProjection(state.events)).toEqual(state.readModel);
    const snapped = takeSnapshot(state);
    const later = handleOrderCommand(snapped, { type: 'CancelOrder', id: 'o2' }).state;
    expect(restoreFromSnapshot({ ...later, readModel: [] }).readModel).toEqual(later.readModel);
    expect(handleOrderCommand(state, { type: 'PlaceOrder', id: 'o1', total: 20 }).error).toMatch(/already placed/);
  });

  it('finds the poor-app cycle and a clean refactor', () => {
    expect(inspectPoorApp().cycle).not.toBeNull();
    expect(POOR_APP.modules[0]?.responsibilities.length).toBeGreaterThan(2);
    expect(inspectRefactoredApp().cycle).toBeNull();
  });

  it('validates an ADR and rejects a thin draft', () => {
    expect(validateAdr({
      title: 'Keep modular monolith',
      context: 'Checkout and billing share one team and one deployable.',
      problem: 'A service split would add network failure too early.',
      alternatives: ['Split checkout now.', 'Keep module facades.'],
      decision: 'Keep the modular monolith.',
      consequences: 'Local transactions stay simple.',
      status: 'accepted',
    }).ok).toBe(true);
    expect(validateAdr({
      title: 'x',
      context: 'short',
      problem: 'short',
      alternatives: ['one'],
      decision: 'do it',
      consequences: 'ok',
      status: '',
    }).ok).toBe(false);
  });

  it('keeps eighteen modules and six challenges', () => {
    expect(ARCHITECTURE_COURSE_MODULES).toHaveLength(18);
    expect(ARCHITECTURE_CHALLENGES).toHaveLength(6);
    expect(new Set(ARCHITECTURE_COURSE_MODULES.map((item) => item.id)).size).toBe(18);
  });
});
