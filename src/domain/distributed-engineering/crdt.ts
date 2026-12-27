/** State-based CRDT teaching models. Merge is commutative, associative, and idempotent. */

export type GCounter = Record<string, number>;

export function gIncrement(counter: GCounter, replica: string): GCounter {
  return { ...counter, [replica]: (counter[replica] ?? 0) + 1 };
}

export function gValue(counter: GCounter): number {
  return Object.values(counter).reduce((sum, value) => sum + value, 0);
}

export function gMerge(left: GCounter, right: GCounter): GCounter {
  const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
  const merged: GCounter = {};
  for (const key of keys) merged[key] = Math.max(left[key] ?? 0, right[key] ?? 0);
  return merged;
}

export interface PnCounter {
  plus: GCounter;
  minus: GCounter;
}

export function pnIncrement(counter: PnCounter, replica: string): PnCounter {
  return { plus: gIncrement(counter.plus, replica), minus: { ...counter.minus } };
}

export function pnDecrement(counter: PnCounter, replica: string): PnCounter {
  return { plus: { ...counter.plus }, minus: gIncrement(counter.minus, replica) };
}

export function pnValue(counter: PnCounter): number {
  return gValue(counter.plus) - gValue(counter.minus);
}

export function pnMerge(left: PnCounter, right: PnCounter): PnCounter {
  return { plus: gMerge(left.plus, right.plus), minus: gMerge(left.minus, right.minus) };
}

export interface OrSet {
  adds: Record<string, string[]>;
  removes: Record<string, string[]>;
}

export function emptyOrSet(): OrSet {
  return { adds: {}, removes: {} };
}

export function orAdd(set: OrSet, value: string, tag: string): OrSet {
  const tags = new Set(set.adds[value] ?? []);
  tags.add(tag);
  return { adds: { ...set.adds, [value]: [...tags] }, removes: { ...set.removes } };
}

export function orRemove(set: OrSet, value: string): OrSet {
  const observed = set.adds[value] ?? [];
  const removed = new Set([...(set.removes[value] ?? []), ...observed]);
  return { adds: { ...set.adds }, removes: { ...set.removes, [value]: [...removed] } };
}

export function orHas(set: OrSet, value: string): boolean {
  const removed = new Set(set.removes[value] ?? []);
  return (set.adds[value] ?? []).some((tag) => !removed.has(tag));
}

function unionTags(left: string[] = [], right: string[] = []): string[] {
  return [...new Set([...left, ...right])].sort();
}

export function orMerge(left: OrSet, right: OrSet): OrSet {
  const values = new Set([...Object.keys(left.adds), ...Object.keys(right.adds), ...Object.keys(left.removes), ...Object.keys(right.removes)]);
  const adds: Record<string, string[]> = {};
  const removes: Record<string, string[]> = {};
  for (const value of values) {
    adds[value] = unionTags(left.adds[value], right.adds[value]);
    removes[value] = unionTags(left.removes[value], right.removes[value]);
  }
  return { adds, removes };
}

export function sameGCounter(left: GCounter, right: GCounter): boolean {
  return JSON.stringify(gMerge(left, {})) === JSON.stringify(gMerge(right, {})) && gValue(left) === gValue(right) && Object.keys(gMerge(left, right)).every((key) => (left[key] ?? 0) === (right[key] ?? 0));
}
