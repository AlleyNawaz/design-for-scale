import { ALGORITHM_SIMULATION_LABEL } from './model';

export const COMPLEXITY_SNIPPETS = [
  {
    id: 'single-loop',
    title: 'Single loop',
    code: 'for (let i = 0; i < n; i += 1) sum += a[i];',
    time: 'Theta(n)',
    space: 'Theta(1)',
    reason: 'The loop body runs once per input element and uses a constant number of extra variables.',
  },
  {
    id: 'nested-loops',
    title: 'Nested loops',
    code: 'for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) sum += a[i] + a[j];',
    time: 'Theta(n^2)',
    space: 'Theta(1)',
    reason: 'The inner loop runs n times for each of n outer iterations.',
  },
  {
    id: 'binary-search-loop',
    title: 'Binary search loop',
    code: 'while (low <= high) { mid = floor((low+high)/2); if (a[mid] === target) return mid; if (a[mid] < target) low = mid + 1; else high = mid - 1; }',
    time: 'Theta(log n)',
    space: 'Theta(1)',
    reason: 'Each comparison discards half of the remaining sorted range.',
  },
  {
    id: 'merge-sort',
    title: 'Merge sort recursion',
    code: 'sort(left half); sort(right half); merge the two halves;',
    time: 'Theta(n log n)',
    space: 'Theta(n)',
    reason: 'The recurrence T(n) = 2T(n/2) + Theta(n) solves to Theta(n log n), and the merge buffer is linear.',
  },
  {
    id: 'graph-bfs',
    title: 'Breadth-first search',
    code: 'enqueue start; while queue not empty, visit unseen neighbors;',
    time: 'Theta(V + E)',
    space: 'Theta(V)',
    reason: 'Each vertex is enqueued at most once and each adjacency list entry is scanned a constant number of times.',
  },
] as const;

export function analyzeSnippet(id: string) {
  const snippet = COMPLEXITY_SNIPPETS.find((item) => item.id === id);
  if (!snippet) {
    return {
      label: ALGORITHM_SIMULATION_LABEL,
      ok: false as const,
      reason: 'This analyzer accepts only the documented snippet ids. It does not parse arbitrary learner code.',
    };
  }
  return { label: ALGORITHM_SIMULATION_LABEL, ok: true as const, snippet };
}

export interface SatClause {
  literals: Array<{ variable: string; negated: boolean }>;
}

export function evaluate3Sat(clauses: SatClause[], assignment: Record<string, boolean>): { ok: boolean; failedClause: number | null } {
  for (let i = 0; i < clauses.length; i += 1) {
    const clause = clauses[i];
    if (clause.literals.length !== 3) {
      return { ok: false, failedClause: i };
    }
    const satisfied = clause.literals.some((literal) => {
      const value = assignment[literal.variable] === true;
      return literal.negated ? !value : value;
    });
    if (!satisfied) return { ok: false, failedClause: i };
  }
  return { ok: true, failedClause: null };
}

export function isVertexCover(nodeCount: number, edges: Array<[number, number]>, cover: number[]): boolean {
  const chosen = new Set(cover);
  if ([...chosen].some((node) => node < 0 || node >= nodeCount)) return false;
  return edges.every(([a, b]) => chosen.has(a) || chosen.has(b));
}

export const COMPLEXITY_THEORY_NOTES = [
  'P contains decision problems solvable in polynomial time by a deterministic machine.',
  'NP contains decision problems whose yes answers can be verified in polynomial time.',
  'NP-complete problems are in NP and are NP-hard. A polynomial-time algorithm for one would give polynomial-time algorithms for all of NP.',
  'P versus NP is unsolved. This laboratory does not claim that the question has been answered.',
  'The halting problem is undecidable. No program decides for every program and input whether that program eventually halts.',
  'A problem can be hard in practice without a proof of NP-completeness, and an NP-complete problem can still have useful special cases or approximations.',
] as const;

export interface PerformanceModel {
  label: string;
  n: number;
  insertionWorstComparisons: number;
  mergeComparisonsUpper: number;
  note: string;
}

export function analyticalSortModel(n: number): PerformanceModel {
  const size = Math.max(0, Math.trunc(n));
  const insertionWorstComparisons = (size * (size - 1)) / 2;
  const mergeComparisonsUpper = size <= 1 ? 0 : Math.ceil(size * Math.log2(size));
  return {
    label: `${ALGORITHM_SIMULATION_LABEL} These are analytical counts, not measured runtimes.`,
    n: size,
    insertionWorstComparisons,
    mergeComparisonsUpper,
    note: 'For small n, an asymptotically slower algorithm can still do less work because constants and simple loops matter. This model does not invent milliseconds.',
  };
}
