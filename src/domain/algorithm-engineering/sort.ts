import { ALGORITHM_LIMITS, ALGORITHM_SIMULATION_LABEL } from './model';

export type SortAlgorithm = 'insertion' | 'merge' | 'quick' | 'heap' | 'counting';

export interface SortStep {
  array: number[];
  compared: number[];
  swapped: number[];
  note: string;
}

export interface SortTrace {
  label: string;
  algorithm: SortAlgorithm;
  input: number[];
  output: number[];
  comparisons: number;
  writes: number;
  steps: SortStep[];
  stable: boolean;
  inPlace: boolean;
  complexity: string;
}

function snapshot(array: number[], compared: number[], swapped: number[], note: string): SortStep {
  return { array: [...array], compared, swapped, note };
}

function bounded(values: number[]): number[] {
  if (values.length > ALGORITHM_LIMITS.maxArrayLength) {
    throw new Error(`Sort traces accept at most ${ALGORITHM_LIMITS.maxArrayLength} values.`);
  }
  return [...values];
}

function finish(
  algorithm: SortAlgorithm,
  input: number[],
  array: number[],
  comparisons: number,
  writes: number,
  steps: SortStep[],
  meta: { stable: boolean; inPlace: boolean; complexity: string },
): SortTrace {
  return {
    label: ALGORITHM_SIMULATION_LABEL,
    algorithm,
    input,
    output: [...array],
    comparisons,
    writes,
    steps,
    ...meta,
  };
}

export function insertionSortTrace(values: number[]): SortTrace {
  const input = bounded(values);
  const array = [...input];
  const steps: SortStep[] = [snapshot(array, [], [], 'Start insertion sort.')];
  let comparisons = 0;
  let writes = 0;
  for (let i = 1; i < array.length; i += 1) {
    const key = array[i];
    let j = i - 1;
    while (j >= 0) {
      comparisons += 1;
      steps.push(snapshot(array, [j, j + 1], [], `Compare ${array[j]} with ${key}.`));
      if (array[j] <= key) break;
      array[j + 1] = array[j];
      writes += 1;
      steps.push(snapshot(array, [j, j + 1], [j, j + 1], `Shift ${array[j]} right.`));
      j -= 1;
    }
    array[j + 1] = key;
    writes += 1;
    steps.push(snapshot(array, [], [j + 1], `Insert ${key} at index ${j + 1}.`));
  }
  return finish('insertion', input, array, comparisons, writes, steps, {
    stable: true,
    inPlace: true,
    complexity: 'Worst-case Theta(n^2) comparisons. Best case Theta(n) on an already sorted array.',
  });
}

export function mergeSortTrace(values: number[]): SortTrace {
  const input = bounded(values);
  const array = [...input];
  const steps: SortStep[] = [snapshot(array, [], [], 'Start merge sort.')];
  let comparisons = 0;
  let writes = 0;

  const merge = (left: number, mid: number, right: number) => {
    const leftPart = array.slice(left, mid + 1);
    const rightPart = array.slice(mid + 1, right + 1);
    let i = 0;
    let j = 0;
    let k = left;
    while (i < leftPart.length && j < rightPart.length) {
      comparisons += 1;
      steps.push(snapshot(array, [left + i, mid + 1 + j], [], `Compare ${leftPart[i]} and ${rightPart[j]}.`));
      if (leftPart[i] <= rightPart[j]) {
        array[k] = leftPart[i];
        i += 1;
      } else {
        array[k] = rightPart[j];
        j += 1;
      }
      writes += 1;
      steps.push(snapshot(array, [], [k], `Write ${array[k]} into index ${k}.`));
      k += 1;
    }
    while (i < leftPart.length) {
      array[k] = leftPart[i];
      writes += 1;
      steps.push(snapshot(array, [], [k], `Copy remaining left value ${array[k]}.`));
      i += 1;
      k += 1;
    }
    while (j < rightPart.length) {
      array[k] = rightPart[j];
      writes += 1;
      steps.push(snapshot(array, [], [k], `Copy remaining right value ${array[k]}.`));
      j += 1;
      k += 1;
    }
  };

  const sort = (left: number, right: number) => {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    sort(left, mid);
    sort(mid + 1, right);
    merge(left, mid, right);
  };

  sort(0, array.length - 1);
  return finish('merge', input, array, comparisons, writes, steps, {
    stable: true,
    inPlace: false,
    complexity: 'Theta(n log n) comparisons. Extra O(n) merge buffer.',
  });
}

export function quickSortTrace(values: number[]): SortTrace {
  const input = bounded(values);
  const array = [...input];
  const steps: SortStep[] = [snapshot(array, [], [], 'Start quicksort with the last element as pivot.')];
  let comparisons = 0;
  let writes = 0;

  const swap = (i: number, j: number) => {
    if (i === j) return;
    const tmp = array[i];
    array[i] = array[j];
    array[j] = tmp;
    writes += 2;
    steps.push(snapshot(array, [i, j], [i, j], `Swap indexes ${i} and ${j}.`));
  };

  const partition = (low: number, high: number) => {
    const pivot = array[high];
    let i = low;
    for (let j = low; j < high; j += 1) {
      comparisons += 1;
      steps.push(snapshot(array, [j, high], [], `Compare ${array[j]} with pivot ${pivot}.`));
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
    const pivotIndex = partition(low, high);
    sort(low, pivotIndex - 1);
    sort(pivotIndex + 1, high);
  };

  sort(0, array.length - 1);
  return finish('quick', input, array, comparisons, writes, steps, {
    stable: false,
    inPlace: true,
    complexity: 'Average Theta(n log n). Worst case Theta(n^2) when every pivot is extreme.',
  });
}

export function heapSortTrace(values: number[]): SortTrace {
  const input = bounded(values);
  const array = [...input];
  const steps: SortStep[] = [snapshot(array, [], [], 'Start heapsort by building a max-heap.')];
  let comparisons = 0;
  let writes = 0;

  const swap = (i: number, j: number) => {
    if (i === j) return;
    const tmp = array[i];
    array[i] = array[j];
    array[j] = tmp;
    writes += 2;
    steps.push(snapshot(array, [i, j], [i, j], `Swap heap indexes ${i} and ${j}.`));
  };

  const siftDown = (start: number, end: number) => {
    let root = start;
    while (true) {
      const left = root * 2 + 1;
      const right = left + 1;
      let largest = root;
      if (left <= end) {
        comparisons += 1;
        if (array[left] > array[largest]) largest = left;
      }
      if (right <= end) {
        comparisons += 1;
        if (array[right] > array[largest]) largest = right;
      }
      if (largest === root) return;
      swap(root, largest);
      root = largest;
    }
  };

  for (let start = Math.floor(array.length / 2) - 1; start >= 0; start -= 1) {
    siftDown(start, array.length - 1);
  }
  for (let end = array.length - 1; end > 0; end -= 1) {
    swap(0, end);
    siftDown(0, end - 1);
  }
  return finish('heap', input, array, comparisons, writes, steps, {
    stable: false,
    inPlace: true,
    complexity: 'Worst-case O(n log n). Not stable.',
  });
}

export function countingSortTrace(values: number[]): SortTrace {
  const input = bounded(values);
  if (input.some((value) => value < 0 || value > ALGORITHM_LIMITS.maxValue)) {
    throw new Error(`Counting sort accepts integers from 0 to ${ALGORITHM_LIMITS.maxValue}.`);
  }
  const counts = Array.from({ length: ALGORITHM_LIMITS.maxValue + 1 }, () => 0);
  const steps: SortStep[] = [snapshot(input, [], [], 'Count each value.')];
  let writes = 0;
  for (const value of input) {
    counts[value] += 1;
    writes += 1;
  }
  const output: number[] = [];
  for (let value = 0; value < counts.length; value += 1) {
    for (let count = 0; count < counts[value]; count += 1) {
      output.push(value);
      writes += 1;
      steps.push(snapshot(output, [], [output.length - 1], `Emit ${value}.`));
    }
  }
  return finish('counting', input, output, 0, writes, steps, {
    stable: true,
    inPlace: false,
    complexity: 'Theta(n + k) for value range k. Not a comparison sort.',
  });
}

export function sortTrace(algorithm: SortAlgorithm, values: number[]): SortTrace {
  if (algorithm === 'insertion') return insertionSortTrace(values);
  if (algorithm === 'merge') return mergeSortTrace(values);
  if (algorithm === 'quick') return quickSortTrace(values);
  if (algorithm === 'heap') return heapSortTrace(values);
  return countingSortTrace(values);
}

export function isSorted(values: number[]): boolean {
  for (let i = 1; i < values.length; i += 1) {
    if (values[i - 1] > values[i]) return false;
  }
  return true;
}
