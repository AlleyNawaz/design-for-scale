import { ALGORITHM_LIMITS, ALGORITHM_SIMULATION_LABEL } from './model';

export interface MatchResult {
  label: string;
  indexes: number[];
  comparisons: number;
  steps: string[];
  prefix?: number[];
}

function boundText(text: string, pattern: string): void {
  if (text.length > ALGORITHM_LIMITS.maxStringLength || pattern.length > ALGORITHM_LIMITS.maxStringLength) {
    throw new Error(`String labs accept at most ${ALGORITHM_LIMITS.maxStringLength} characters.`);
  }
}

export function naiveMatch(text: string, pattern: string): MatchResult {
  boundText(text, pattern);
  const indexes: number[] = [];
  const steps: string[] = [];
  let comparisons = 0;
  if (pattern.length === 0) {
    return { label: ALGORITHM_SIMULATION_LABEL, indexes: [0], comparisons: 0, steps: ['Empty pattern matches at index 0.'] };
  }
  for (let i = 0; i <= text.length - pattern.length; i += 1) {
    let matched = true;
    for (let j = 0; j < pattern.length; j += 1) {
      comparisons += 1;
      steps.push(`Compare text[${i + j}]=${text[i + j]} with pattern[${j}]=${pattern[j]}.`);
      if (text[i + j] !== pattern[j]) {
        matched = false;
        break;
      }
    }
    if (matched) indexes.push(i);
  }
  return { label: ALGORITHM_SIMULATION_LABEL, indexes, comparisons, steps };
}

export function prefixFunction(pattern: string): number[] {
  if (pattern.length > ALGORITHM_LIMITS.maxStringLength) {
    throw new Error(`Prefix function accepts at most ${ALGORITHM_LIMITS.maxStringLength} characters.`);
  }
  const pi = Array.from({ length: pattern.length }, () => 0);
  for (let i = 1; i < pattern.length; i += 1) {
    let j = pi[i - 1];
    while (j > 0 && pattern[i] !== pattern[j]) j = pi[j - 1];
    if (pattern[i] === pattern[j]) j += 1;
    pi[i] = j;
  }
  return pi;
}

export function kmpMatch(text: string, pattern: string): MatchResult {
  boundText(text, pattern);
  if (pattern.length === 0) {
    return { label: ALGORITHM_SIMULATION_LABEL, indexes: [0], comparisons: 0, steps: ['Empty pattern matches at index 0.'], prefix: [] };
  }
  const pi = prefixFunction(pattern);
  const indexes: number[] = [];
  const steps: string[] = [`Prefix function: ${pi.join(',')}.`];
  let comparisons = 0;
  let j = 0;
  for (let i = 0; i < text.length; i += 1) {
    while (j > 0 && text[i] !== pattern[j]) {
      comparisons += 1;
      steps.push(`Mismatch at text ${i}; fall back from ${j} to ${pi[j - 1]}.`);
      j = pi[j - 1];
    }
    comparisons += 1;
    if (text[i] === pattern[j]) {
      steps.push(`Match text[${i}] with pattern[${j}].`);
      j += 1;
    } else {
      steps.push(`Mismatch text[${i}] with pattern[${j}].`);
    }
    if (j === pattern.length) {
      indexes.push(i - pattern.length + 1);
      steps.push(`Found pattern at index ${i - pattern.length + 1}.`);
      j = pi[j - 1];
    }
  }
  return { label: ALGORITHM_SIMULATION_LABEL, indexes, comparisons, steps, prefix: pi };
}
