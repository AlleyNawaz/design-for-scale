// Deterministic local educational simulations for Step 25 advanced systems labs.

export function hasStrongQuorum(n, r, w) {
  return n > 0 && r > 0 && w > 0 && r <= n && w <= n && r + w > n;
}

export class BoundedQueue {
  constructor(capacity) {
    this.capacity = capacity;
    this.items = [];
    this.rejected = 0;
  }
  enqueue(item) {
    if (this.items.length >= this.capacity) {
      this.rejected += 1;
      return false;
    }
    this.items.push(item);
    return true;
  }
  dequeue() {
    return this.items.shift();
  }
}

export function cosineSimilarity(a, b) {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}

export function checkLedgerInvariant(entries) {
  const sum = entries.reduce((acc, e) => acc + e.delta, 0);
  return sum === 0;
}
