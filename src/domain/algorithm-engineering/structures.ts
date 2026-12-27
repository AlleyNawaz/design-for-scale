import { ALGORITHM_LIMITS, ALGORITHM_SIMULATION_LABEL } from './model';

export function teachingHash(key: string, capacity: number): number {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash + key.charCodeAt(i) * (i + 1)) % 1000003;
  }
  return hash % capacity;
}

export interface HashEntry {
  key: string;
  value: string;
}

export class TeachingHashTable {
  readonly label = ALGORITHM_SIMULATION_LABEL;
  private capacity: number;
  private size = 0;
  private chaining: HashEntry[][];
  private probing: Array<HashEntry | null>;
  readonly mode: 'chaining' | 'linear';

  constructor(mode: 'chaining' | 'linear' = 'chaining', capacity = 7) {
    this.mode = mode;
    this.capacity = Math.min(ALGORITHM_LIMITS.maxHashCapacity, Math.max(3, capacity));
    this.chaining = Array.from({ length: this.capacity }, () => []);
    this.probing = Array.from({ length: this.capacity }, () => null);
  }

  getCapacity(): number {
    return this.capacity;
  }

  getSize(): number {
    return this.size;
  }

  loadFactor(): number {
    return this.size / this.capacity;
  }

  buckets(): Array<HashEntry[]> {
    if (this.mode === 'chaining') return this.chaining.map((bucket) => bucket.map((entry) => ({ ...entry })));
    return this.probing.map((entry) => (entry ? [{ ...entry }] : []));
  }

  set(key: string, value: string): void {
    if (!key) throw new Error('Hash keys must be non-empty.');
    if (this.loadFactor() >= 0.75) this.resize(this.capacity * 2);
    if (this.mode === 'chaining') this.setChaining(key, value);
    else this.setProbing(key, value);
  }

  get(key: string): string | undefined {
    if (this.mode === 'chaining') {
      const bucket = this.chaining[teachingHash(key, this.capacity)];
      return bucket.find((entry) => entry.key === key)?.value;
    }
    const start = teachingHash(key, this.capacity);
    for (let step = 0; step < this.capacity; step += 1) {
      const entry = this.probing[(start + step) % this.capacity];
      if (!entry) return undefined;
      if (entry.key === key) return entry.value;
    }
    return undefined;
  }

  private setChaining(key: string, value: string): void {
    const bucket = this.chaining[teachingHash(key, this.capacity)];
    const existing = bucket.find((entry) => entry.key === key);
    if (existing) {
      existing.value = value;
      return;
    }
    bucket.push({ key, value });
    this.size += 1;
  }

  private setProbing(key: string, value: string): void {
    const start = teachingHash(key, this.capacity);
    for (let step = 0; step < this.capacity; step += 1) {
      const index = (start + step) % this.capacity;
      const entry = this.probing[index];
      if (!entry) {
        this.probing[index] = { key, value };
        this.size += 1;
        return;
      }
      if (entry.key === key) {
        entry.value = value;
        return;
      }
    }
    throw new Error('Linear probing table is full.');
  }

  private resize(nextCapacity: number): void {
    const entries = this.mode === 'chaining'
      ? this.chaining.flat()
      : this.probing.filter((entry): entry is HashEntry => entry !== null);
    this.capacity = Math.min(ALGORITHM_LIMITS.maxHashCapacity, nextCapacity);
    this.size = 0;
    this.chaining = Array.from({ length: this.capacity }, () => []);
    this.probing = Array.from({ length: this.capacity }, () => null);
    for (const entry of entries) this.set(entry.key, entry.value);
  }
}

export interface BstNode {
  key: number;
  left: BstNode | null;
  right: BstNode | null;
}

export function bstInsert(root: BstNode | null, key: number): BstNode {
  if (!root) return { key, left: null, right: null };
  if (key < root.key) root.left = bstInsert(root.left, key);
  else if (key > root.key) root.right = bstInsert(root.right, key);
  return root;
}

export function bstSearch(root: BstNode | null, key: number): boolean {
  let node = root;
  while (node) {
    if (key === node.key) return true;
    node = key < node.key ? node.left : node.right;
  }
  return false;
}

export function bstInorder(root: BstNode | null, out: number[] = []): number[] {
  if (!root) return out;
  bstInorder(root.left, out);
  out.push(root.key);
  bstInorder(root.right, out);
  return out;
}

function bstMin(node: BstNode): BstNode {
  let current = node;
  while (current.left) current = current.left;
  return current;
}

export function bstDelete(root: BstNode | null, key: number): BstNode | null {
  if (!root) return null;
  if (key < root.key) {
    root.left = bstDelete(root.left, key);
    return root;
  }
  if (key > root.key) {
    root.right = bstDelete(root.right, key);
    return root;
  }
  if (!root.left) return root.right;
  if (!root.right) return root.left;
  const successor = bstMin(root.right);
  root.key = successor.key;
  root.right = bstDelete(root.right, successor.key);
  return root;
}

export interface AvlNode {
  key: number;
  height: number;
  left: AvlNode | null;
  right: AvlNode | null;
}

function avlHeight(node: AvlNode | null): number {
  return node ? node.height : 0;
}

function avlUpdate(node: AvlNode): void {
  node.height = 1 + Math.max(avlHeight(node.left), avlHeight(node.right));
}

function avlBalance(node: AvlNode): number {
  return avlHeight(node.left) - avlHeight(node.right);
}

function rotateRight(y: AvlNode): AvlNode {
  const x = y.left;
  if (!x) return y;
  const t2 = x.right;
  x.right = y;
  y.left = t2;
  avlUpdate(y);
  avlUpdate(x);
  return x;
}

function rotateLeft(x: AvlNode): AvlNode {
  const y = x.right;
  if (!y) return x;
  const t2 = y.left;
  y.left = x;
  x.right = t2;
  avlUpdate(x);
  avlUpdate(y);
  return y;
}

export function avlInsert(root: AvlNode | null, key: number): AvlNode {
  if (!root) return { key, height: 1, left: null, right: null };
  if (key < root.key) root.left = avlInsert(root.left, key);
  else if (key > root.key) root.right = avlInsert(root.right, key);
  else return root;
  avlUpdate(root);
  const balance = avlBalance(root);
  if (balance > 1 && root.left && key < root.left.key) return rotateRight(root);
  if (balance < -1 && root.right && key > root.right.key) return rotateLeft(root);
  if (balance > 1 && root.left && key > root.left.key) {
    root.left = rotateLeft(root.left);
    return rotateRight(root);
  }
  if (balance < -1 && root.right && key < root.right.key) {
    root.right = rotateRight(root.right);
    return rotateLeft(root);
  }
  return root;
}

export function avlInorder(root: AvlNode | null, out: number[] = []): number[] {
  if (!root) return out;
  avlInorder(root.left, out);
  out.push(root.key);
  avlInorder(root.right, out);
  return out;
}

export function avlIsBalanced(root: AvlNode | null): boolean {
  if (!root) return true;
  if (Math.abs(avlBalance(root)) > 1) return false;
  return avlIsBalanced(root.left) && avlIsBalanced(root.right);
}

type RbColor = 'red' | 'black';

export interface RbNode {
  key: number;
  color: RbColor;
  left: RbNode | null;
  right: RbNode | null;
  parent: RbNode | null;
}

function rbRotateLeft(root: RbNode, x: RbNode): RbNode {
  const y = x.right;
  if (!y) return root;
  x.right = y.left;
  if (y.left) y.left.parent = x;
  y.parent = x.parent;
  if (!x.parent) root = y;
  else if (x === x.parent.left) x.parent.left = y;
  else x.parent.right = y;
  y.left = x;
  x.parent = y;
  return root;
}

function rbRotateRight(root: RbNode, y: RbNode): RbNode {
  const x = y.left;
  if (!x) return root;
  y.left = x.right;
  if (x.right) x.right.parent = y;
  x.parent = y.parent;
  if (!y.parent) root = x;
  else if (y === y.parent.left) y.parent.left = x;
  else y.parent.right = x;
  x.right = y;
  y.parent = x;
  return root;
}

export function rbInsert(root: RbNode | null, key: number): RbNode {
  const node: RbNode = { key, color: 'red', left: null, right: null, parent: null };
  if (!root) {
    node.color = 'black';
    return node;
  }
  let current: RbNode | null = root;
  let parent: RbNode | null = null;
  while (current) {
    parent = current;
    if (key === current.key) return root;
    current = key < current.key ? current.left : current.right;
  }
  node.parent = parent;
  if (parent && key < parent.key) parent.left = node;
  else if (parent) parent.right = node;
  let tree = root;
  let z: RbNode | null = node;
  while (z.parent && z.parent.color === 'red') {
    const parentNode: RbNode = z.parent;
    const grand: RbNode | null = parentNode.parent;
    if (!grand) break;
    if (parentNode === grand.left) {
      const uncle: RbNode | null = grand.right;
      if (uncle && uncle.color === 'red') {
        parentNode.color = 'black';
        uncle.color = 'black';
        grand.color = 'red';
        z = grand;
      } else {
        if (z === parentNode.right) {
          z = parentNode;
          tree = rbRotateLeft(tree, z);
        }
        if (z.parent) z.parent.color = 'black';
        if (z.parent?.parent) {
          z.parent.parent.color = 'red';
          tree = rbRotateRight(tree, z.parent.parent);
        }
      }
    } else {
      const uncle: RbNode | null = grand.left;
      if (uncle && uncle.color === 'red') {
        parentNode.color = 'black';
        uncle.color = 'black';
        grand.color = 'red';
        z = grand;
      } else {
        if (z === parentNode.left) {
          z = parentNode;
          tree = rbRotateRight(tree, z);
        }
        if (z.parent) z.parent.color = 'black';
        if (z.parent?.parent) {
          z.parent.parent.color = 'red';
          tree = rbRotateLeft(tree, z.parent.parent);
        }
      }
    }
  }
  tree.color = 'black';
  return tree;
}

export function rbInorder(root: RbNode | null, out: number[] = []): number[] {
  if (!root) return out;
  rbInorder(root.left, out);
  out.push(root.key);
  rbInorder(root.right, out);
  return out;
}

export function rbValid(root: RbNode | null): boolean {
  if (!root) return true;
  if (root.color !== 'black') return false;
  const walk = (node: RbNode | null): number => {
    if (!node) return 1;
    if (node.color === 'red') {
      if (node.left?.color === 'red' || node.right?.color === 'red') return -1;
    }
    const left = walk(node.left);
    const right = walk(node.right);
    if (left < 0 || right < 0 || left !== right) return -1;
    return left + (node.color === 'black' ? 1 : 0);
  };
  return walk(root) > 0;
}

export class MinHeap {
  readonly label = ALGORITHM_SIMULATION_LABEL;
  private data: number[] = [];

  values(): number[] {
    return [...this.data];
  }

  peek(): number | undefined {
    return this.data[0];
  }

  push(value: number): void {
    if (this.data.length >= ALGORITHM_LIMITS.maxTreeKeys) {
      throw new Error(`Heap accepts at most ${ALGORITHM_LIMITS.maxTreeKeys} values.`);
    }
    this.data.push(value);
    this.siftUp(this.data.length - 1);
  }

  pop(): number | undefined {
    if (this.data.length === 0) return undefined;
    const top = this.data[0];
    const last = this.data.pop();
    if (this.data.length > 0 && last !== undefined) {
      this.data[0] = last;
      this.siftDown(0);
    }
    return top;
  }

  isHeap(): boolean {
    for (let i = 0; i < this.data.length; i += 1) {
      const left = i * 2 + 1;
      const right = i * 2 + 2;
      if (left < this.data.length && this.data[i] > this.data[left]) return false;
      if (right < this.data.length && this.data[i] > this.data[right]) return false;
    }
    return true;
  }

  private siftUp(index: number): void {
    let i = index;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.data[parent] <= this.data[i]) break;
      const tmp = this.data[parent];
      this.data[parent] = this.data[i];
      this.data[i] = tmp;
      i = parent;
    }
  }

  private siftDown(index: number): void {
    let i = index;
    while (true) {
      const left = i * 2 + 1;
      const right = i * 2 + 2;
      let smallest = i;
      if (left < this.data.length && this.data[left] < this.data[smallest]) smallest = left;
      if (right < this.data.length && this.data[right] < this.data[smallest]) smallest = right;
      if (smallest === i) break;
      const tmp = this.data[i];
      this.data[i] = this.data[smallest];
      this.data[smallest] = tmp;
      i = smallest;
    }
  }
}

export class TeachingTrie {
  private children = new Map<string, TeachingTrie>();
  private end = false;

  private childNode(): TeachingTrie {
    return this;
  }

  insert(word: string): void {
    if (word.length > ALGORITHM_LIMITS.maxStringLength) {
      throw new Error(`Trie words accept at most ${ALGORITHM_LIMITS.maxStringLength} characters.`);
    }
    let node = this.childNode();
    for (const char of word) {
      let next = node.children.get(char);
      if (!next) {
        next = new TeachingTrie();
        node.children.set(char, next);
      }
      node = next;
    }
    node.end = true;
  }

  search(word: string): boolean {
    let node = this.childNode();
    for (const char of word) {
      const next = node.children.get(char);
      if (!next) return false;
      node = next;
    }
    return node.end;
  }

  startsWith(prefix: string): boolean {
    let node = this.childNode();
    for (const char of prefix) {
      const next = node.children.get(char);
      if (!next) return false;
      node = next;
    }
    return true;
  }

  autocomplete(prefix: string, limit = 8): string[] {
    let node = this.childNode();
    for (const char of prefix) {
      const next = node.children.get(char);
      if (!next) return [];
      node = next;
    }
    const out: string[] = [];
    const walk = (current: TeachingTrie, path: string) => {
      if (out.length >= limit) return;
      if (current.end) out.push(path);
      for (const [char, child] of [...current.children.entries()].sort(([a], [b]) => a.localeCompare(b))) {
        walk(child, path + char);
      }
    };
    walk(node, prefix);
    return out;
  }
}

export class SegmentTree {
  private readonly n: number;
  private readonly tree: number[];

  constructor(values: number[]) {
    if (values.length === 0 || values.length > ALGORITHM_LIMITS.maxArrayLength) {
      throw new Error(`Segment tree length must be 1 to ${ALGORITHM_LIMITS.maxArrayLength}.`);
    }
    this.n = values.length;
    this.tree = Array.from({ length: this.n * 4 }, () => 0);
    this.build(values, 1, 0, this.n - 1);
  }

  update(index: number, value: number): void {
    if (index < 0 || index >= this.n) throw new Error('Segment tree index is out of range.');
    this.updateAt(1, 0, this.n - 1, index, value);
  }

  query(left: number, right: number): number {
    if (left < 0 || right >= this.n || left > right) throw new Error('Segment tree query range is invalid.');
    return this.queryAt(1, 0, this.n - 1, left, right);
  }

  private build(values: number[], node: number, left: number, right: number): void {
    if (left === right) {
      this.tree[node] = values[left];
      return;
    }
    const mid = Math.floor((left + right) / 2);
    this.build(values, node * 2, left, mid);
    this.build(values, node * 2 + 1, mid + 1, right);
    this.tree[node] = this.tree[node * 2] + this.tree[node * 2 + 1];
  }

  private updateAt(node: number, left: number, right: number, index: number, value: number): void {
    if (left === right) {
      this.tree[node] = value;
      return;
    }
    const mid = Math.floor((left + right) / 2);
    if (index <= mid) this.updateAt(node * 2, left, mid, index, value);
    else this.updateAt(node * 2 + 1, mid + 1, right, index, value);
    this.tree[node] = this.tree[node * 2] + this.tree[node * 2 + 1];
  }

  private queryAt(node: number, left: number, right: number, ql: number, qr: number): number {
    if (ql <= left && right <= qr) return this.tree[node];
    if (right < ql || left > qr) return 0;
    const mid = Math.floor((left + right) / 2);
    return this.queryAt(node * 2, left, mid, ql, qr) + this.queryAt(node * 2 + 1, mid + 1, right, ql, qr);
  }
}

export class UnionFind {
  private parent: number[];
  private rank: number[];

  constructor(size: number) {
    if (size < 1 || size > ALGORITHM_LIMITS.maxGraphNodes) {
      throw new Error(`Union-find size must be 1 to ${ALGORITHM_LIMITS.maxGraphNodes}.`);
    }
    this.parent = Array.from({ length: size }, (_, i) => i);
    this.rank = Array.from({ length: size }, () => 0);
  }

  find(x: number): number {
    if (x < 0 || x >= this.parent.length) throw new Error('Union-find index is out of range.');
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);
    return this.parent[x];
  }

  union(a: number, b: number): boolean {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA === rootB) return false;
    if (this.rank[rootA] < this.rank[rootB]) this.parent[rootA] = rootB;
    else if (this.rank[rootA] > this.rank[rootB]) this.parent[rootB] = rootA;
    else {
      this.parent[rootB] = rootA;
      this.rank[rootA] += 1;
    }
    return true;
  }

  connected(a: number, b: number): boolean {
    return this.find(a) === this.find(b);
  }
}

export interface BTreeNode {
  keys: number[];
  children: BTreeNode[];
  leaf: boolean;
}

const BTREE_ORDER = 3;

export function createBTree(): BTreeNode {
  return { keys: [], children: [], leaf: true };
}

function btreeSplit(parent: BTreeNode, index: number): void {
  const full = parent.children[index];
  const mid = Math.floor(full.keys.length / 2);
  const promoted = full.keys[mid];
  const right: BTreeNode = {
    keys: full.keys.slice(mid + 1),
    children: full.leaf ? [] : full.children.slice(mid + 1),
    leaf: full.leaf,
  };
  full.keys = full.keys.slice(0, mid);
  if (!full.leaf) full.children = full.children.slice(0, mid + 1);
  parent.keys.splice(index, 0, promoted);
  parent.children.splice(index + 1, 0, right);
}

function btreeInsertNonFull(node: BTreeNode, key: number): void {
  if (node.leaf) {
    const pos = node.keys.findIndex((value) => value > key);
    if (pos === -1) node.keys.push(key);
    else node.keys.splice(pos, 0, key);
    return;
  }
  let index = node.keys.length - 1;
  while (index >= 0 && key < node.keys[index]) index -= 1;
  index += 1;
  if (node.children[index].keys.length === BTREE_ORDER * 2 - 1) {
    btreeSplit(node, index);
    if (key > node.keys[index]) index += 1;
  }
  btreeInsertNonFull(node.children[index], key);
}

export function btreeInsert(root: BTreeNode, key: number): BTreeNode {
  if (root.keys.length === BTREE_ORDER * 2 - 1) {
    const next: BTreeNode = { keys: [], children: [root], leaf: false };
    btreeSplit(next, 0);
    btreeInsertNonFull(next, key);
    return next;
  }
  btreeInsertNonFull(root, key);
  return root;
}

export function btreeSearch(node: BTreeNode | null, key: number): boolean {
  let current = node;
  while (current) {
    let i = 0;
    while (i < current.keys.length && key > current.keys[i]) i += 1;
    if (i < current.keys.length && current.keys[i] === key) return true;
    if (current.leaf) return false;
    current = current.children[i];
  }
  return false;
}

export function btreeKeys(node: BTreeNode, out: number[] = []): number[] {
  for (let i = 0; i < node.keys.length; i += 1) {
    if (!node.leaf) btreeKeys(node.children[i], out);
    out.push(node.keys[i]);
  }
  if (!node.leaf) btreeKeys(node.children[node.keys.length], out);
  return out;
}
