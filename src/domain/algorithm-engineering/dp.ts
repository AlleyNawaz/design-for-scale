import { ALGORITHM_LIMITS, ALGORITHM_SIMULATION_LABEL } from './model';

export interface DpTableResult {
  label: string;
  table: number[][];
  value: number;
  reconstruction: string[];
  explanation: string;
}

function boundDim(size: number, name: string): void {
  if (size < 0 || size > ALGORITHM_LIMITS.maxDpDimension) {
    throw new Error(`${name} must be 0 to ${ALGORITHM_LIMITS.maxDpDimension}.`);
  }
}

export function knapsack01(weights: number[], values: number[], capacity: number): DpTableResult {
  if (weights.length !== values.length) throw new Error('Weights and values must have the same length.');
  boundDim(weights.length, 'Item count');
  boundDim(capacity, 'Capacity');
  if (weights.some((weight) => weight < 0) || values.some((value) => value < 0) || capacity < 0) {
    throw new Error('Knapsack weights, values, and capacity must be non-negative.');
  }
  const n = weights.length;
  const table = Array.from({ length: n + 1 }, () => Array.from({ length: capacity + 1 }, () => 0));
  for (let i = 1; i <= n; i += 1) {
    for (let w = 0; w <= capacity; w += 1) {
      table[i][w] = table[i - 1][w];
      if (weights[i - 1] <= w) {
        table[i][w] = Math.max(table[i][w], table[i - 1][w - weights[i - 1]] + values[i - 1]);
      }
    }
  }
  const chosen: string[] = [];
  let w = capacity;
  for (let i = n; i >= 1; i -= 1) {
    if (table[i][w] !== table[i - 1][w]) {
      chosen.push(`item ${i - 1} weight ${weights[i - 1]} value ${values[i - 1]}`);
      w -= weights[i - 1];
    }
  }
  chosen.reverse();
  return {
    label: ALGORITHM_SIMULATION_LABEL,
    table,
    value: table[n][capacity],
    reconstruction: chosen,
    explanation: 'State dp[i][w] is the best value using the first i items and capacity w. The transition takes or skips item i.',
  };
}

export function longestCommonSubsequence(a: string, b: string): DpTableResult {
  if (a.length > ALGORITHM_LIMITS.maxDpDimension || b.length > ALGORITHM_LIMITS.maxDpDimension) {
    throw new Error(`LCS strings accept at most ${ALGORITHM_LIMITS.maxDpDimension} characters.`);
  }
  const table = Array.from({ length: a.length + 1 }, () => Array.from({ length: b.length + 1 }, () => 0));
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      table[i][j] = a[i - 1] === b[j - 1] ? table[i - 1][j - 1] + 1 : Math.max(table[i - 1][j], table[i][j - 1]);
    }
  }
  const chars: string[] = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      chars.push(a[i - 1]);
      i -= 1;
      j -= 1;
    } else if (table[i - 1][j] >= table[i][j - 1]) i -= 1;
    else j -= 1;
  }
  chars.reverse();
  return {
    label: ALGORITHM_SIMULATION_LABEL,
    table,
    value: table[a.length][b.length],
    reconstruction: chars,
    explanation: 'State dp[i][j] is the LCS length of the first i and j characters. Equal characters extend the diagonal.',
  };
}

export function editDistance(a: string, b: string): DpTableResult {
  if (a.length > ALGORITHM_LIMITS.maxDpDimension || b.length > ALGORITHM_LIMITS.maxDpDimension) {
    throw new Error(`Edit distance strings accept at most ${ALGORITHM_LIMITS.maxDpDimension} characters.`);
  }
  const table = Array.from({ length: a.length + 1 }, () => Array.from({ length: b.length + 1 }, () => 0));
  for (let i = 0; i <= a.length; i += 1) table[i][0] = i;
  for (let j = 0; j <= b.length; j += 1) table[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      if (a[i - 1] === b[j - 1]) table[i][j] = table[i - 1][j - 1];
      else table[i][j] = 1 + Math.min(table[i - 1][j], table[i][j - 1], table[i - 1][j - 1]);
    }
  }
  return {
    label: ALGORITHM_SIMULATION_LABEL,
    table,
    value: table[a.length][b.length],
    reconstruction: [`edit distance ${table[a.length][b.length]}`],
    explanation: 'State dp[i][j] is the cost to turn the first i characters into the first j. Delete, insert, and substitute are the three moves.',
  };
}

export function fibonacciBottomUp(n: number): number[] {
  boundDim(n, 'Fibonacci n');
  if (n === 0) return [0];
  const table = [0, 1];
  for (let i = 2; i <= n; i += 1) table[i] = table[i - 1] + table[i - 2];
  return table;
}

export function fibonacciTopDown(n: number): { value: number; cache: Array<number | null> } {
  boundDim(n, 'Fibonacci n');
  const cache: Array<number | null> = Array.from({ length: n + 1 }, () => null);
  const solve = (k: number): number => {
    if (cache[k] !== null) return cache[k] as number;
    const value = k <= 1 ? k : solve(k - 1) + solve(k - 2);
    cache[k] = value;
    return value;
  };
  return { value: solve(n), cache };
}
