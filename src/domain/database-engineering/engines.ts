/**
 * Deterministic educational database engines for Step 46.
 * These models teach storage, indexes, plans, transactions, pooling,
 * replication, and sharding. They are not PostgreSQL, MySQL, Redis,
 * or any production database.
 */

export const DATABASE_SIMULATION_LABEL =
  'Educational database simulation. Values are teaching estimates or fixture counts. This is not a real database server.';

export const MVCC_MODEL_LABEL =
  'Documented teaching model dfs-mvcc-v1. Read uncommitted can see dirty writes. Read committed takes a new committed snapshot per read. Repeatable read freezes the snapshot at begin and aborts a write if the row changed after that snapshot. Serializable uses the same snapshot and also aborts write skew on the two-doctor fixture. This is PostgreSQL-like in places and is not universal. MySQL InnoDB, for example, updates clustered rows in place and rebuilds older versions from undo logs.';

export const PLAN_MODEL_LABEL =
  'Simulated query plan. Estimated rows and costs come from a deterministic teaching model over the shared fixture. Fixture actual rows are counts from that fixture, not production measurements.';

const BPLUS_ORDER = 4;
const BPLUS_MAX_KEYS = BPLUS_ORDER - 1;
const BPLUS_MIN_KEYS = Math.ceil(BPLUS_ORDER / 2) - 1;

export interface BPlusNode {
  leaf: boolean;
  keys: number[];
  values: Array<string | null>;
  children: BPlusNode[];
  next: BPlusNode | null;
}

export interface BPlusTree {
  root: BPlusNode;
  order: number;
}

function leafNode(): BPlusNode {
  return { leaf: true, keys: [], values: [], children: [], next: null };
}

function internalNode(): BPlusNode {
  return { leaf: false, keys: [], values: [], children: [], next: null };
}

export function createBPlusTree(): BPlusTree {
  return { root: leafNode(), order: BPLUS_ORDER };
}

function cloneNode(node: BPlusNode): BPlusNode {
  return {
    leaf: node.leaf,
    keys: [...node.keys],
    values: [...node.values],
    children: node.children.map(cloneNode),
    next: null,
  };
}

function relinkLeaves(node: BPlusNode): void {
  const leaves: BPlusNode[] = [];
  const walk = (current: BPlusNode) => {
    if (current.leaf) {
      leaves.push(current);
      return;
    }
    current.children.forEach(walk);
  };
  walk(node);
  leaves.forEach((leaf, index) => {
    leaf.next = leaves[index + 1] ?? null;
  });
}

function cloneTree(tree: BPlusTree): BPlusTree {
  const root = cloneNode(tree.root);
  relinkLeaves(root);
  return { root, order: tree.order };
}

function childIndex(node: BPlusNode, key: number): number {
  let index = 0;
  while (index < node.keys.length && key >= node.keys[index]) index += 1;
  return index;
}

function insertIntoLeaf(leaf: BPlusNode, key: number, value: string): void {
  const existing = leaf.keys.indexOf(key);
  if (existing >= 0) {
    leaf.values[existing] = value;
    return;
  }
  let index = 0;
  while (index < leaf.keys.length && leaf.keys[index] < key) index += 1;
  leaf.keys.splice(index, 0, key);
  leaf.values.splice(index, 0, value);
}

function splitLeaf(leaf: BPlusNode): { promote: number; right: BPlusNode } {
  const mid = Math.ceil(leaf.keys.length / 2);
  const right = leafNode();
  right.keys = leaf.keys.splice(mid);
  right.values = leaf.values.splice(mid);
  right.next = leaf.next;
  leaf.next = right;
  return { promote: right.keys[0], right };
}

function splitInternal(node: BPlusNode): { promote: number; right: BPlusNode } {
  const mid = Math.floor(node.keys.length / 2);
  const promote = node.keys[mid];
  const right = internalNode();
  right.keys = node.keys.splice(mid + 1);
  right.children = node.children.splice(mid + 1);
  node.keys.splice(mid, 1);
  return { promote, right };
}

function insertRecursive(
  node: BPlusNode,
  key: number,
  value: string,
): { promote: number; right: BPlusNode } | null {
  if (node.leaf) {
    insertIntoLeaf(node, key, value);
    if (node.keys.length <= BPLUS_MAX_KEYS) return null;
    return splitLeaf(node);
  }
  const index = childIndex(node, key);
  const split = insertRecursive(node.children[index], key, value);
  if (!split) return null;
  node.keys.splice(index, 0, split.promote);
  node.children.splice(index + 1, 0, split.right);
  if (node.keys.length <= BPLUS_MAX_KEYS) return null;
  return splitInternal(node);
}

export function btreeInsert(tree: BPlusTree, key: number, value: string): BPlusTree {
  if (!Number.isInteger(key)) return tree;
  const next = cloneTree(tree);
  const split = insertRecursive(next.root, key, value);
  if (split) {
    const root = internalNode();
    root.keys = [split.promote];
    root.children = [next.root, split.right];
    next.root = root;
  }
  relinkLeaves(next.root);
  return next;
}

export function btreeSearch(
  tree: BPlusTree,
  key: number,
): { found: boolean; value: string | null; path: number[][] } {
  const path: number[][] = [];
  let node = tree.root;
  while (!node.leaf) {
    path.push([...node.keys]);
    node = node.children[childIndex(node, key)];
  }
  path.push([...node.keys]);
  const index = node.keys.indexOf(key);
  return { found: index >= 0, value: index >= 0 ? node.values[index] : null, path };
}

function firstLeaf(node: BPlusNode): BPlusNode {
  let current = node;
  while (!current.leaf) current = current.children[0];
  return current;
}

function updateSeparators(node: BPlusNode): void {
  if (node.leaf) return;
  node.children.forEach(updateSeparators);
  node.keys = node.children.slice(1).map((child) => firstLeaf(child).keys[0] ?? child.keys[0] ?? 0);
}

function borrowOrMerge(parent: BPlusNode, index: number): void {
  const child = parent.children[index];
  const left = index > 0 ? parent.children[index - 1] : null;
  const right = index < parent.children.length - 1 ? parent.children[index + 1] : null;

  if (child.leaf) {
    if (left && left.keys.length > BPLUS_MIN_KEYS) {
      child.keys.unshift(left.keys.pop() as number);
      child.values.unshift(left.values.pop() as string | null);
      return;
    }
    if (right && right.keys.length > BPLUS_MIN_KEYS) {
      child.keys.push(right.keys.shift() as number);
      child.values.push(right.values.shift() as string | null);
      return;
    }
    if (left) {
      left.keys.push(...child.keys);
      left.values.push(...child.values);
      left.next = child.next;
      parent.children.splice(index, 1);
      parent.keys.splice(index - 1, 1);
      return;
    }
    if (right) {
      child.keys.push(...right.keys);
      child.values.push(...right.values);
      child.next = right.next;
      parent.children.splice(index + 1, 1);
      parent.keys.splice(index, 1);
    }
    return;
  }

  if (left && left.keys.length > BPLUS_MIN_KEYS) {
    child.keys.unshift(parent.keys[index - 1]);
    child.children.unshift(left.children.pop() as BPlusNode);
    parent.keys[index - 1] = left.keys.pop() as number;
    return;
  }
  if (right && right.keys.length > BPLUS_MIN_KEYS) {
    child.keys.push(parent.keys[index]);
    child.children.push(right.children.shift() as BPlusNode);
    parent.keys[index] = right.keys.shift() as number;
    return;
  }
  if (left) {
    left.keys.push(parent.keys[index - 1], ...child.keys);
    left.children.push(...child.children);
    parent.children.splice(index, 1);
    parent.keys.splice(index - 1, 1);
    return;
  }
  if (right) {
    child.keys.push(parent.keys[index], ...right.keys);
    child.children.push(...right.children);
    parent.children.splice(index + 1, 1);
    parent.keys.splice(index, 1);
  }
}

function deleteRecursive(node: BPlusNode, key: number): boolean {
  if (node.leaf) {
    const index = node.keys.indexOf(key);
    if (index < 0) return false;
    node.keys.splice(index, 1);
    node.values.splice(index, 1);
    return true;
  }
  const index = childIndex(node, key);
  const removed = deleteRecursive(node.children[index], key);
  if (!removed) return false;
  const child = node.children[index];
  const min = node.children.length === 1 ? 0 : BPLUS_MIN_KEYS;
  if ((child.leaf ? child.keys.length : child.keys.length) < min && node.children.length > 1) {
    borrowOrMerge(node, index);
  }
  return true;
}

export function btreeDelete(tree: BPlusTree, key: number): BPlusTree {
  const next = cloneTree(tree);
  deleteRecursive(next.root, key);
  if (!next.root.leaf && next.root.children.length === 1) {
    next.root = next.root.children[0];
  }
  updateSeparators(next.root);
  relinkLeaves(next.root);
  return next;
}

export function btreeHeight(tree: BPlusTree): number {
  let height = 1;
  let node = tree.root;
  while (!node.leaf) {
    height += 1;
    node = node.children[0];
  }
  return height;
}

export function btreeLeafKeys(tree: BPlusTree): number[] {
  const keys: number[] = [];
  let leaf: BPlusNode | null = firstLeaf(tree.root);
  while (leaf) {
    keys.push(...leaf.keys);
    leaf = leaf.next;
  }
  return keys;
}

export function btreeInvariants(tree: BPlusTree): string[] {
  const issues: string[] = [];
  const walk = (node: BPlusNode, isRoot: boolean) => {
    for (let i = 1; i < node.keys.length; i += 1) {
      if (node.keys[i] <= node.keys[i - 1]) issues.push('keys are not strictly increasing');
    }
    if (!isRoot && node.keys.length < BPLUS_MIN_KEYS && !(node.leaf && tree.root.leaf)) {
      issues.push('node underflow');
    }
    if (node.keys.length > BPLUS_MAX_KEYS) issues.push('node overflow');
    if (node.leaf) {
      if (node.values.length !== node.keys.length) issues.push('leaf value count mismatch');
      return;
    }
    if (node.children.length !== node.keys.length + 1) issues.push('internal child count mismatch');
    node.children.forEach((child) => walk(child, false));
  };
  walk(tree.root, true);
  const leaves = btreeLeafKeys(tree);
  for (let i = 1; i < leaves.length; i += 1) {
    if (leaves[i] <= leaves[i - 1]) issues.push('leaf chain is not sorted');
  }
  return issues;
}

export interface SlottedPage {
  pageSize: number;
  headerBytes: number;
  slots: Array<{ id: string; offset: number; length: number; deleted: boolean }>;
  freeBytes: number;
  records: Array<{ id: string; payload: string }>;
}

export function buildSlottedPage(
  records: Array<{ id: string; payload: string; deleted?: boolean }>,
  pageSize = 256,
): SlottedPage {
  const headerBytes = 16;
  const slotBytes = 8;
  let used = headerBytes + records.length * slotBytes;
  const slots = records.map((record) => {
    const length = record.payload.length;
    used += length;
    return {
      id: record.id,
      offset: 0,
      length,
      deleted: Boolean(record.deleted),
    };
  });
  let cursor = pageSize;
  slots.forEach((slot) => {
    cursor -= slot.length;
    slot.offset = cursor;
  });
  return {
    pageSize,
    headerBytes,
    slots,
    freeBytes: Math.max(0, pageSize - used),
    records: records.map((record) => ({ id: record.id, payload: record.payload })),
  };
}

export interface WalRecord {
  lsn: number;
  tx: number;
  row: string;
  value: number;
  committed: boolean;
}

export interface WalState {
  data: Record<string, number>;
  wal: WalRecord[];
  checkpointLsn: number;
  nextLsn: number;
}

export function createWalState(initial: Record<string, number>): WalState {
  return { data: { ...initial }, wal: [], checkpointLsn: 0, nextLsn: 1 };
}

export function walWrite(state: WalState, tx: number, row: string, value: number): WalState {
  const record: WalRecord = { lsn: state.nextLsn, tx, row, value, committed: false };
  return { ...state, wal: [...state.wal, record], nextLsn: state.nextLsn + 1 };
}

export function walCommit(state: WalState, tx: number): WalState {
  return {
    ...state,
    wal: state.wal.map((record) => (record.tx === tx ? { ...record, committed: true } : record)),
    data: state.wal
      .filter((record) => record.tx === tx || record.committed)
      .reduce((data, record) => (record.tx === tx || record.committed ? { ...data, [record.row]: record.value } : data), { ...state.data }),
  };
}

export function walCheckpoint(state: WalState): WalState {
  const last = state.wal[state.wal.length - 1];
  return { ...state, checkpointLsn: last ? last.lsn : state.checkpointLsn };
}

export function walCrashRecover(state: WalState): WalState {
  const recovered = { ...state.data };
  for (const record of state.wal) {
    if (record.committed && record.lsn > state.checkpointLsn) recovered[record.row] = record.value;
  }
  return {
    data: recovered,
    wal: state.wal.filter((record) => record.committed),
    checkpointLsn: state.checkpointLsn,
    nextLsn: state.nextLsn,
  };
}

export interface FixtureOrder {
  order_id: number;
  customer_id: number;
  status: string;
}

export const PLAN_FIXTURE_ORDERS: FixtureOrder[] = [
  { order_id: 100, customer_id: 1, status: 'paid' },
  { order_id: 101, customer_id: 2, status: 'paid' },
  { order_id: 102, customer_id: 1, status: 'cancelled' },
  { order_id: 103, customer_id: 3, status: 'paid' },
  { order_id: 104, customer_id: 1, status: 'paid' },
  { order_id: 105, customer_id: 4, status: 'paid' },
];

export interface PlanNode {
  op: string;
  estimatedRows: number;
  estimatedCost: number;
  fixtureActualRows: number;
  note: string;
  children: PlanNode[];
}

export function planOrderLookup(input: {
  customerId: number;
  hasIndex: boolean;
  covering: boolean;
}): { plan: PlanNode; label: string } {
  const rows = PLAN_FIXTURE_ORDERS.length;
  const distinct = new Set(PLAN_FIXTURE_ORDERS.map((row) => row.customer_id)).size;
  const actual = PLAN_FIXTURE_ORDERS.filter((row) => row.customer_id === input.customerId).length;
  const estimated = Number((rows / distinct).toFixed(2));
  const seqCost = rows;
  const indexCost = 2 + actual * 3;
  const useIndex = input.hasIndex && estimated < rows * 0.5;
  const scan: PlanNode = useIndex
    ? {
        op: input.covering ? 'Index Only Scan' : 'Index Scan',
        estimatedRows: estimated,
        estimatedCost: indexCost,
        fixtureActualRows: actual,
        note: input.covering
          ? 'Covering index can avoid a heap fetch when the needed columns are in the index.'
          : 'Index scan still fetches heap rows for columns that are not in the index.',
        children: [],
      }
    : {
        op: 'Seq Scan',
        estimatedRows: estimated,
        estimatedCost: seqCost,
        fixtureActualRows: actual,
        note: input.hasIndex
          ? 'The teaching planner kept a sequential scan because the estimate is not selective enough.'
          : 'No usable index is present, so the teaching planner scans every fixture row.',
        children: [],
      };
  return {
    label: PLAN_MODEL_LABEL,
    plan: {
      op: 'Filter customer_id',
      estimatedRows: estimated,
      estimatedCost: scan.estimatedCost + 1,
      fixtureActualRows: actual,
      note: 'Estimated rows use uniform distinct-value stats. Fixture actual rows come from the shared order fixture.',
      children: [scan],
    },
  };
}

export type IsolationLevel = 'read-uncommitted' | 'read-committed' | 'repeatable-read' | 'serializable';

interface RowVersion {
  value: number;
  xmin: number;
  xmax: number | null;
}

interface TxState {
  id: number;
  isolation: IsolationLevel;
  status: 'active' | 'committed' | 'aborted';
  snapshot: number[];
  writes: string[];
}

export interface MvccDb {
  nextTx: number;
  committed: number[];
  rows: Record<string, RowVersion[]>;
  txs: Record<number, TxState>;
  locks: Record<string, number>;
}

export function createMvccDb(initial: Record<string, number>): MvccDb {
  const rows: Record<string, RowVersion[]> = {};
  for (const [row, value] of Object.entries(initial)) {
    rows[row] = [{ value, xmin: 1, xmax: null }];
  }
  return { nextTx: 2, committed: [1], rows, txs: {}, locks: {} };
}

function cloneMvcc(db: MvccDb): MvccDb {
  return JSON.parse(JSON.stringify(db)) as MvccDb;
}

export function beginTx(db: MvccDb, isolation: IsolationLevel): { db: MvccDb; txId: number } {
  const next = cloneMvcc(db);
  const txId = next.nextTx;
  next.nextTx += 1;
  next.txs[txId] = {
    id: txId,
    isolation,
    status: 'active',
    snapshot: [...next.committed],
    writes: [],
  };
  return { db: next, txId };
}

function visibleVersion(db: MvccDb, tx: TxState, row: string): RowVersion | null {
  const versions = db.rows[row] ?? [];
  const committed = new Set(db.committed);
  for (let i = versions.length - 1; i >= 0; i -= 1) {
    const version = versions[i];
    const own = version.xmin === tx.id;
    const creatorCommitted = committed.has(version.xmin);
    if (tx.isolation === 'read-uncommitted') {
      if (version.xmax === tx.id) continue;
      if (own || creatorCommitted || db.txs[version.xmin]?.status === 'active') {
        if (version.xmax && committed.has(version.xmax) && version.xmax !== tx.id) continue;
        return version;
      }
      continue;
    }
    if (tx.isolation === 'read-committed') {
      if (!(own || creatorCommitted)) continue;
      if (version.xmax && (version.xmax === tx.id || committed.has(version.xmax))) continue;
      return version;
    }
    const snapshot = new Set(tx.snapshot);
    if (!(own || snapshot.has(version.xmin))) continue;
    if (version.xmax && (version.xmax === tx.id || snapshot.has(version.xmax))) continue;
    return version;
  }
  return null;
}

export function readTx(db: MvccDb, txId: number, row: string): { value: number | null; note: string } {
  const tx = db.txs[txId];
  if (!tx || tx.status !== 'active') return { value: null, note: 'Transaction is not active.' };
  const version = visibleVersion(db, tx, row);
  if (!version) return { value: null, note: 'No visible version for this snapshot.' };
  const dirty = version.xmin !== txId && !db.committed.includes(version.xmin);
  return {
    value: version.value,
    note: dirty
      ? 'Dirty read: this teaching model exposed an uncommitted version.'
      : `Visible version xmin=${version.xmin} value=${version.value}.`,
  };
}

export function writeTx(
  db: MvccDb,
  txId: number,
  row: string,
  value: number,
): { db: MvccDb; ok: boolean; note: string } {
  const next = cloneMvcc(db);
  const tx = next.txs[txId];
  if (!tx || tx.status !== 'active') return { db, ok: false, note: 'Transaction is not active.' };
  const holder = next.locks[row];
  if (holder && holder !== txId && next.txs[holder]?.status === 'active') {
    return { db, ok: false, note: `Blocked: row ${row} is locked by transaction ${holder}.` };
  }
  if (tx.isolation === 'repeatable-read' || tx.isolation === 'serializable') {
    const latest = [...(next.rows[row] ?? [])].reverse().find((version) => next.committed.includes(version.xmin));
    if (latest && !tx.snapshot.includes(latest.xmin) && latest.xmin !== txId) {
      tx.status = 'aborted';
      return { db: next, ok: false, note: 'Write conflict: the row changed after this snapshot. Retry the transaction.' };
    }
  }
  const versions = next.rows[row] ?? [];
  const current = versions[versions.length - 1];
  if (current && current.xmax === null) current.xmax = txId;
  versions.push({ value, xmin: txId, xmax: null });
  next.rows[row] = versions;
  next.locks[row] = txId;
  tx.writes.push(row);
  return { db: next, ok: true, note: `Wrote ${row}=${value} as an uncommitted version.` };
}

function latestCommittedValue(db: MvccDb, row: string): number | null {
  const versions = db.rows[row] ?? [];
  for (let i = versions.length - 1; i >= 0; i -= 1) {
    const version = versions[i];
    if (!db.committed.includes(version.xmin)) continue;
    if (version.xmax && db.committed.includes(version.xmax)) continue;
    return version.value;
  }
  return null;
}

function writeSkew(db: MvccDb, tx: TxState): boolean {
  if (tx.isolation !== 'serializable') return false;
  if (!tx.writes.some((row) => row.startsWith('doctor-'))) return false;
  const onCall = ['doctor-a', 'doctor-b'].filter((row) => {
    const own = [...(db.rows[row] ?? [])].reverse().find((version) => version.xmin === tx.id && version.xmax === null);
    const value = own ? own.value : latestCommittedValue(db, row);
    return value === 1;
  });
  return onCall.length < 1;
}

export function commitTx(db: MvccDb, txId: number): { db: MvccDb; ok: boolean; note: string } {
  const next = cloneMvcc(db);
  const tx = next.txs[txId];
  if (!tx || tx.status !== 'active') return { db, ok: false, note: 'Transaction is not active.' };
  if (writeSkew(next, tx)) {
    tx.status = 'aborted';
    for (const row of Object.keys(next.locks)) {
      if (next.locks[row] === txId) delete next.locks[row];
    }
    next.rows = Object.fromEntries(
      Object.entries(next.rows).map(([row, versions]) => [
        row,
        versions
          .filter((version) => version.xmin !== txId)
          .map((version) => (version.xmax === txId ? { ...version, xmax: null } : version)),
      ]),
    );
    return { db: next, ok: false, note: 'Serializable abort: write skew would leave no doctor on call.' };
  }
  tx.status = 'committed';
  next.committed.push(txId);
  for (const row of Object.keys(next.locks)) {
    if (next.locks[row] === txId) delete next.locks[row];
  }
  return { db: next, ok: true, note: `Transaction ${txId} committed.` };
}

export function rollbackTx(db: MvccDb, txId: number): { db: MvccDb; note: string } {
  const next = cloneMvcc(db);
  const tx = next.txs[txId];
  if (!tx || tx.status !== 'active') return { db, note: 'Transaction is not active.' };
  tx.status = 'aborted';
  for (const row of Object.keys(next.locks)) {
    if (next.locks[row] === txId) delete next.locks[row];
  }
  next.rows = Object.fromEntries(
    Object.entries(next.rows).map(([row, versions]) => [
      row,
      versions
        .filter((version) => version.xmin !== txId)
        .map((version) => (version.xmax === txId ? { ...version, xmax: null } : version)),
    ]),
  );
  return { db: next, note: `Transaction ${txId} rolled back.` };
}

export function vacuumMvcc(db: MvccDb): { db: MvccDb; reclaimed: number } {
  const next = cloneMvcc(db);
  let reclaimed = 0;
  for (const row of Object.keys(next.rows)) {
    const kept = next.rows[row].filter((version, index, versions) => {
      const dead = version.xmax !== null && next.committed.includes(version.xmax) && index < versions.length - 1;
      if (dead) reclaimed += 1;
      return !dead;
    });
    next.rows[row] = kept.length > 0 ? kept : next.rows[row].slice(-1);
  }
  return { db: next, reclaimed };
}

export interface PoolRequest {
  id: string;
  arriveAt: number;
  holdTicks: number;
}

export function simulateConnectionPool(input: {
  poolSize: number;
  maxConnections: number;
  acquireTimeout: number;
  requests: PoolRequest[];
}): {
  completed: string[];
  timedOut: string[];
  peakWaiting: number;
  effectivePool: number;
  note: string;
} {
  const effectivePool = Math.max(0, Math.min(input.poolSize, input.maxConnections));
  const pending = [...input.requests].sort((a, b) => a.arriveAt - b.arriveAt || a.id.localeCompare(b.id));
  const waiting: Array<PoolRequest & { waitStart: number }> = [];
  const busy: Array<{ id: string; freeAt: number }> = [];
  const completed: string[] = [];
  const timedOut: string[] = [];
  let peakWaiting = 0;
  let tick = 0;
  const lastArrive = pending.reduce((max, request) => Math.max(max, request.arriveAt), 0);
  const horizon = lastArrive + input.acquireTimeout + pending.reduce((sum, request) => sum + request.holdTicks, 0) + 2;

  while (tick <= horizon && (pending.length > 0 || waiting.length > 0 || busy.length > 0)) {
    for (let i = busy.length - 1; i >= 0; i -= 1) {
      if (busy[i].freeAt <= tick) {
        completed.push(busy[i].id);
        busy.splice(i, 1);
      }
    }
    while (pending.length > 0 && pending[0].arriveAt <= tick) {
      const request = pending.shift() as PoolRequest;
      waiting.push({ ...request, waitStart: tick });
    }
    for (let i = waiting.length - 1; i >= 0; i -= 1) {
      if (tick - waiting[i].waitStart >= input.acquireTimeout) {
        timedOut.push(waiting[i].id);
        waiting.splice(i, 1);
      }
    }
    peakWaiting = Math.max(peakWaiting, waiting.length);
    while (busy.length < effectivePool && waiting.length > 0) {
      const request = waiting.shift() as PoolRequest & { waitStart: number };
      busy.push({ id: request.id, freeAt: tick + request.holdTicks });
    }
    tick += 1;
  }
  return {
    completed,
    timedOut,
    peakWaiting,
    effectivePool,
    note:
      effectivePool < input.poolSize
        ? 'The pool asked for more connections than the database limit, so the teaching model capped the pool.'
        : 'Requests wait in arrival order for a free connection.',
  };
}

export interface ReplicaCluster {
  mode: 'async' | 'sync' | 'semi-sync';
  lagTicks: number;
  tick: number;
  primaryAlive: boolean;
  primaryLog: string[];
  replicas: Array<{ id: string; applied: string[]; inbox: Array<{ readyAt: number; value: string }> }>;
}

export function createReplicaCluster(mode: ReplicaCluster['mode'], lagTicks: number): ReplicaCluster {
  return {
    mode,
    lagTicks: Math.max(0, lagTicks),
    tick: 0,
    primaryAlive: true,
    primaryLog: [],
    replicas: [
      { id: 'replica-a', applied: [], inbox: [] },
      { id: 'replica-b', applied: [], inbox: [] },
    ],
  };
}

export function replicaWrite(cluster: ReplicaCluster, value: string): ReplicaCluster {
  if (!cluster.primaryAlive) return cluster;
  const next: ReplicaCluster = JSON.parse(JSON.stringify(cluster)) as ReplicaCluster;
  next.primaryLog.push(value);
  for (const replica of next.replicas) {
    if (next.mode === 'sync') replica.applied.push(value);
    else if (next.mode === 'semi-sync' && replica.id === 'replica-a') replica.applied.push(value);
    else replica.inbox.push({ readyAt: next.tick + next.lagTicks, value });
  }
  return next;
}

export function replicaTick(cluster: ReplicaCluster): ReplicaCluster {
  const next: ReplicaCluster = JSON.parse(JSON.stringify(cluster)) as ReplicaCluster;
  next.tick += 1;
  for (const replica of next.replicas) {
    const ready = replica.inbox.filter((item) => item.readyAt <= next.tick);
    replica.applied.push(...ready.map((item) => item.value));
    replica.inbox = replica.inbox.filter((item) => item.readyAt > next.tick);
  }
  return next;
}

export function replicaRead(cluster: ReplicaCluster, replicaId: string): { value: string | null; stale: boolean } {
  const replica = cluster.replicas.find((item) => item.id === replicaId);
  const value = replica?.applied[replica.applied.length - 1] ?? null;
  const latest = cluster.primaryLog[cluster.primaryLog.length - 1] ?? null;
  return { value, stale: latest !== null && value !== latest };
}

export function failPrimary(cluster: ReplicaCluster): ReplicaCluster {
  return { ...cluster, primaryAlive: false, replicas: cluster.replicas.map((replica) => ({ ...replica, applied: [...replica.applied], inbox: replica.inbox.map((item) => ({ ...item })) })) };
}

export function failoverReplica(cluster: ReplicaCluster): { cluster: ReplicaCluster; lost: string[]; promoted: string } {
  const ranked = [...cluster.replicas].sort((a, b) => b.applied.length - a.applied.length || a.id.localeCompare(b.id));
  const promoted = ranked[0];
  const lost = cluster.primaryLog.slice(promoted.applied.length);
  return {
    promoted: promoted.id,
    lost,
    cluster: {
      ...cluster,
      primaryAlive: true,
      primaryLog: [...promoted.applied],
      replicas: cluster.replicas.map((replica) => ({ ...replica, applied: [...replica.applied], inbox: [] })),
    },
  };
}

export function hashKey(key: string): number {
  let hash = 2166136261;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function hashShard(key: string, shards: number): number {
  if (shards < 1) return 0;
  return hashKey(key) % shards;
}

export function rangeShard(key: string, boundaries: string[]): number {
  const sorted = [...boundaries].sort();
  let index = 0;
  while (index < sorted.length && key >= sorted[index]) index += 1;
  return index;
}

export function consistentHashShard(key: string, shards: string[], vnodes = 8): string {
  const ring = shards
    .flatMap((shard) =>
      Array.from({ length: vnodes }, (_, index) => ({ shard, point: hashKey(`${shard}#${index}`) })),
    )
    .sort((a, b) => a.point - b.point || a.shard.localeCompare(b.shard));
  const point = hashKey(key);
  const found = ring.find((entry) => entry.point >= point);
  return (found ?? ring[0]).shard;
}

export function sampleShardKeys(count = 24): string[] {
  return Array.from({ length: count }, (_, index) => `user-${index + 1}`);
}

export function shardDistribution(
  keys: string[],
  shards: number,
  strategy: 'hash' | 'range',
): { counts: number[]; hot: number | null } {
  const counts = Array.from({ length: shards }, () => 0);
  const boundaries = Array.from({ length: Math.max(0, shards - 1) }, (_, index) => `user-${Math.ceil(((index + 1) * keys.length) / shards)}`);
  for (const key of keys) {
    const shard = strategy === 'hash' ? hashShard(key, shards) : rangeShard(key, boundaries);
    counts[shard] += 1;
  }
  const max = Math.max(...counts);
  const hot = max > (keys.length / shards) * 1.8 ? counts.indexOf(max) : null;
  return { counts, hot };
}

export function rebalanceMoves(keys: string[], fromShards: number, toShards: number): number {
  return keys.filter((key) => hashShard(key, fromShards) !== hashShard(key, toShards)).length;
}

export function consistentRebalanceMoves(keys: string[], from: string[], to: string[]): number {
  return keys.filter((key) => consistentHashShard(key, from) !== consistentHashShard(key, to)).length;
}

export interface DiagnosisExercise {
  id: string;
  title: string;
  scenario: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const DIAGNOSIS_EXERCISES: DiagnosisExercise[] = [
  {
    id: 'diag-selective-index',
    title: 'Selective lookup without an index',
    scenario: 'A checkout page looks up one order by order_id on a large table. The plan shows a sequential scan and the fixture has one matching row.',
    options: ['Add an index on order_id', 'Add an index on status only', 'Increase the connection pool to 500'],
    correctIndex: 0,
    explanation: 'A selective equality lookup is the usual case for a primary or unique index. Status has low selectivity here.',
  },
  {
    id: 'diag-low-selectivity',
    title: 'Index on a low-selectivity flag',
    scenario: 'Ninety percent of rows have status = active. A query reads almost every active row. The planner still prefers a sequential scan after an index on status is added.',
    options: ['Force the status index for every query', 'Accept the sequential scan and look at covering needs or a more selective predicate', 'Drop the primary key'],
    correctIndex: 1,
    explanation: 'An index can cost more than a scan when most rows match. Adding indexes is not always helpful.',
  },
  {
    id: 'diag-n-plus-one',
    title: 'N plus 1 queries',
    scenario: 'A page loads 40 orders, then issues 40 more queries to fetch each customer name.',
    options: ['Open 40 connections', 'Fetch customers in one batched query or join', 'Disable transactions'],
    correctIndex: 1,
    explanation: 'The N plus 1 pattern multiplies round trips. A join or a single IN query returns the same names with fewer statements.',
  },
  {
    id: 'diag-pool',
    title: 'Pool exhaustion',
    scenario: 'Traffic rose, queries now hold connections for 2 seconds, and the pool size is 8. New requests time out while the database still has idle CPU.',
    options: ['Raise the pool without checking the database connection limit', 'Find the long holders, set a timeout, and size the pool against the database limit', 'Turn off connection pooling'],
    correctIndex: 1,
    explanation: 'Pool exhaustion is often slow queries or leaked connections. A larger pool can still hit the database max connections.',
  },
  {
    id: 'diag-replica-lag',
    title: 'Stale replica read',
    scenario: 'A user updates a profile on the primary and immediately reads the profile from an asynchronous replica. The old name appears.',
    options: ['Treat the replica as a backup', 'Read your writes from the primary or wait for the replica to apply the change', 'Delete the replica log'],
    correctIndex: 1,
    explanation: 'Asynchronous replicas can lag. Read-your-writes needs a primary read, a session guarantee, or a caught-up replica.',
  },
  {
    id: 'diag-migration',
    title: 'Blocking migration',
    scenario: 'A local ALTER that rewrites a large table finishes in seconds. The same statement in production takes a lock and stops writes.',
    options: ['Run the rewrite during peak traffic', 'Use an expand and contract change, backfill in batches, and avoid a long exclusive rewrite', 'Drop foreign keys permanently'],
    correctIndex: 1,
    explanation: 'A schema change that is cheap on a small local table can lock or rewrite a large production table.',
  },
];

export function gradeDiagnosis(id: string, choice: number): { correct: boolean; explanation: string } {
  const exercise = DIAGNOSIS_EXERCISES.find((item) => item.id === id);
  if (!exercise) return { correct: false, explanation: 'Unknown exercise.' };
  return { correct: choice === exercise.correctIndex, explanation: exercise.explanation };
}
