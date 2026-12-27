import { ALGORITHM_LIMITS, ALGORITHM_SIMULATION_LABEL } from './model';

export interface SearchResult {
  label: string;
  index: number;
  comparisons: number;
  steps: string[];
}

function boundArray(values: number[]): number[] {
  if (values.length > ALGORITHM_LIMITS.maxArrayLength) {
    throw new Error(`Search accepts at most ${ALGORITHM_LIMITS.maxArrayLength} values.`);
  }
  return values;
}

export function linearSearch(values: number[], target: number): SearchResult {
  const array = boundArray(values);
  const steps: string[] = [];
  for (let i = 0; i < array.length; i += 1) {
    steps.push(`Compare index ${i} value ${array[i]} with ${target}.`);
    if (array[i] === target) {
      return { label: ALGORITHM_SIMULATION_LABEL, index: i, comparisons: i + 1, steps };
    }
  }
  return { label: ALGORITHM_SIMULATION_LABEL, index: -1, comparisons: array.length, steps };
}

export function binarySearch(values: number[], target: number): SearchResult {
  const array = boundArray(values);
  for (let i = 1; i < array.length; i += 1) {
    if (array[i - 1] > array[i]) throw new Error('Binary search requires a sorted array.');
  }
  const steps: string[] = [];
  let low = 0;
  let high = array.length - 1;
  let comparisons = 0;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comparisons += 1;
    steps.push(`low=${low} high=${high} mid=${mid} value=${array[mid]}.`);
    if (array[mid] === target) {
      return { label: ALGORITHM_SIMULATION_LABEL, index: mid, comparisons, steps };
    }
    if (array[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return { label: ALGORITHM_SIMULATION_LABEL, index: -1, comparisons, steps };
}

/** First index whose value is >= target, or array.length if none. */
export function lowerBound(values: number[], target: number): number {
  const array = boundArray(values);
  let low = 0;
  let high = array.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (array[mid] < target) low = mid + 1;
    else high = mid;
  }
  return low;
}

/** First index whose value is > target, or array.length if none. */
export function upperBound(values: number[], target: number): number {
  const array = boundArray(values);
  let low = 0;
  let high = array.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (array[mid] <= target) low = mid + 1;
    else high = mid;
  }
  return low;
}
