export interface LabNote {
  status: string;
  detail: string;
  failed: boolean;
}

function note(status: string, detail: string, failed = false): LabNote {
  return { status, detail, failed };
}

export type HtmlTokenKind = 'open' | 'close' | 'text' | 'void';

export interface HtmlToken {
  kind: HtmlTokenKind;
  name: string;
  text: string;
}

const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

export function tokenizeHtml(source: string): HtmlToken[] {
  const tokens: HtmlToken[] = [];
  const pattern = /<\/?([a-zA-Z][\w:-]*)\b[^>]*>|[^<]+/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(source))) {
    const raw = match[0];
    if (raw.startsWith('</')) {
      tokens.push({ kind: 'close', name: match[1].toLowerCase(), text: raw });
    } else if (raw.startsWith('<')) {
      const name = match[1].toLowerCase();
      tokens.push({ kind: VOID_TAGS.has(name) || raw.endsWith('/>') ? 'void' : 'open', name, text: raw });
    } else if (raw.trim()) {
      tokens.push({ kind: 'text', name: '#text', text: raw.trim() });
    }
  }
  return tokens;
}

export interface HtmlNode {
  name: string;
  children: HtmlNode[];
  text?: string;
}

export function parseHtmlSubset(source: string): { tree: HtmlNode; recovered: string[] } {
  const root: HtmlNode = { name: '#document', children: [] };
  const stack = [root];
  const recovered: string[] = [];
  for (const token of tokenizeHtml(source)) {
    const parent = stack[stack.length - 1];
    if (token.kind === 'text') {
      parent.children.push({ name: '#text', children: [], text: token.text });
    } else if (token.kind === 'void') {
      parent.children.push({ name: token.name, children: [] });
    } else if (token.kind === 'open') {
      const node: HtmlNode = { name: token.name, children: [] };
      parent.children.push(node);
      stack.push(node);
    } else {
      const index = [...stack].reverse().findIndex((node) => node.name === token.name);
      if (index === -1) {
        recovered.push(`Ignored stray close tag ${token.name}.`);
      } else {
        while (stack.length > 1 && stack[stack.length - 1].name !== token.name) {
          recovered.push(`Closed unclosed ${stack[stack.length - 1].name} before ${token.name}.`);
          stack.pop();
        }
        if (stack.length > 1) stack.pop();
      }
    }
  }
  while (stack.length > 1) {
    recovered.push(`Closed remaining ${stack[stack.length - 1].name} at end of input.`);
    stack.pop();
  }
  return { tree: root, recovered };
}

export function flattenHtml(node: HtmlNode, depth = 0): string[] {
  const label = node.text ? `${'  '.repeat(depth)}${node.name}: ${node.text}` : `${'  '.repeat(depth)}${node.name}`;
  return [label, ...node.children.flatMap((child) => flattenHtml(child, depth + 1))];
}

export interface CssRule {
  selector: string;
  important: boolean;
  order: number;
}

export function specificity(selector: string): { ids: number; classes: number; types: number } {
  const ids = (selector.match(/#[\w-]+/g) ?? []).length;
  const classes = (selector.match(/\.[\w-]+|\[[^\]]+\]|:[\w-]+(?!\()/g) ?? []).length;
  const types = (selector.match(/(^|[\s>+~])[a-zA-Z][\w-]*/g) ?? []).length;
  return { ids, classes, types };
}

export function compareSpecificity(a: CssRule, b: CssRule): number {
  if (a.important !== b.important) return a.important ? 1 : -1;
  const left = specificity(a.selector);
  const right = specificity(b.selector);
  if (left.ids !== right.ids) return left.ids - right.ids;
  if (left.classes !== right.classes) return left.classes - right.classes;
  if (left.types !== right.types) return left.types - right.types;
  return a.order - b.order;
}

export function winningRule(rules: CssRule[]): CssRule | null {
  if (rules.length === 0) return null;
  return [...rules].sort(compareSpecificity).at(-1) ?? null;
}

export type BoxSizing = 'content-box' | 'border-box';

export function usedBox(input: {
  width: number;
  padding: number;
  border: number;
  margin: number;
  sizing: BoxSizing;
}) {
  const content = input.sizing === 'border-box'
    ? Math.max(0, input.width - 2 * input.padding - 2 * input.border)
    : input.width;
  const borderBox = input.sizing === 'border-box'
    ? input.width
    : input.width + 2 * input.padding + 2 * input.border;
  return {
    content,
    borderBox,
    marginBox: borderBox + 2 * input.margin,
  };
}

export function flexLayout(input: {
  direction: 'row' | 'column';
  justify: 'start' | 'center' | 'end' | 'between';
  wrap: boolean;
  itemCount: number;
  container: number;
  itemSize: number;
}) {
  const count = Math.max(0, Math.min(8, input.itemCount));
  const needed = count * input.itemSize;
  const overflow = needed > input.container && !input.wrap;
  const lines = input.wrap ? Math.ceil(needed / Math.max(1, input.container)) || 1 : 1;
  return {
    axis: input.direction === 'row' ? 'main axis is horizontal' : 'main axis is vertical',
    lines,
    overflow,
    freeSpace: Math.max(0, input.container - Math.min(needed, input.container)),
    distribution: input.justify,
  };
}

export function gridLayout(input: { columns: number; rows: number; items: number; span: number }) {
  const columns = Math.max(1, Math.min(6, input.columns));
  const rows = Math.max(1, Math.min(6, input.rows));
  const span = Math.max(1, Math.min(columns, input.span));
  const capacity = columns * rows;
  const placed = Math.min(input.items, Math.floor(capacity / span) * span);
  return {
    columns,
    rows,
    span,
    placed,
    overflow: input.items * span > capacity,
  };
}

export interface ExecContext {
  name: string;
  bindings: Record<string, string>;
}

export function pushContext(stack: ExecContext[], name: string, bindings: Record<string, string>): ExecContext[] {
  return [...stack, { name, bindings: { ...bindings } }];
}

export function popContext(stack: ExecContext[]): ExecContext[] {
  return stack.length <= 1 ? stack : stack.slice(0, -1);
}

export function callStackStep(stack: string[], action: 'call' | 'return', name = 'work'): { stack: string[]; overflow: boolean } {
  if (action === 'call') {
    if (stack.length >= 6) return { stack, overflow: true };
    return { stack: [...stack, name], overflow: false };
  }
  return { stack: stack.length ? stack.slice(0, -1) : [], overflow: false };
}

export interface EventLoopState {
  stack: string[];
  microtasks: string[];
  macrotasks: string[];
  log: string[];
}

export function emptyEventLoop(): EventLoopState {
  return { stack: [], microtasks: [], macrotasks: [], log: ['Call stack is empty.'] };
}

export function queueEventWork(state: EventLoopState, kind: 'sync' | 'micro' | 'macro', label: string): EventLoopState {
  if (kind === 'sync') return { ...state, stack: [...state.stack, label], log: [...state.log, `Ran sync ${label}.`] };
  if (kind === 'micro') return { ...state, microtasks: [...state.microtasks, label], log: [...state.log, `Queued microtask ${label}.`] };
  return { ...state, macrotasks: [...state.macrotasks, label], log: [...state.log, `Queued macrotask ${label}.`] };
}

export function drainEventLoop(state: EventLoopState): EventLoopState {
  const next = { ...state, stack: [], microtasks: [...state.microtasks], macrotasks: [...state.macrotasks], log: [...state.log] };
  while (next.microtasks.length) {
    const task = next.microtasks.shift() as string;
    next.log.push(`Microtask ${task} ran before the next macrotask.`);
  }
  if (next.macrotasks.length) {
    const task = next.macrotasks.shift() as string;
    next.log.push(`Macrotask ${task} ran after microtasks.`);
  }
  return next;
}

export function schedulePromises(order: Array<'sync' | 'then' | 'timeout'>): string[] {
  const log: string[] = [];
  const micro: string[] = [];
  const macro: string[] = [];
  for (const item of order) {
    if (item === 'sync') log.push('sync');
    if (item === 'then') micro.push('then');
    if (item === 'timeout') macro.push('timeout');
  }
  return [...log, ...micro, ...macro];
}

export function readClosure(outer: string, innerSeesOuter: boolean): LabNote {
  if (!innerSeesOuter) return note('broken', 'The inner function cannot see the outer binding.', true);
  return note('captured', `The closure still reads ${outer} after the outer function returned.`);
}

export interface GcHeap {
  roots: string[];
  objects: Record<string, string[]>;
}

export function collectGarbage(heap: GcHeap): { live: string[]; swept: string[] } {
  const live = new Set<string>();
  const visit = (id: string) => {
    if (live.has(id) || !(id in heap.objects)) return;
    live.add(id);
    for (const child of heap.objects[id]) visit(child);
  };
  for (const root of heap.roots) visit(root);
  const swept = Object.keys(heap.objects).filter((id) => !live.has(id));
  return { live: [...live], swept };
}

export function buildDom(source: string) {
  return parseHtmlSubset(source);
}

export interface CssDeclaration {
  selector: string;
  property: string;
  value: string;
}

export function buildCssom(rules: CssDeclaration[]) {
  return rules.map((rule, index) => ({
    ...rule,
    order: index,
    specificity: specificity(rule.selector),
  }));
}

export type PipelineStage = 'bytes' | 'dom' | 'cssom' | 'style' | 'layout' | 'paint' | 'composite';

const PIPELINE: PipelineStage[] = ['bytes', 'dom', 'cssom', 'style', 'layout', 'paint', 'composite'];

export function advancePipeline(stage: PipelineStage): PipelineStage {
  const index = PIPELINE.indexOf(stage);
  return PIPELINE[Math.min(PIPELINE.length - 1, index + 1)];
}

export function classifyStyleChange(property: string): { work: 'composite' | 'paint' | 'layout'; reason: string } {
  if (property === 'transform' || property === 'opacity') {
    return { work: 'composite', reason: 'Transform and opacity can often stay on the compositor thread.' };
  }
  if (property === 'color' || property === 'background-color' || property === 'box-shadow') {
    return { work: 'paint', reason: 'The geometry is unchanged, so the browser repaints without layout.' };
  }
  return { work: 'layout', reason: 'Width, height, margin, or content changes force layout, then paint, then composite.' };
}

export type NetworkStage = 'url' | 'dns' | 'connect' | 'tls' | 'request' | 'response' | 'parse';

const NETWORK: NetworkStage[] = ['url', 'dns', 'connect', 'tls', 'request', 'response', 'parse'];

export function advanceNetwork(stage: NetworkStage, cacheHit: boolean): { stage: NetworkStage; skipped: string[] } {
  if (stage === 'url' && cacheHit) return { stage: 'parse', skipped: ['dns', 'connect', 'tls', 'request', 'response'] };
  const index = NETWORK.indexOf(stage);
  return { stage: NETWORK[Math.min(NETWORK.length - 1, index + 1)], skipped: [] };
}

export function decideCors(input: {
  pageOrigin: string;
  requestOrigin: string;
  method: string;
  allowOrigin: string;
  credentials: boolean;
  allowCredentials: boolean;
}) {
  if (input.pageOrigin === input.requestOrigin) {
    return note('same-origin', 'Same-origin policy allows the read. CORS is not required.');
  }
  const simple = ['GET', 'HEAD', 'POST'].includes(input.method.toUpperCase());
  if (input.credentials && input.allowOrigin === '*') {
    return note('blocked', 'A credentialed response cannot use Access-Control-Allow-Origin *.', true);
  }
  if (input.allowOrigin !== '*' && input.allowOrigin !== input.pageOrigin) {
    return note('blocked', 'The response origin does not match the page origin.', true);
  }
  if (input.credentials && !input.allowCredentials) {
    return note('blocked', 'Credentialed requests need Access-Control-Allow-Credentials true.', true);
  }
  return note(simple ? 'allowed' : 'preflight', simple
    ? 'The cross-origin read is allowed by the teaching CORS headers.'
    : 'A non-simple method needs a successful preflight before the real request.');
}

export function httpCacheDecision(input: {
  maxAge: number;
  age: number;
  etagMatch: boolean;
  noStore: boolean;
}) {
  if (input.noStore) return note('network', 'no-store skips the cache and fetches again.');
  if (input.age < input.maxAge) return note('fresh', 'The cached response is still fresh. No request is needed.');
  if (input.etagMatch) return note('revalidated', 'The cache is stale. A validator match can return 304.');
  return note('refetch', 'The cache is stale and the validator does not match. Fetch a new body.');
}

export function reconcileChildren(before: string[], after: string[]) {
  const beforeSet = new Set(before);
  const afterSet = new Set(after);
  return {
    kept: after.filter((key) => beforeSet.has(key)),
    added: after.filter((key) => !beforeSet.has(key)),
    removed: before.filter((key) => !afterSet.has(key)),
    moved: after.filter((key, index) => beforeSet.has(key) && before[index] !== key),
  };
}

export type StateOwner = 'local' | 'lifted' | 'url' | 'server';

export function stateFlow(owner: StateOwner, screens: number): LabNote {
  if (owner === 'local' && screens > 1) {
    return note('diverged', 'Two screens copied the same record into local state. An edit on one screen does not update the other.', true);
  }
  if (owner === 'url') return note('shareable', 'The selected filter lives in the URL and survives reload.');
  if (owner === 'server') return note('remote', 'Server state is fetched and cached. A stale response must lose to a newer request id.');
  return note('owned', 'Lifted state keeps one source of truth above the screens that read it.');
}

export function compareArchitecture(style: 'csr' | 'ssr' | 'ssg' | 'islands') {
  const map = {
    csr: 'Client rendering ships a shell and builds the page in JavaScript. First paint can wait on the bundle.',
    ssr: 'Server rendering sends HTML for the request. Hydration still needs client JavaScript.',
    ssg: 'Static generation writes HTML at build time. Fresh data needs rebuild, revalidate, or a client fetch.',
    islands: 'Most of the page stays static HTML. Only interactive islands hydrate.',
  } as const;
  return map[style];
}

export function analyzeBundle(modules: Array<{ name: string; kb: number; used: boolean }>) {
  const shipped = modules.filter((item) => item.used);
  const dropped = modules.filter((item) => !item.used);
  return {
    shippedKb: shipped.reduce((sum, item) => sum + item.kb, 0),
    droppedKb: dropped.reduce((sum, item) => sum + item.kb, 0),
    shipped: shipped.map((item) => item.name),
    dropped: dropped.map((item) => item.name),
  };
}

export function diagnoseCwv(input: { lcpMs: number; inpMs: number; cls: number }) {
  return {
    lcp: input.lcpMs <= 2500 ? 'good' : input.lcpMs <= 4000 ? 'needs-improvement' : 'poor',
    inp: input.inpMs <= 200 ? 'good' : input.inpMs <= 500 ? 'needs-improvement' : 'poor',
    cls: input.cls <= 0.1 ? 'good' : input.cls <= 0.25 ? 'needs-improvement' : 'poor',
    note: 'These thresholds are teaching cutoffs applied to learner-supplied numbers. They are not a live measurement.',
  };
}

export function profileTasks(tasks: number[]) {
  const longTasks = tasks.filter((ms) => ms > 50);
  return {
    longTasks: longTasks.length,
    longest: tasks.length ? Math.max(...tasks) : 0,
    blocked: longTasks.reduce((sum, ms) => sum + (ms - 50), 0),
  };
}

export function auditAccessibility(input: {
  hasLabel: boolean;
  hasAlt: boolean;
  contrastRatio: number;
  keyboardReachable: boolean;
  reducedMotion: boolean;
}) {
  const issues: string[] = [];
  if (!input.hasLabel) issues.push('The control has no accessible name.');
  if (!input.hasAlt) issues.push('The image has no text alternative.');
  if (input.contrastRatio < 4.5) issues.push('Text contrast is below the 4.5:1 teaching threshold.');
  if (!input.keyboardReachable) issues.push('The control cannot be reached by keyboard.');
  if (!input.reducedMotion) issues.push('Motion is not reduced when the user asked for less motion.');
  return { issues, passed: issues.length === 0 };
}

export type SwStage = 'parsed' | 'installing' | 'installed' | 'activating' | 'activated' | 'redundant';

export function advanceServiceWorker(stage: SwStage, skipWaiting: boolean): SwStage {
  if (stage === 'parsed') return 'installing';
  if (stage === 'installing') return 'installed';
  if (stage === 'installed') return skipWaiting ? 'activating' : 'installed';
  if (stage === 'activating') return 'activated';
  return stage;
}

export function cacheStrategy(strategy: 'cache-first' | 'network-first' | 'stale-while-revalidate', online: boolean, cached: boolean) {
  if (strategy === 'cache-first') {
    if (cached) return note('cache', 'Cache first returned the stored response.');
    if (online) return note('network', 'Cache first missed and fetched the network.');
    return note('offline', 'Cache first missed and the network is unavailable.', true);
  }
  if (strategy === 'network-first') {
    if (online) return note('network', 'Network first tried the network.');
    if (cached) return note('cache', 'Network first fell back to the cache.');
    return note('offline', 'Network first failed and no cache entry exists.', true);
  }
  if (cached) return note('stale', 'Stale while revalidate returned the cache and would refresh in the background.');
  if (online) return note('network', 'No cache entry existed, so the network was used.');
  return note('offline', 'No cache entry and no network.', true);
}

export function exploreThreat(kind: 'xss-text' | 'xss-html' | 'csrf' | 'clickjack') {
  if (kind === 'xss-text') return note('safe', 'Text rendering escapes markup. The teaching payload stays inert.');
  if (kind === 'xss-html') return note('unsafe', 'Untrusted HTML inserted as markup can run script in this teaching page.', true);
  if (kind === 'csrf') return note('cookie', 'A cookie-authenticated mutation needs SameSite and a CSRF or Origin check.');
  return note('frame', 'Clickjacking is reduced by frame ancestors or X-Frame-Options, not by hiding a button.');
}

export function inspectStorage(place: 'cookie' | 'local' | 'session' | 'indexeddb') {
  const map = {
    cookie: 'Cookies travel with matching requests. HttpOnly cookies are not readable from JavaScript.',
    local: 'localStorage survives reloads and is readable by page script. Do not put a long-lived secret there.',
    session: 'sessionStorage lasts for the tab session and is still readable by page script.',
    indexeddb: 'IndexedDB stores structured records asynchronously. It is not a secret store by itself.',
  } as const;
  return map[place];
}

export function workerExchange(mainMessage: string, workerBusy: boolean) {
  if (!mainMessage.trim()) return note('idle', 'The main thread sent no message.');
  if (workerBusy) return note('queued', `Worker queued ${mainMessage} because a previous task is still running.`);
  return note('replied', `Worker received ${mainMessage} and posted a result back. Shared memory is not used in this model.`);
}
