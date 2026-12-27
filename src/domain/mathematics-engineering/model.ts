export const MATHEMATICS_ENGINEERING_SIMULATION_LABEL =
  'Educational simulation. This laboratory computes a bounded teaching model. It does not run a computer-algebra system, a production cryptographic library, a SAT competition solver, or host execution of learner code, and approximate floating-point results are labeled as approximations.';

export const MATH_LABS = [
  { id: 'set-theory', title: 'Set theory visualizer', section: 'Sets' },
  { id: 'venn', title: 'Venn diagram workbench', section: 'Sets' },
  { id: 'truth-table', title: 'Logic truth-table generator', section: 'Logic' },
  { id: 'boolean-simplify', title: 'Boolean algebra simplifier', section: 'Logic' },
  { id: 'predicate-logic', title: 'Predicate logic explorer', section: 'Logic' },
  { id: 'proof-construct', title: 'Proof construction workbench', section: 'Proofs' },
  { id: 'induction', title: 'Mathematical induction visualizer', section: 'Proofs' },
  { id: 'combinatorics', title: 'Permutation and combination calculator', section: 'Counting' },
  { id: 'probability', title: 'Probability simulator', section: 'Probability' },
  { id: 'birthday', title: 'Birthday paradox simulator', section: 'Probability' },
  { id: 'bayes', title: 'Bayes theorem visualizer', section: 'Probability' },
  { id: 'graph-theory', title: 'Graph theory explorer', section: 'Graphs' },
  { id: 'graph-traversal', title: 'Graph traversal visualizer', section: 'Graphs' },
  { id: 'graph-coloring', title: 'Graph coloring simulator', section: 'Graphs' },
  { id: 'max-flow', title: 'Maximum flow workbench', section: 'Graphs' },
  { id: 'modular', title: 'Modular arithmetic calculator', section: 'Numbers' },
  { id: 'prime-factor', title: 'Prime factorization explorer', section: 'Numbers' },
  { id: 'euclidean', title: 'Euclidean algorithm visualizer', section: 'Numbers' },
  { id: 'matrix', title: 'Matrix operation workbench', section: 'Algebra' },
  { id: 'gaussian', title: 'Gaussian elimination visualizer', section: 'Algebra' },
  { id: 'vector-transform', title: 'Vector transformation explorer', section: 'Algebra' },
  { id: 'recurrence', title: 'Recurrence relation solver', section: 'Algorithms' },
  { id: 'big-o', title: 'Big O growth comparison', section: 'Algorithms' },
  { id: 'amortized', title: 'Amortized analysis workbench', section: 'Algorithms' },
  { id: 'tree', title: 'Tree structure visualizer', section: 'Algorithms' },
  { id: 'dfa-nfa', title: 'DFA and NFA simulator', section: 'Theory' },
  { id: 'cfg-parser', title: 'Context-free grammar parser explorer', section: 'Theory' },
  { id: 'turing', title: 'Turing machine educational simulator', section: 'Theory' },
  { id: 'complexity', title: 'Complexity class explorer', section: 'Theory' },
  { id: 'entropy', title: 'Entropy calculator', section: 'Information' },
  { id: 'huffman', title: 'Huffman coding visualizer', section: 'Information' },
  { id: 'error-correction', title: 'Error correction simulator', section: 'Information' },
  { id: 'rsa-math', title: 'RSA mathematics workbench', section: 'Crypto' },
  { id: 'diffie-hellman', title: 'Diffie-Hellman educational simulator', section: 'Crypto' },
  { id: 'linear-programming', title: 'Linear programming visualizer', section: 'Optimization' },
  { id: 'gradient-descent', title: 'Gradient descent visualizer', section: 'Optimization' },
  { id: 'floating-point', title: 'Floating-point precision explorer', section: 'Numerics' },
  { id: 'stats-distribution', title: 'Statistical distribution simulator', section: 'Statistics' },
  { id: 'hypothesis', title: 'Hypothesis testing workbench', section: 'Statistics' },
  { id: 'hoare', title: 'Hoare logic verification explorer', section: 'Formal' },
] as const;

export type MathLabId = (typeof MATH_LABS)[number]['id'];

export interface MathLabResult {
  ok: boolean;
  exact: boolean;
  output: string;
  steps: string[];
  error?: string;
}

export function mathOk(output: string, steps: string[], exact = true): MathLabResult {
  return { ok: true, exact, output, steps };
}

export function mathFail(error: string, steps: string[] = []): MathLabResult {
  return { ok: false, exact: true, output: '', steps, error };
}
