import { describe, expect, it } from 'vitest';
import {
  FRONTEND_CHALLENGES,
  FRONTEND_COURSE_MODULES,
  FRONTEND_ENGINEERING_SIMULATION_LABEL,
  FRONTEND_LABS,
  FRONTEND_PATHS,
  advanceNetwork,
  advancePipeline,
  advanceServiceWorker,
  analyzeBundle,
  auditAccessibility,
  buildCssom,
  cacheStrategy,
  callStackStep,
  classifyStyleChange,
  collectGarbage,
  compareArchitecture,
  decideCors,
  diagnoseCwv,
  drainEventLoop,
  emptyEventLoop,
  emptyFrontendEngineeringProgress,
  exploreThreat,
  flattenHtml,
  flexLayout,
  gridLayout,
  httpCacheDecision,
  inspectStorage,
  markFrontendLab,
  parseHtmlSubset,
  popContext,
  profileTasks,
  pushContext,
  queueEventWork,
  readClosure,
  reconcileChildren,
  schedulePromises,
  specificity,
  stateFlow,
  usedBox,
  winningRule,
  workerExchange,
} from '@/domain/frontend-engineering';

describe('frontend engineering engines', () => {
  it('lists thirty laboratories, twenty modules, and ten paths', () => {
    expect(FRONTEND_LABS).toHaveLength(30);
    expect(FRONTEND_COURSE_MODULES).toHaveLength(20);
    expect(FRONTEND_PATHS).toHaveLength(10);
    expect(FRONTEND_CHALLENGES).toHaveLength(3);
    expect(FRONTEND_ENGINEERING_SIMULATION_LABEL).toMatch(/does not run a real browser engine/);
    expect(FRONTEND_COURSE_MODULES.map((item) => item.id)).toContain('browser-internals');
    expect(FRONTEND_COURSE_MODULES.find((item) => item.id === 'react')?.technical).toMatch(/Memoization/);
    expect(FRONTEND_COURSE_MODULES.find((item) => item.id === 'performance')?.technical).toMatch(/does not invent Lighthouse/);
    expect(FRONTEND_COURSE_MODULES.find((item) => item.id === 'browser-internals')?.technical).toMatch(/Rasterization|rasterized/);
    expect(FRONTEND_COURSE_MODULES.find((item) => item.id === 'browser-internals')?.technical).toMatch(/compositor/);
    expect(FRONTEND_COURSE_MODULES.find((item) => item.id === 'javascript-runtime')?.technical.split('\n\n').length).toBeGreaterThan(3);
  });

  it('recovers from unclosed and stray HTML tags', () => {
    const recovered = parseHtmlSubset('<main><h1>Notes</h1><p>Draft');
    expect(flattenHtml(recovered.tree).join(' ')).toMatch(/h1/);
    expect(recovered.recovered.join(' ')).toMatch(/Closed remaining/);
    const stray = parseHtmlSubset('<p>Broken</span>');
    expect(stray.recovered.join(' ')).toMatch(/Ignored stray close tag span/);
  });

  it('computes cascade winners from specificity and order', () => {
    expect(specificity('#hero h1')).toEqual({ ids: 1, classes: 0, types: 1 });
    const winner = winningRule([
      { selector: 'h1', important: false, order: 1 },
      { selector: '.card h1', important: false, order: 2 },
      { selector: '#hero h1', important: false, order: 3 },
    ]);
    expect(winner?.selector).toBe('#hero h1');
  });

  it('compares box models and layout workbenches', () => {
    expect(usedBox({ width: 200, padding: 16, border: 2, margin: 8, sizing: 'content-box' }).borderBox).toBe(236);
    expect(usedBox({ width: 200, padding: 16, border: 2, margin: 8, sizing: 'border-box' }).borderBox).toBe(200);
    expect(flexLayout({ direction: 'row', justify: 'start', wrap: false, itemCount: 4, container: 200, itemSize: 80 }).overflow).toBe(true);
    expect(gridLayout({ columns: 3, rows: 2, items: 6, span: 2 }).overflow).toBe(true);
  });

  it('models execution context, call stack, event loop, and closures', () => {
    const stack = pushContext([{ name: 'global', bindings: { page: 'notes' } }], 'render', { title: 'Notes' });
    expect(stack).toHaveLength(2);
    expect(popContext(stack)).toHaveLength(1);
    expect(callStackStep(['main'], 'call', 'work').stack).toEqual(['main', 'work']);
    expect(callStackStep(['a', 'b', 'c', 'd', 'e', 'f'], 'call').overflow).toBe(true);
    let loop = emptyEventLoop();
    loop = queueEventWork(loop, 'sync', 'log');
    loop = queueEventWork(loop, 'micro', 'then');
    loop = queueEventWork(loop, 'macro', 'timer');
    const drained = drainEventLoop(loop);
    expect(drained.log.join(' ')).toMatch(/Microtask then ran before the next macrotask/);
    expect(schedulePromises(['sync', 'timeout', 'then'])).toEqual(['sync', 'then', 'timeout']);
    expect(readClosure('count', true).status).toBe('captured');
    expect(readClosure('count', false).failed).toBe(true);
  });

  it('collects unreachable objects and classifies rendering work', () => {
    const collected = collectGarbage({
      roots: ['window'],
      objects: { window: ['card'], card: [], detached: ['listener'], listener: [] },
    });
    expect(collected.live).toEqual(['window', 'card']);
    expect(collected.swept).toEqual(['detached', 'listener']);
    expect(advancePipeline('bytes')).toBe('dom');
    expect(classifyStyleChange('transform').work).toBe('composite');
    expect(classifyStyleChange('color').work).toBe('paint');
    expect(classifyStyleChange('width').work).toBe('layout');
    expect(buildCssom([{ selector: '.note', property: 'color', value: 'navy' }])[0]?.specificity.classes).toBe(1);
  });

  it('skips network stages on a cache hit and decides CORS and cache freshness', () => {
    expect(advanceNetwork('url', true).skipped).toContain('dns');
    expect(advanceNetwork('url', false).stage).toBe('dns');
    expect(decideCors({
      pageOrigin: 'https://app.example',
      requestOrigin: 'https://api.example',
      method: 'GET',
      allowOrigin: '*',
      credentials: true,
      allowCredentials: false,
    }).failed).toBe(true);
    expect(decideCors({
      pageOrigin: 'https://app.example',
      requestOrigin: 'https://app.example',
      method: 'GET',
      allowOrigin: '',
      credentials: false,
      allowCredentials: false,
    }).status).toBe('same-origin');
    expect(httpCacheDecision({ maxAge: 60, age: 10, etagMatch: false, noStore: false }).status).toBe('fresh');
    expect(httpCacheDecision({ maxAge: 60, age: 90, etagMatch: true, noStore: false }).status).toBe('revalidated');
  });

  it('reconciles keyed children and classifies architecture, vitals, and accessibility', () => {
    const diff = reconcileChildren(['a', 'b', 'c'], ['b', 'a', 'd']);
    expect(diff.added).toEqual(['d']);
    expect(diff.removed).toEqual(['c']);
    expect(diff.moved).toContain('a');
    expect(stateFlow('local', 2).failed).toBe(true);
    expect(compareArchitecture('islands')).toMatch(/hydrate/);
    expect(analyzeBundle([{ name: 'chart', kb: 80, used: false }, { name: 'app', kb: 20, used: true }]).droppedKb).toBe(80);
    expect(diagnoseCwv({ lcpMs: 1800, inpMs: 120, cls: 0.05 }).lcp).toBe('good');
    expect(diagnoseCwv({ lcpMs: 4200, inpMs: 420, cls: 0.3 }).lcp).toBe('poor');
    expect(diagnoseCwv({ lcpMs: 4200, inpMs: 420, cls: 0.3 }).inp).toBe('needs-improvement');
    expect(diagnoseCwv({ lcpMs: 4200, inpMs: 420, cls: 0.3 }).cls).toBe('poor');
    expect(diagnoseCwv({ lcpMs: 1800, inpMs: 120, cls: 0.05 }).note).toMatch(/not a live measurement/);
    expect(profileTasks([12, 80]).longTasks).toBe(1);
    expect(auditAccessibility({ hasLabel: false, hasAlt: true, contrastRatio: 5, keyboardReachable: true, reducedMotion: true }).passed).toBe(false);
  });

  it('advances service workers, cache strategies, threats, storage, and workers', () => {
    expect(advanceServiceWorker('installed', false)).toBe('installed');
    expect(advanceServiceWorker('installed', true)).toBe('activating');
    expect(cacheStrategy('cache-first', false, false).failed).toBe(true);
    expect(cacheStrategy('network-first', false, true).status).toBe('cache');
    expect(exploreThreat('xss-html').failed).toBe(true);
    expect(exploreThreat('xss-text').status).toBe('safe');
    expect(inspectStorage('local')).toMatch(/Do not put a long-lived secret/);
    expect(workerExchange('parse csv', false).status).toBe('replied');
    expect(workerExchange('parse csv', true).status).toBe('queued');
  });

  it('records laboratory evidence without inventing extra ids', () => {
    const next = markFrontendLab(emptyFrontendEngineeringProgress(), 'html-parse');
    expect(next.completedLabIds).toEqual(['html-parse']);
    expect(markFrontendLab(next, 'html-parse').completedLabIds).toHaveLength(1);
  });
});
