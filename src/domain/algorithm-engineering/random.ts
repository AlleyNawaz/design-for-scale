import { ALGORITHM_LIMITS, ALGORITHM_SIMULATION_LABEL } from './model';
import { createRng, randomInt, shuffleInPlace } from './rng';
import { isSorted } from './sort';

export interface RandomizedSortResult {
  label: string;
  seed: number;
  input: number[];
  output: number[];
  pivots: number[];
}

export function randomizedQuickSort(values: number[], seed: number): RandomizedSortResult {
  const rng = createRng(seed);
  const array = [...values];
  const pivots: number[] = [];

  const swap = (i: number, j: number) => {
    const tmp = array[i];
    array[i] = array[j];
    array[j] = tmp;
  };

  const partition = (low: number, high: number) => {
    const pivotIndex = randomInt(rng, low, high);
    pivots.push(array[pivotIndex]);
    swap(pivotIndex, high);
    const pivot = array[high];
    let i = low;
    for (let j = low; j < high; j += 1) {
      if (array[j] < pivot) {
        swap(i, j);
        i += 1;
      }
    }
    swap(i, high);
    return i;
  };

  const sort = (low: number, high: number) => {
    if (low >= high) return;
    const p = partition(low, high);
    sort(low, p - 1);
    sort(p + 1, high);
  };

  sort(0, array.length - 1);
  if (!isSorted(array)) throw new Error('Randomized quicksort produced an unsorted array.');
  return {
    label: `${ALGORITHM_SIMULATION_LABEL} Seed ${seed} makes this run reproducible.`,
    seed,
    input: [...values],
    output: array,
    pivots,
  };
}

export function reservoirSample<T>(stream: T[], k: number, seed: number): { label: string; seed: number; sample: T[] } {
  if (k < 0) throw new Error('Sample size cannot be negative.');
  const rng = createRng(seed);
  const sample = stream.slice(0, Math.min(k, stream.length));
  for (let i = k; i < stream.length; i += 1) {
    const j = randomInt(rng, 0, i);
    if (j < k) sample[j] = stream[i];
  }
  return {
    label: `${ALGORITHM_SIMULATION_LABEL} Seed ${seed} makes this reservoir sample reproducible.`,
    seed,
    sample,
  };
}

export function shuffledCopy(values: number[], seed: number): number[] {
  return shuffleInPlace([...values], createRng(seed));
}

export function generateSortInput(size: number, seed: number): number[] {
  const length = Math.min(ALGORITHM_LIMITS.maxArrayLength, Math.max(1, Math.trunc(size)));
  const rng = createRng(seed);
  return Array.from({ length }, () => randomInt(rng, 0, 20));
}
