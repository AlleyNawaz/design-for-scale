import { DFS_LANG_LIMITS, LANGUAGE_SIMULATION_LABEL } from './ast';

export interface HeapObject {
  id: string;
  label: string;
  size: number;
  start: number;
  refs: string[];
  rooted: boolean;
  marked: boolean;
  freed: boolean;
  allocatedAt: number;
}

export interface HeapState {
  label: string;
  objects: HeapObject[];
  nextId: number;
  tick: number;
  freeUnits: number;
  capacity: number;
  log: string[];
}

export function createHeap(): HeapState {
  return {
    label: `${LANGUAGE_SIMULATION_LABEL} Heap sizes and fragmentation are teaching units, not hardware measurements.`,
    objects: [],
    nextId: 1,
    tick: 0,
    freeUnits: 16,
    capacity: 16,
    log: ['Heap starts empty with 16 teaching units.'],
  };
}

function live(heap: HeapState): HeapObject[] {
  return heap.objects.filter((object) => !object.freed);
}

function occupied(heap: HeapState): boolean[] {
  const cells = Array.from({ length: heap.capacity }, () => false);
  for (const object of live(heap)) {
    for (let index = object.start; index < object.start + object.size; index += 1) {
      if (index >= 0 && index < heap.capacity) cells[index] = true;
    }
  }
  return cells;
}

function freeRuns(heap: HeapState): number[] {
  const cells = occupied(heap);
  const runs: number[] = [];
  let run = 0;
  for (const cell of cells) {
    if (!cell) {
      run += 1;
    } else if (run > 0) {
      runs.push(run);
      run = 0;
    }
  }
  if (run > 0) runs.push(run);
  return runs;
}

function firstFit(heap: HeapState, size: number): number | null {
  const cells = occupied(heap);
  let runStart = 0;
  let run = 0;
  for (let index = 0; index <= cells.length; index += 1) {
    if (index < cells.length && !cells[index]) {
      if (run === 0) runStart = index;
      run += 1;
      if (run >= size) return runStart;
    } else {
      run = 0;
    }
  }
  return null;
}

export function heapUsage(heap: HeapState): {
  liveObjects: number;
  usedUnits: number;
  freeUnits: number;
  contiguousFreeUnits: number;
  fragmentedUnits: number;
} {
  const usedUnits = live(heap).reduce((sum, object) => sum + object.size, 0);
  const freeUnits = heap.capacity - usedUnits;
  const runs = freeRuns(heap);
  const contiguousFreeUnits = runs.length === 0 ? 0 : Math.max(...runs);
  return {
    liveObjects: live(heap).length,
    usedUnits,
    freeUnits,
    contiguousFreeUnits,
    fragmentedUnits: Math.max(0, freeUnits - contiguousFreeUnits),
  };
}

export function allocateObject(heap: HeapState, label: string, size: number, rooted = false): HeapState {
  if (!Number.isInteger(size) || size < 1 || size > 8) {
    return { ...heap, log: [...heap.log, 'Allocation rejected. Size must be an integer from 1 to 8 teaching units.'] };
  }
  if (live(heap).length >= DFS_LANG_LIMITS.maxHeapObjects) {
    return { ...heap, log: [...heap.log, 'Allocation rejected. The teaching heap is full.'] };
  }
  const start = firstFit(heap, size);
  const usage = heapUsage(heap);
  if (start === null) {
    return {
      ...heap,
      log: [
        ...heap.log,
        `Allocation of ${label} needs ${size} contiguous units. Free units ${usage.freeUnits}. Largest contiguous free run ${usage.contiguousFreeUnits}.`,
      ],
    };
  }
  const object: HeapObject = {
    id: `o${heap.nextId}`,
    label,
    size,
    start,
    refs: [],
    rooted,
    marked: false,
    freed: false,
    allocatedAt: heap.tick + 1,
  };
  const next = {
    ...heap,
    nextId: heap.nextId + 1,
    tick: heap.tick + 1,
    objects: [...heap.objects, object],
  };
  return {
    ...next,
    freeUnits: heapUsage(next).freeUnits,
    log: [...heap.log, `Allocated ${object.id} ${label} size ${size} at unit ${start}${rooted ? ' as a root' : ''}.`],
  };
}

export function setRoot(heap: HeapState, id: string, rooted: boolean): HeapState {
  return {
    ...heap,
    objects: heap.objects.map((object) => (object.id === id && !object.freed ? { ...object, rooted } : object)),
    log: [...heap.log, `${rooted ? 'Rooted' : 'Unrooted'} ${id}.`],
  };
}

export function addReference(heap: HeapState, from: string, to: string): HeapState {
  const source = heap.objects.find((object) => object.id === from && !object.freed);
  const target = heap.objects.find((object) => object.id === to && !object.freed);
  if (!source || !target) return { ...heap, log: [...heap.log, 'Reference rejected. Both objects must be live.'] };
  if (source.refs.includes(to)) return { ...heap, log: [...heap.log, `${from} already points to ${to}.`] };
  return {
    ...heap,
    objects: heap.objects.map((object) => (object.id === from ? { ...object, refs: [...object.refs, to] } : object)),
    log: [...heap.log, `${from} now references ${to}.`],
  };
}

export function reachableIds(heap: HeapState): string[] {
  const byId = new Map(live(heap).map((object) => [object.id, object]));
  const seen = new Set<string>();
  const stack = live(heap).filter((object) => object.rooted).map((object) => object.id);
  while (stack.length > 0) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    const object = byId.get(id);
    object?.refs.forEach((ref) => {
      if (!seen.has(ref)) stack.push(ref);
    });
  }
  return [...seen];
}

export function markAndSweep(heap: HeapState): HeapState {
  const reachable = new Set(reachableIds(heap));
  const objects = heap.objects.map((object) => {
    if (object.freed) return object;
    if (reachable.has(object.id)) return { ...object, marked: true };
    return { ...object, marked: false, freed: true, refs: [] };
  });
  const collected = objects.filter((object) => object.freed && heap.objects.find((item) => item.id === object.id && !item.freed));
  const next = {
    ...heap,
    tick: heap.tick + 1,
    objects: objects.map((object) => ({ ...object, marked: false })),
  };
  const usage = heapUsage(next);
  return {
    ...next,
    freeUnits: usage.freeUnits,
    log: [
      ...heap.log,
      `Marked ${reachable.size} reachable objects from roots.`,
      collected.length === 0
        ? 'Sweep found no unreachable objects.'
        : `Sweep freed ${collected.map((object) => object.id).join(', ')}. Free units may now be split into holes.`,
      `Largest contiguous free run is ${usage.contiguousFreeUnits}. Fragmented units outside that run: ${usage.fragmentedUnits}.`,
    ],
  };
}

export function compactHeap(heap: HeapState): HeapState {
  let cursor = 0;
  const moved = new Map<string, number>();
  const liveObjects = live(heap).slice().sort((left, right) => left.start - right.start);
  for (const object of liveObjects) {
    moved.set(object.id, cursor);
    cursor += object.size;
  }
  const next = {
    ...heap,
    tick: heap.tick + 1,
    objects: heap.objects.map((object) => (moved.has(object.id) ? { ...object, start: moved.get(object.id)! } : object)),
  };
  const usage = heapUsage(next);
  return {
    ...next,
    freeUnits: usage.freeUnits,
    log: [...heap.log, 'Compacted live objects. Free teaching units are contiguous again. This is not a real allocator.'],
  };
}

export function seedGcExample(): HeapState {
  let heap = createHeap();
  heap = allocateObject(heap, 'rootList', 2, true);
  heap = allocateObject(heap, 'nodeA', 2);
  heap = allocateObject(heap, 'nodeB', 2);
  heap = allocateObject(heap, 'cycleX', 2);
  heap = allocateObject(heap, 'cycleY', 2);
  heap = allocateObject(heap, 'orphan', 3);
  heap = addReference(heap, 'o1', 'o2');
  heap = addReference(heap, 'o2', 'o3');
  heap = addReference(heap, 'o4', 'o5');
  heap = addReference(heap, 'o5', 'o4');
  return heap;
}
