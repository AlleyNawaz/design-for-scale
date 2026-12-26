// Project 05: Event-Sourced Banking Ledger (simulated accounts only)
export class EventSourcedLedger {
  constructor() {
    this.events = [];
    this.snapshots = new Map();
  }

  append(accountId, type, amount) {
    const seq = this.events.length + 1;
    const cur = this.balance(accountId);
    if (type === 'withdraw' && cur < amount) throw new Error('insufficient_funds');
    this.events.push({ seq, accountId, type, amount });
    return seq;
  }

  saveSnapshot(accountId) {
    this.snapshots.set(accountId, { seq: this.events.length, balance: this.balance(accountId) });
  }

  balance(accountId) {
    const snap = this.snapshots.get(accountId);
    let bal = snap ? snap.balance : 0;
    const startSeq = snap ? snap.seq : 0;
    for (const e of this.events) {
      if (e.seq <= startSeq || e.accountId !== accountId) continue;
      bal += e.type === 'deposit' ? e.amount : -e.amount;
    }
    return bal;
  }
}
