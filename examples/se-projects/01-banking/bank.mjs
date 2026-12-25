export class Money {
  constructor(cents, currency = 'USD') {
    if (!Number.isInteger(cents) || cents < 0) {
      throw new Error('Money requires non-negative integer cents');
    }
    this.cents = cents;
    this.currency = currency;
    Object.freeze(this);
  }
  equals(other) {
    return this.cents === other.cents && this.currency === other.currency;
  }
}

export class BankAccount {
  #balanceCents = 0;
  #overdraftLimitCents;
  #currency;
  #ledger = [];

  constructor({ id, currency = 'USD', overdraftLimitCents = 0 }) {
    if (!id) throw new Error('Account id required');
    this.id = id;
    this.#currency = currency;
    this.#overdraftLimitCents = overdraftLimitCents;
  }

  deposit(money, reason = 'deposit') {
    if (money.currency !== this.#currency) return { ok: false, error: 'currency_mismatch' };
    this.#balanceCents += money.cents;
    this.#ledger.push(Object.freeze({ type: 'CREDIT', deltaCents: money.cents, reason }));
    return { ok: true, balanceCents: this.#balanceCents };
  }

  withdraw(money, reason = 'withdraw') {
    if (money.currency !== this.#currency) return { ok: false, error: 'currency_mismatch' };
    if (this.#balanceCents - money.cents < -this.#overdraftLimitCents) {
      return { ok: false, error: 'insufficient_funds' };
    }
    this.#balanceCents -= money.cents;
    this.#ledger.push(Object.freeze({ type: 'DEBIT', deltaCents: -money.cents, reason }));
    return { ok: true, balanceCents: this.#balanceCents };
  }

  balanceCents() { return this.#balanceCents; }
  ledger() { return Object.freeze([...this.#ledger]); }
}

export function transfer(from, to, money) {
  const debit = from.withdraw(money, `transfer_to:${to.id}`);
  if (!debit.ok) return debit;
  const credit = to.deposit(money, `transfer_from:${from.id}`);
  if (!credit.ok) {
    from.deposit(money, `rollback_from:${to.id}`);
    return credit;
  }
  return { ok: true, fromBalance: from.balanceCents(), toBalance: to.balanceCents() };
}
