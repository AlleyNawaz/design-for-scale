import { mathFail, mathOk, type MathLabResult } from './model';

const MAX_SET = 12;
const MAX_N = 20;
const MAX_GRAPH = 8;
const MAX_STEPS = 40;

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values.map((item) => item.trim()).filter(Boolean))].sort();
}

export function parseSet(raw: string): string[] | null {
  const items = uniqueSorted(raw.split(/[,\s]+/));
  if (items.length > MAX_SET) return null;
  return items;
}

export function setUnion(a: string[], b: string[]): string[] {
  return uniqueSorted([...a, ...b]);
}

export function setIntersection(a: string[], b: string[]): string[] {
  const right = new Set(b);
  return a.filter((item) => right.has(item));
}

export function setDifference(a: string[], b: string[]): string[] {
  const right = new Set(b);
  return a.filter((item) => !right.has(item));
}

export function setComplement(universe: string[], subset: string[]): string[] {
  return setDifference(universe, subset);
}

export function cartesianProduct(a: string[], b: string[]): string[] {
  const pairs: string[] = [];
  for (const left of a) {
    for (const right of b) pairs.push(`(${left},${right})`);
  }
  return pairs;
}

export function powerSet(values: string[]): string[][] {
  const result: string[][] = [[]];
  for (const value of values) {
    const extra = result.map((subset) => [...subset, value]);
    result.push(...extra);
  }
  return result;
}

export function operateSets(leftRaw: string, rightRaw: string, universeRaw: string, op: string): MathLabResult {
  const left = parseSet(leftRaw);
  const right = parseSet(rightRaw);
  const universe = parseSet(universeRaw);
  if (!left || !right || !universe) return mathFail(`Each set may contain at most ${MAX_SET} distinct items.`);
  if (op === 'union') {
    const value = setUnion(left, right);
    return mathOk(`{${value.join(', ')}}`, [`A = {${left.join(', ')}}`, `B = {${right.join(', ')}}`, `A union B = {${value.join(', ')}}`]);
  }
  if (op === 'intersection') {
    const value = setIntersection(left, right);
    return mathOk(`{${value.join(', ')}}`, [`A intersection B = {${value.join(', ')}}`]);
  }
  if (op === 'difference') {
    const value = setDifference(left, right);
    return mathOk(`{${value.join(', ')}}`, [`A minus B = {${value.join(', ')}}`]);
  }
  if (op === 'complement') {
    if (left.some((item) => !universe.includes(item))) return mathFail('A must be a subset of the universe.');
    const value = setComplement(universe, left);
    return mathOk(`{${value.join(', ')}}`, [`U = {${universe.join(', ')}}`, `complement of A = {${value.join(', ')}}`]);
  }
  if (op === 'cartesian') {
    const value = cartesianProduct(left, right);
    return mathOk(`{${value.join(', ')}}`, [`|A x B| = ${left.length} * ${right.length} = ${value.length}`]);
  }
  if (op === 'power') {
    if (left.length > 6) return mathFail('Power set is bounded to 6 elements in this laboratory.');
    const value = powerSet(left);
    return mathOk(`${value.length} subsets`, value.map((subset) => `{${subset.join(', ')}}`));
  }
  return mathFail('Unknown set operation.');
}

export function vennCounts(leftRaw: string, rightRaw: string): MathLabResult {
  const left = parseSet(leftRaw);
  const right = parseSet(rightRaw);
  if (!left || !right) return mathFail(`Each set may contain at most ${MAX_SET} distinct items.`);
  const onlyLeft = setDifference(left, right);
  const onlyRight = setDifference(right, left);
  const both = setIntersection(left, right);
  return mathOk(`only A ${onlyLeft.length}, both ${both.length}, only B ${onlyRight.length}`, [
    `only A: {${onlyLeft.join(', ')}}`,
    `A and B: {${both.join(', ')}}`,
    `only B: {${onlyRight.join(', ')}}`,
    '|A union B| = |A| + |B| - |A intersection B|',
  ]);
}

type Bool = boolean;

function evalExpr(expr: string, env: Record<string, Bool>): Bool | null {
  const tokens = expr.replace(/\s+/g, '');
  let i = 0;
  const eat = (value: string) => {
    if (!tokens.startsWith(value, i)) return false;
    i += value.length;
    return true;
  };
  const parseAtom = (): Bool | null => {
    if (eat('!')) {
      const inner = parseAtom();
      return inner === null ? null : !inner;
    }
    if (eat('(')) {
      const inner = parseOr();
      if (!eat(')')) return null;
      return inner;
    }
    const match = tokens.slice(i).match(/^[A-D]/);
    if (!match) return null;
    i += 1;
    return env[match[0]] ?? null;
  };
  const parseAnd = (): Bool | null => {
    let left = parseAtom();
    if (left === null) return null;
    while (eat('&')) {
      const right = parseAtom();
      if (right === null) return null;
      left = left && right;
    }
    return left;
  };
  const parseOr = (): Bool | null => {
    let left = parseAnd();
    if (left === null) return null;
    while (eat('|')) {
      const right = parseAnd();
      if (right === null) return null;
      left = left || right;
    }
    return left;
  };
  const value = parseOr();
  if (value === null || i !== tokens.length) return null;
  return value;
}

export function truthTable(expr: string, vars: string[]): MathLabResult {
  const names = uniqueSorted(vars).filter((name) => /^[A-D]$/.test(name));
  if (names.length === 0 || names.length > 4) return mathFail('Use 1 to 4 variables named A, B, C, or D.');
  const rows: string[] = [];
  for (let mask = 0; mask < 2 ** names.length; mask += 1) {
    const env: Record<string, Bool> = {};
    names.forEach((name, index) => {
      env[name] = Boolean(mask & (1 << (names.length - 1 - index)));
    });
    const value = evalExpr(expr, env);
    if (value === null) return mathFail('Use ! & | and parentheses with variables A to D.');
    rows.push(`${names.map((name) => `${name}=${env[name] ? 1 : 0}`).join(' ')} => ${value ? 1 : 0}`);
  }
  return mathOk(`${rows.length} rows`, rows);
}

export function simplifyBoolean(expr: string): MathLabResult {
  const compact = expr.replace(/\s+/g, '');
  const demorganAnd = compact.match(/^!\((.+)&(.+)\)$/);
  if (demorganAnd) {
    return mathOk(`!${demorganAnd[1]}|!${demorganAnd[2]}`, ['De Morgan: !(P & Q) = !P | !Q']);
  }
  const demorganOr = compact.match(/^!\((.+)\|(.+)\)$/);
  if (demorganOr) {
    return mathOk(`!${demorganOr[1]}&!${demorganOr[2]}`, ['De Morgan: !(P | Q) = !P & !Q']);
  }
  if (compact === 'A&1' || compact === '1&A') return mathOk('A', ['Identity: P & 1 = P']);
  if (compact === 'A|0' || compact === '0|A') return mathOk('A', ['Identity: P | 0 = P']);
  if (compact === 'A&0' || compact === '0&A') return mathOk('0', ['Null: P & 0 = 0']);
  if (compact === 'A|1' || compact === '1|A') return mathOk('1', ['Null: P | 1 = 1']);
  if (compact === 'A&A') return mathOk('A', ['Idempotent: P & P = P']);
  if (compact === 'A|A') return mathOk('A', ['Idempotent: P | P = P']);
  if (compact === '!!A') return mathOk('A', ['Double negation: !!P = P']);
  return mathFail('This simplifier covers De Morgan, identity, null, idempotent, and double-negation forms only.');
}

export function explorePredicate(domainRaw: string, predicate: string): MathLabResult {
  const domain = parseSet(domainRaw);
  if (!domain || domain.length === 0) return mathFail('Provide a non-empty domain of at most 12 items.');
  const numbers = domain.map(Number);
  if (numbers.some((value) => !Number.isInteger(value))) return mathFail('This explorer uses integer domains.');
  if (predicate === 'forall-even') {
    const ok = numbers.every((value) => value % 2 === 0);
    return mathOk(ok ? 'true' : 'false', numbers.map((value) => `${value} even? ${value % 2 === 0}`));
  }
  if (predicate === 'exists-even') {
    const ok = numbers.some((value) => value % 2 === 0);
    return mathOk(ok ? 'true' : 'false', numbers.map((value) => `${value} even? ${value % 2 === 0}`));
  }
  if (predicate === 'forall-exists-greater') {
    const steps = numbers.map((x) => {
      const witness = numbers.find((y) => y > x);
      return `x=${x} has y=${witness ?? 'none'}`;
    });
    const ok = numbers.every((x) => numbers.some((y) => y > x));
    return mathOk(ok ? 'true' : 'false', ['forall x exists y: y > x', ...steps, 'Order of quantifiers matters. exists y forall x is a different claim.']);
  }
  return mathFail('Unknown predicate.');
}

export function constructProof(kind: string): MathLabResult {
  if (kind === 'direct') {
    return mathOk('even + even = even', [
      'Assume n = 2k and m = 2j.',
      'n + m = 2k + 2j = 2(k + j).',
      'Therefore n + m is even.',
    ]);
  }
  if (kind === 'contradiction') {
    return mathOk('sqrt(2) is irrational', [
      'Assume sqrt(2) = a/b in lowest terms.',
      'Then a^2 = 2 b^2, so a is even. Write a = 2k.',
      'Then 4k^2 = 2 b^2, so b is even, contradicting lowest terms.',
    ]);
  }
  if (kind === 'contrapositive') {
    return mathOk('if n^2 even then n even', [
      'The contrapositive is: if n is odd then n^2 is odd.',
      'Odd n = 2k+1. n^2 = 4k^2 + 4k + 1 = 2(2k^2 + 2k) + 1, which is odd.',
    ]);
  }
  if (kind === 'cases') {
    return mathOk('|n| is n or -n', [
      'Case n >= 0: |n| = n.',
      'Case n < 0: |n| = -n.',
    ]);
  }
  if (kind === 'counterexample') {
    return mathOk('n^2 > n is false for n = 1', ['Claim: every integer n satisfies n^2 > n.', 'Counterexample: 1^2 = 1, which is not greater than 1.']);
  }
  return mathFail('Unknown proof kind.');
}

export function inductionSum(n: number): MathLabResult {
  if (!Number.isInteger(n) || n < 0 || n > 40) return mathFail('n must be an integer from 0 to 40.');
  const closed = (n * (n + 1)) / 2;
  const steps = [
    'Claim: 1 + ... + n = n(n+1)/2.',
    'Base n = 0: both sides are 0.',
    'Assume the claim for k. Then sum to k+1 = k(k+1)/2 + (k+1) = (k+1)(k+2)/2.',
    `For n = ${n}, the closed form is ${closed}.`,
  ];
  let running = 0;
  for (let i = 1; i <= n; i += 1) running += i;
  if (running !== closed) return mathFail('Internal check failed.');
  return mathOk(String(closed), steps);
}

export function factorial(n: number): number | null {
  if (!Number.isInteger(n) || n < 0 || n > MAX_N) return null;
  let value = 1;
  for (let i = 2; i <= n; i += 1) value *= i;
  return value;
}

export function permutations(n: number, k: number): number | null {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0 || n > MAX_N || k > n) return null;
  let value = 1;
  for (let i = 0; i < k; i += 1) value *= n - i;
  return value;
}

export function combinations(n: number, k: number): number | null {
  const p = permutations(n, k);
  const f = factorial(k);
  if (p === null || f === null) return null;
  return p / f;
}

export function countCombinatorics(n: number, k: number, kind: string): MathLabResult {
  if (kind === 'perm') {
    const value = permutations(n, k);
    if (value === null) return mathFail('Need integers 0 <= k <= n <= 20.');
    return mathOk(String(value), [`P(${n},${k}) = ${n}! / (${n}-${k})! = ${value}`]);
  }
  if (kind === 'comb') {
    const value = combinations(n, k);
    if (value === null) return mathFail('Need integers 0 <= k <= n <= 20.');
    return mathOk(String(value), [`C(${n},${k}) = P(${n},${k}) / ${k}! = ${value}`, `C(n,k) = C(n,n-k)`]);
  }
  if (kind === 'password') {
    if (!Number.isInteger(n) || !Number.isInteger(k) || n < 1 || k < 1 || n > 16 || k > 8) return mathFail('Alphabet 1 to 16 and length 1 to 8.');
    const value = n ** k;
    return mathOk(String(value), [`Search space = alphabet^length = ${n}^${k} = ${value}`]);
  }
  return mathFail('Unknown counting kind.');
}

export function discreteProbability(favorable: number, total: number): MathLabResult {
  if (!Number.isInteger(favorable) || !Number.isInteger(total) || total <= 0 || favorable < 0 || favorable > total) {
    return mathFail('Need integers 0 <= favorable <= total and total > 0.');
  }
  const p = favorable / total;
  return mathOk(p.toFixed(6), [
    `P = ${favorable}/${total} = ${p}.`,
    'This is a theoretical probability for equally likely outcomes.',
    'An empirical frequency from samples can differ.',
  ]);
}

export function birthdayCollision(people: number, days = 365): MathLabResult {
  if (!Number.isInteger(people) || people < 1 || people > 80 || !Number.isInteger(days) || days < 2 || days > 366) {
    return mathFail('People must be 1 to 80 and days 2 to 366.');
  }
  if (people > days) return mathOk('1', ['Pigeonhole: more people than days forces a collision.', 'P = 1']);
  let noCollision = 1;
  const steps = ['P(no collision) = product (days - i) / days for i = 1 to n-1'];
  for (let i = 1; i < people; i += 1) {
    noCollision *= (days - i) / days;
    if (i <= 4 || i === people - 1) steps.push(`after ${i + 1} people, P(no collision) = ${noCollision.toFixed(6)}`);
  }
  const collision = 1 - noCollision;
  return mathOk(collision.toFixed(6), [...steps, `P(collision) = ${collision.toFixed(6)}`, 'This is an exact product for the uniform independent model, not a census.'], true);
}

export function bayesTheorem(prior: number, likelihood: number, falsePositive: number): MathLabResult {
  if (![prior, likelihood, falsePositive].every((value) => Number.isFinite(value) && value >= 0 && value <= 1)) {
    return mathFail('Probabilities must be between 0 and 1.');
  }
  const evidence = likelihood * prior + falsePositive * (1 - prior);
  if (evidence === 0) return mathFail('Evidence probability is 0, so Bayes theorem does not apply.');
  const posterior = (likelihood * prior) / evidence;
  return mathOk(posterior.toFixed(6), [
    `P(B) = ${likelihood} * ${prior} + ${falsePositive} * ${1 - prior} = ${evidence}`,
    `P(A|B) = ${likelihood} * ${prior} / ${evidence} = ${posterior}`,
    'A rare event can still have a modest posterior if the false-positive rate is high.',
  ]);
}

export interface TeachGraph {
  nodes: string[];
  edges: Array<[string, string]>;
}

export function parseGraph(nodesRaw: string, edgesRaw: string): TeachGraph | null {
  const nodes = uniqueSorted(nodesRaw.split(/[,\s]+/));
  if (nodes.length === 0 || nodes.length > MAX_GRAPH) return null;
  const edges: Array<[string, string]> = [];
  for (const part of edgesRaw.split(/[,\s]+/).filter(Boolean)) {
    const match = part.match(/^([A-H])-([A-H])$/);
    if (!match || !nodes.includes(match[1]) || !nodes.includes(match[2])) return null;
    edges.push([match[1], match[2]]);
  }
  return { nodes, edges };
}

function neighbors(graph: TeachGraph, node: string): string[] {
  return graph.edges.flatMap(([a, b]) => (a === node ? [b] : b === node ? [a] : []));
}

export function exploreGraph(nodesRaw: string, edgesRaw: string): MathLabResult {
  const graph = parseGraph(nodesRaw, edgesRaw);
  if (!graph) return mathFail('Use nodes A to H and undirected edges such as A-B. At most 8 nodes.');
  const degrees = graph.nodes.map((node) => `${node}:${neighbors(graph, node).length}`);
  const seen = new Set<string>();
  const components: string[][] = [];
  for (const node of graph.nodes) {
    if (seen.has(node)) continue;
    const stack = [node];
    const component: string[] = [];
    seen.add(node);
    while (stack.length) {
      const current = stack.pop() as string;
      component.push(current);
      for (const next of neighbors(graph, current)) {
        if (!seen.has(next)) {
          seen.add(next);
          stack.push(next);
        }
      }
    }
    components.push(component.sort());
  }
  return mathOk(`${components.length} components`, [`degrees ${degrees.join(' ')}`, ...components.map((item, index) => `component ${index + 1}: ${item.join(',')}`)]);
}

export function traverseGraph(nodesRaw: string, edgesRaw: string, start: string, mode: 'bfs' | 'dfs'): MathLabResult {
  const graph = parseGraph(nodesRaw, edgesRaw);
  if (!graph || !graph.nodes.includes(start)) return mathFail('Start node must belong to a valid bounded graph.');
  const seen = new Set<string>([start]);
  const order: string[] = [];
  const bag = [start];
  while (bag.length) {
    const current = mode === 'bfs' ? bag.shift() as string : bag.pop() as string;
    order.push(current);
    const nextNodes = neighbors(graph, current).sort();
    for (const next of mode === 'bfs' ? nextNodes : [...nextNodes].reverse()) {
      if (!seen.has(next)) {
        seen.add(next);
        bag.push(next);
      }
    }
  }
  return mathOk(order.join(' -> '), [`${mode.toUpperCase()} from ${start}`, ...order.map((node, index) => `step ${index + 1}: ${node}`)]);
}

export function colorGraph(nodesRaw: string, edgesRaw: string): MathLabResult {
  const graph = parseGraph(nodesRaw, edgesRaw);
  if (!graph) return mathFail('Invalid graph.');
  const color: Record<string, number> = {};
  for (const node of graph.nodes) {
    const used = new Set(neighbors(graph, node).map((next) => color[next]).filter((value) => value !== undefined));
    let candidate = 1;
    while (used.has(candidate)) candidate += 1;
    color[node] = candidate;
  }
  const usedColors = Math.max(...Object.values(color), 0);
  return mathOk(`${usedColors} colors`, graph.nodes.map((node) => `${node} -> color ${color[node]}`).concat(['This is a greedy coloring, not a proof of the chromatic number.']));
}

export function maxFlowTeaching(): MathLabResult {
  return mathOk('5', [
    'Teaching network: S-A 3, S-B 2, A-B 1, A-T 2, B-T 3.',
    'Augment S-A-T by 2. Residual S-A is 1 and A-T is 0.',
    'Augment S-B-T by 2. Residual S-B is 0 and B-T is 1.',
    'Augment S-A-B-T by 1. Total flow is 2 + 2 + 1 = 5.',
    'The cut {S} has capacity 5, so max flow equals min cut on this network.',
    'This is a fixed teaching network, not a general max-flow solver.',
  ]);
}

export function mod(a: number, m: number): number | null {
  if (!Number.isInteger(a) || !Number.isInteger(m) || m <= 0) return null;
  return ((a % m) + m) % m;
}

export function modularCalc(a: number, b: number, m: number, op: string): MathLabResult {
  if (op === 'add') {
    const value = mod(a + b, m);
    if (value === null) return mathFail('Use integers and a positive modulus.');
    return mathOk(String(value), [`(${a} + ${b}) mod ${m} = ${value}`]);
  }
  if (op === 'mul') {
    const value = mod(a * b, m);
    if (value === null) return mathFail('Use integers and a positive modulus.');
    return mathOk(String(value), [`(${a} * ${b}) mod ${m} = ${value}`]);
  }
  if (op === 'inv') {
    if (!Number.isInteger(a) || !Number.isInteger(m) || m <= 1) return mathFail('Use an integer and modulus > 1.');
    const g = gcd(a, m);
    if (g !== 1) return mathFail(`Inverse does not exist because gcd(${a}, ${m}) = ${g}.`);
    let inv = 1;
    while (mod(a * inv, m) !== 1) inv += 1;
    return mathOk(String(inv), [`${a} * ${inv} = ${a * inv} = 1 mod ${m}`]);
  }
  return mathFail('Unknown modular operation.');
}

export function factorize(n: number): MathLabResult {
  if (!Number.isInteger(n) || n < 2 || n > 1_000_000) return mathFail('n must be an integer from 2 to 1000000.');
  const factors: number[] = [];
  let value = n;
  for (let p = 2; p * p <= value; p += 1) {
    while (value % p === 0) {
      factors.push(p);
      value /= p;
    }
  }
  if (value > 1) factors.push(value);
  return mathOk(factors.join(' * '), [`Trial division of ${n}.`, ...factors.map((factor, index) => `factor ${index + 1}: ${factor}`)]);
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const next = x % y;
    x = y;
    y = next;
  }
  return x;
}

export function euclidSteps(a: number, b: number): MathLabResult {
  if (!Number.isInteger(a) || !Number.isInteger(b)) return mathFail('Use integers.');
  const steps: string[] = [];
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    steps.push(`${x} = ${Math.floor(x / y)} * ${y} + ${x % y}`);
    const next = x % y;
    x = y;
    y = next;
  }
  steps.push(`gcd = ${x}`);
  return mathOk(String(x), steps);
}

function parseMatrix(raw: string): number[][] | null {
  const rows = raw.split(';').map((row) => row.trim()).filter(Boolean);
  if (rows.length === 0 || rows.length > 3) return null;
  const matrix = rows.map((row) => row.split(/[,\s]+/).map(Number));
  if (matrix.some((row) => row.length === 0 || row.length > 3 || row.some((value) => !Number.isFinite(value)))) return null;
  if (matrix.some((row) => row.length !== matrix[0].length)) return null;
  return matrix;
}

export function multiplyMatrices(leftRaw: string, rightRaw: string): MathLabResult {
  const left = parseMatrix(leftRaw);
  const right = parseMatrix(rightRaw);
  if (!left || !right) return mathFail('Use matrices up to 3x3 with rows separated by semicolons.');
  if (left[0].length !== right.length) return mathFail('Inner dimensions must match.');
  const result = left.map((row) =>
    right[0].map((_, col) => row.reduce((sum, value, index) => sum + value * right[index][col], 0)),
  );
  return mathOk(result.map((row) => row.join(',')).join('; '), result.map((row, index) => `row ${index + 1}: ${row.join(' ')}`));
}

export function gaussianSolve(raw: string): MathLabResult {
  const matrix = parseMatrix(raw);
  if (!matrix || matrix.length !== 2 || matrix[0].length !== 3) return mathFail('Enter a 2x3 augmented matrix, for example 2,1,5; 1,3,8.');
  const a = matrix.map((row) => [...row]);
  const steps = [`Start ${a.map((row) => row.join(',')).join(' ; ')}`];
  if (a[0][0] === 0) {
    if (a[1][0] === 0) return mathFail('The first column is zero. This laboratory needs a pivot.');
    [a[0], a[1]] = [a[1], a[0]];
    steps.push('Swap rows to get a nonzero pivot.');
  }
  const factor = a[1][0] / a[0][0];
  a[1] = a[1].map((value, index) => value - factor * a[0][index]);
  steps.push(`R2 = R2 - (${factor}) R1 -> ${a[1].join(',')}`);
  if (a[1][1] === 0) return mathFail('The system is singular or has no unique solution.');
  const y = a[1][2] / a[1][1];
  const x = (a[0][2] - a[0][1] * y) / a[0][0];
  steps.push(`y = ${y}`, `x = ${x}`);
  return mathOk(`x=${x}, y=${y}`, steps, false);
}

export function transformVector(x: number, y: number, kind: string): MathLabResult {
  if (![x, y].every(Number.isFinite)) return mathFail('Vector components must be numbers.');
  if (kind === 'scale2') return mathOk(`(${2 * x}, ${2 * y})`, ['Scale by 2 is multiplication by diag(2,2).']);
  if (kind === 'reflect-x') return mathOk(`(${x}, ${-y})`, ['Reflection across the x-axis sends (x,y) to (x,-y).']);
  if (kind === 'rotate90') return mathOk(`(${-y}, ${x})`, ['A 90 degree counterclockwise rotation sends (x,y) to (-y,x).']);
  if (kind === 'dot-unit-x') return mathOk(String(x), [`(x,y) dot (1,0) = ${x}`]);
  return mathFail('Unknown transform.');
}

export function solveRecurrence(kind: string, n: number): MathLabResult {
  if (!Number.isInteger(n) || n < 1 || n > 32 || (n & (n - 1)) !== 0) return mathFail('n must be a power of 2 from 1 to 32.');
  if (kind === 'merge') {
    const value = n * Math.log2(n);
    return mathOk(`Theta(n log n), value ${value}`, [
      'T(n) = 2 T(n/2) + n, T(1) = 0.',
      'Master theorem: a = 2, b = 2, f(n) = n, log_b a = 1, so case 2.',
      `T(${n}) = ${n} log2(${n}) = ${value}.`,
    ]);
  }
  if (kind === 'binary') {
    const value = Math.log2(n);
    return mathOk(`Theta(log n), value ${value}`, [`Binary search halves the input. log2(${n}) = ${value}.`]);
  }
  if (kind === 'linear') {
    return mathOk(`Theta(n), value ${n}`, [`A single scan is Theta(n). For n = ${n} the teaching count is ${n}.`]);
  }
  return mathFail('Unknown recurrence.');
}

export function compareGrowth(n: number): MathLabResult {
  if (!Number.isInteger(n) || n < 1 || n > 64) return mathFail('n must be an integer from 1 to 64.');
  const rows = [
    `log2 n = ${Math.log2(n).toFixed(4)}`,
    `n = ${n}`,
    `n log2 n = ${(n * Math.log2(n)).toFixed(4)}`,
    `n^2 = ${n * n}`,
    `2^n = ${n <= 20 ? 2 ** n : 'omitted above n=20 to keep the display bounded'}`,
  ];
  return mathOk(rows.join('; '), ['These are analytical growth values, not measured runtimes.', ...rows], false);
}

export function amortizedAppend(appends: number): MathLabResult {
  if (!Number.isInteger(appends) || appends < 1 || appends > 64) return mathFail('Appends must be 1 to 64.');
  let capacity = 1;
  let copies = 0;
  const steps: string[] = [];
  for (let i = 1; i <= appends; i += 1) {
    if (i > capacity) {
      copies += capacity;
      capacity *= 2;
      steps.push(`append ${i}: grow to ${capacity}, copies so far ${copies}`);
    }
  }
  return mathOk(`copies ${copies}, amortized ${(copies + appends) / appends}`, [
    'Each append writes one new item. Doubling copies the old items.',
    ...steps,
    `Total writes including copies: ${copies + appends}. Amortized writes per append: ${(copies + appends) / appends}.`,
  ]);
}

export function treeStats(raw: string): MathLabResult {
  const keys = raw.split(/[,\s]+/).map(Number);
  if (keys.length === 0 || keys.length > 15 || keys.some((value) => !Number.isInteger(value))) return mathFail('Enter 1 to 15 integer keys in level order, using empty slots only by omitting trailing values.');
  const height = Math.floor(Math.log2(keys.length));
  const full = keys.length === 2 ** (height + 1) - 1;
  return mathOk(`nodes ${keys.length}, height ${height}`, [
    `Level order: ${keys.join(', ')}`,
    `Height of a complete level-order tree with ${keys.length} nodes is floor(log2 ${keys.length}) = ${height}.`,
    full ? 'This teaching tree is perfect.' : 'This teaching tree is complete only if the last level is filled left to right. The laboratory assumes that layout.',
  ]);
}

export function runDfa(input: string): MathLabResult {
  if (!/^[01]*$/.test(input) || input.length > 24) return mathFail('Input must be a binary string of length at most 24.');
  let state: 'even' | 'odd' = 'even';
  const steps = [`start ${state}`];
  for (const symbol of input) {
    if (symbol === '1') state = state === 'even' ? 'odd' : 'even';
    steps.push(`read ${symbol} -> ${state}`);
  }
  const accepted = state === 'even';
  return mathOk(accepted ? 'accept' : 'reject', [...steps, 'The DFA accepts an even number of 1s. 0 leaves the state unchanged.']);
}

export function parseCfg(input: string): MathLabResult {
  if (!/^[ab]*$/.test(input) || input.length > 16) return mathFail('Use a string of a and b with length at most 16.');
  const accepted = /^a+b+$/.test(input) && input.split('a').length - 1 === input.split('b').length - 1;
  return mathOk(accepted ? 'accept' : 'reject', [
    'Grammar: S -> a S b | a b',
    accepted ? `Derivation length is ${input.length / 2}.` : 'The string is not a^n b^n for n >= 1.',
    'This parser checks the language { a^n b^n | n >= 1 }. It is not a general CFG parser.',
  ]);
}

export function runTuring(input: string): MathLabResult {
  if (!/^[01]*$/.test(input) || input.length > 12) return mathFail('Use a binary tape of length at most 12.');
  const tape = input.split('');
  let head = 0;
  let steps = 0;
  const log = [`tape ${tape.join('') || '_'}`];
  while (head < tape.length && steps < MAX_STEPS) {
    if (tape[head] === '0') tape[head] = '1';
    else tape[head] = '0';
    head += 1;
    steps += 1;
    log.push(`step ${steps}: ${tape.join('')} head ${head}`);
  }
  if (steps >= MAX_STEPS && head < tape.length) return mathFail('Step bound reached.');
  return mathOk(tape.join('') || '_', [...log, 'This machine flips every bit and halts. It is an educational tape model, not a general Turing-machine IDE.']);
}

export function exploreComplexity(problem: string): MathLabResult {
  if (problem === 'sort-compare') return mathOk('P', ['Comparison sorting has polynomial algorithms such as merge sort.', 'P versus NP is unsolved. This laboratory does not claim a solution.']);
  if (problem === 'sat') return mathOk('NP-complete', ['SAT is in NP because a truth assignment can be checked in polynomial time.', 'SAT is NP-complete by the Cook-Levin theorem.', 'P versus NP remains open.']);
  if (problem === 'halt') return mathOk('undecidable', ['The halting problem is undecidable.', 'No algorithm decides halt for every program and input.', 'This is a computability limit, not an NP question.']);
  return mathFail('Unknown problem.');
}

export function shannonEntropy(probs: number[]): MathLabResult {
  if (probs.length === 0 || probs.length > 8) return mathFail('Use 1 to 8 probabilities.');
  if (probs.some((value) => !Number.isFinite(value) || value < 0)) return mathFail('Probabilities must be non-negative numbers.');
  const sum = probs.reduce((total, value) => total + value, 0);
  if (Math.abs(sum - 1) > 1e-9) return mathFail('Probabilities must sum to 1.');
  let entropy = 0;
  const steps: string[] = [];
  for (const p of probs) {
    if (p === 0) {
      steps.push('0 log 0 is taken as 0.');
      continue;
    }
    const term = -p * Math.log2(p);
    entropy += term;
    steps.push(`- ${p} log2(${p}) = ${term.toFixed(6)}`);
  }
  return mathOk(entropy.toFixed(6), [...steps, `H = ${entropy.toFixed(6)} bits`], false);
}

export function huffmanCodes(raw: string): MathLabResult {
  const parts = raw.split(/[,\s]+/).filter(Boolean);
  const items = parts.map((part) => {
    const [symbol, freq] = part.split(':');
    return { symbol, freq: Number(freq) };
  });
  if (items.length < 2 || items.length > 6 || items.some((item) => !item.symbol || !Number.isInteger(item.freq) || item.freq <= 0)) {
    return mathFail('Enter 2 to 6 symbol:frequency pairs with positive integer frequencies.');
  }
  type Node = { freq: number; symbol?: string; left?: Node; right?: Node };
  const forest: Node[] = items.map((item) => ({ freq: item.freq, symbol: item.symbol }));
  const steps = items.map((item) => `${item.symbol}:${item.freq}`);
  while (forest.length > 1) {
    forest.sort((a, b) => a.freq - b.freq || String(a.symbol).localeCompare(String(b.symbol)));
    const left = forest.shift() as Node;
    const right = forest.shift() as Node;
    const parent = { freq: left.freq + right.freq, left, right };
    steps.push(`merge ${left.symbol ?? 'node'} and ${right.symbol ?? 'node'} -> ${parent.freq}`);
    forest.push(parent);
  }
  const codes: Record<string, string> = {};
  const walk = (node: Node, prefix: string) => {
    if (node.symbol) {
      codes[node.symbol] = prefix || '0';
      return;
    }
    if (node.left) walk(node.left, `${prefix}0`);
    if (node.right) walk(node.right, `${prefix}1`);
  };
  walk(forest[0], '');
  return mathOk(Object.entries(codes).map(([symbol, code]) => `${symbol}=${code}`).join(' '), [...steps, ...Object.entries(codes).map(([symbol, code]) => `${symbol} -> ${code}`)]);
}

export function hamming74(data: string, flipIndex?: number): MathLabResult {
  if (!/^[01]{4}$/.test(data)) return mathFail('Enter 4 data bits.');
  const d = data.split('').map(Number);
  const p1 = d[0] ^ d[1] ^ d[3];
  const p2 = d[0] ^ d[2] ^ d[3];
  const p4 = d[1] ^ d[2] ^ d[3];
  const code = [p1, p2, d[0], p4, d[1], d[2], d[3]];
  const received = [...code];
  if (flipIndex !== undefined) {
    if (!Number.isInteger(flipIndex) || flipIndex < 1 || flipIndex > 7) return mathFail('Flip index must be 1 to 7.');
    received[flipIndex - 1] ^= 1;
  }
  const s1 = received[0] ^ received[2] ^ received[4] ^ received[6];
  const s2 = received[1] ^ received[2] ^ received[5] ^ received[6];
  const s4 = received[3] ^ received[4] ^ received[5] ^ received[6];
  const syndrome = s1 + 2 * s2 + 4 * s4;
  const corrected = [...received];
  if (syndrome !== 0) corrected[syndrome - 1] ^= 1;
  return mathOk(corrected.join(''), [
    `Encoded ${code.join('')}`,
    `Received ${received.join('')}`,
    `Syndrome ${syndrome}${syndrome === 0 ? ' (no single-bit error)' : ` (correct bit ${syndrome})`}`,
    `Corrected ${corrected.join('')}`,
    'Hamming (7,4) corrects one bit error. Two flips can be miscorrected.',
  ]);
}

function modPow(base: number, exp: number, modn: number): number {
  let result = 1n;
  let b = BigInt(base) % BigInt(modn);
  let e = BigInt(exp);
  const m = BigInt(modn);
  while (e > 0n) {
    if (e & 1n) result = (result * b) % m;
    b = (b * b) % m;
    e >>= 1n;
  }
  return Number(result);
}

export function rsaToy(message: number): MathLabResult {
  if (!Number.isInteger(message) || message < 0 || message >= 3233) return mathFail('Message must be an integer from 0 to 3232.');
  const cipher = modPow(message, 17, 3233);
  const plain = modPow(cipher, 2753, 3233);
  return mathOk(`cipher ${cipher}, recovered ${plain}`, [
    'Teaching primes p=61, q=53, n=3233, phi=3120, e=17, d=2753.',
    `c = ${message}^17 mod 3233 = ${cipher}`,
    `m = ${cipher}^2753 mod 3233 = ${plain}`,
    'These keys are public teaching values. They are not secure production cryptography.',
  ]);
}

export function diffieHellmanToy(a = 6, b = 15): MathLabResult {
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < 1 || a > 22 || b > 22) return mathFail('Private exponents must be integers from 1 to 22.');
  const A = modPow(5, a, 23);
  const B = modPow(5, b, 23);
  const s1 = modPow(B, a, 23);
  const s2 = modPow(A, b, 23);
  return mathOk(`shared ${s1}`, [
    'Teaching group: p=23, g=5.',
    `A = 5^${a} mod 23 = ${A}`,
    `B = 5^${b} mod 23 = ${B}`,
    `shared = ${s1} and ${s2}`,
    'These parameters are a public teaching example. They are not a secure key exchange.',
  ]);
}

export function linearProgram2d(): MathLabResult {
  const vertices = [
    { x: 0, y: 0, z: 0 },
    { x: 4, y: 0, z: 12 },
    { x: 4, y: 1, z: 16 },
    { x: 1, y: 4, z: 19 },
    { x: 0, y: 4, z: 16 },
  ];
  const best = vertices.reduce((winner, item) => (item.z > winner.z ? item : winner));
  return mathOk(`max 3x+4y = ${best.z} at (${best.x},${best.y})`, [
    'Maximize 3x + 4y subject to x + y <= 5, x <= 4, y <= 4, x >= 0, y >= 0.',
    ...vertices.map((item) => `(${item.x},${item.y}) -> ${item.z}`),
    'A linear objective over a polygon attains its maximum at a vertex.',
  ]);
}

export function gradientDescent(start: number, rate: number, steps: number): MathLabResult {
  if (!Number.isFinite(start) || !Number.isFinite(rate) || rate <= 0 || rate > 1 || !Number.isInteger(steps) || steps < 1 || steps > 20) {
    return mathFail('Use a finite start, rate in (0,1], and 1 to 20 steps.');
  }
  let x = start;
  const log = [`f(x) = x^2, f'(x) = 2x`, `start x=${x}`];
  for (let i = 1; i <= steps; i += 1) {
    x = x - rate * 2 * x;
    log.push(`step ${i}: x=${x.toFixed(6)}`);
  }
  return mathOk(x.toFixed(6), [...log, 'This is a one-variable teaching descent. It is not a general optimizer.'], false);
}

export function floatingPointDemo(kind: string): MathLabResult {
  if (kind === 'add') {
    const sum = 0.1 + 0.2;
    return mathOk(String(sum), [
      '0.1 and 0.2 are not exact binary fractions.',
      `0.1 + 0.2 = ${sum}`,
      `equal to 0.3? ${sum === 0.3}`,
      'Money totals should use integer minor units or a decimal type.',
    ], false);
  }
  if (kind === 'epsilon') {
    return mathOk(String(Number.EPSILON), [`Number.EPSILON = ${Number.EPSILON}`, 'Comparisons of floats need a tolerance when values are computed.']);
  }
  if (kind === 'div0') return mathFail('Division by zero is rejected. IEEE 754 would produce Infinity, which this laboratory does not treat as a normal result.');
  return mathFail('Unknown floating-point demo.');
}

export function describeSample(raw: string): MathLabResult {
  const values = raw.split(/[,\s]+/).map(Number);
  if (values.length < 2 || values.length > 24 || values.some((value) => !Number.isFinite(value))) return mathFail('Enter 2 to 24 finite numbers.');
  const sorted = [...values].sort((a, b) => a - b);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1);
  const median = sorted.length % 2 === 1 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
  const p95Index = Math.min(sorted.length - 1, Math.ceil(0.95 * sorted.length) - 1);
  return mathOk(`mean ${mean.toFixed(4)}`, [
    `n = ${values.length}`,
    `mean = ${mean.toFixed(4)}`,
    `sample variance = ${variance.toFixed(4)}`,
    `median = ${median}`,
    `p95 nearest-rank = ${sorted[p95Index]}`,
    'A sample statistic is not the whole population. Correlation is not causation.',
  ], false);
}

export function hypothesisZ(mean: number, hypothesized: number, sigma: number, n: number): MathLabResult {
  if (![mean, hypothesized, sigma].every(Number.isFinite) || sigma <= 0 || !Number.isInteger(n) || n < 2) {
    return mathFail('Use a positive sigma and n >= 2.');
  }
  const se = sigma / Math.sqrt(n);
  const z = (mean - hypothesized) / se;
  return mathOk(z.toFixed(4), [
    `standard error = ${sigma} / sqrt(${n}) = ${se.toFixed(4)}`,
    `z = (${mean} - ${hypothesized}) / ${se.toFixed(4)} = ${z.toFixed(4)}`,
    'A z score is not a p-value by itself. This laboratory does not invent a significance decision without a stated threshold.',
  ], false);
}

export function hoareTriple(kind: string): MathLabResult {
  if (kind === 'assign') {
    return mathOk('valid', [
      'Triple: {x = 2} x := x + 1 {x = 3}',
      'Assignment axiom: {P[e/x]} x := e {P}.',
      'The postcondition x = 3 becomes x + 1 = 3, which is x = 2.',
    ]);
  }
  if (kind === 'loop') {
    return mathOk('invariant holds for the teaching sum loop', [
      'Invariant: s equals the sum of the first i items.',
      'Initialization: i = 0 and s = 0.',
      'Maintenance: s := s + a[i]; i := i + 1 keeps the invariant.',
      'Termination: i = n implies s is the sum of the whole array.',
    ]);
  }
  return mathFail('Unknown Hoare example.');
}

export const MATH_LAB_DEFAULTS: Record<string, string> = {
  rsaCipher65: '2790',
};
