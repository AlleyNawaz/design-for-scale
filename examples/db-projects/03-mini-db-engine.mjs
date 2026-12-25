// Educational Mini WAL + Page Store (NOT a production database!)
export class MiniWalDb {
  wal = [];
  pages = new Map();
  txBuffer = null;

  begin() {
    if (this.txBuffer) throw new Error('Nested tx not supported');
    this.txBuffer = new Map();
  }
  put(key, value) {
    if (this.txBuffer) this.txBuffer.set(key, value);
    else {
      this.wal.push({ type: 'PUT', key, value, committed: true });
      this.pages.set(key, value);
    }
  }
  commit() {
    if (!this.txBuffer) throw new Error('No active tx');
    const txEntries = [...this.txBuffer.entries()].map(([key, value]) => ({ type: 'PUT', key, value, committed: false }));
    this.wal.push(...txEntries, { type: 'COMMIT', keys: txEntries.map((e) => e.key) });
    for (const [k, v] of this.txBuffer.entries()) this.pages.set(k, v);
    this.txBuffer = null;
  }
  rollback() {
    this.txBuffer = null;
  }
  get(key) {
    if (this.txBuffer?.has(key)) return this.txBuffer.get(key);
    return this.pages.get(key) ?? null;
  }
  // Simulate crash recovery wiping RAM pages and replaying ONLY committed WAL entries
  recoverFromWal() {
    this.pages.clear();
    let pending = [];
    for (const rec of this.wal) {
      if (rec.type === 'PUT' && rec.committed) this.pages.set(rec.key, rec.value);
      else if (rec.type === 'PUT') pending.push(rec);
      else if (rec.type === 'COMMIT') {
        for (const p of pending) this.pages.set(p.key, p.value);
        pending = [];
      }
    }
  }
}
