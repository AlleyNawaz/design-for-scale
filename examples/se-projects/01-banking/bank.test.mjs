import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BankAccount, Money, transfer } from './bank.mjs';

test('BankAccount enforces currency, overdraft, and rollback invariants', () => {
  const a = new BankAccount({ id: 'A1', currency: 'USD', overdraftLimitCents: 500 });
  const b = new BankAccount({ id: 'B1', currency: 'USD' });
  const eur = new BankAccount({ id: 'E1', currency: 'EUR' });

  assert.equal(a.deposit(new Money(1000)).balanceCents, 1000);
  assert.deepEqual(a.withdraw(new Money(2000)), { ok: false, error: 'insufficient_funds' });
  assert.equal(a.balanceCents(), 1000);

  // Overdraft permitted within limit
  assert.equal(transfer(a, b, new Money(1200)).ok, true);
  assert.equal(a.balanceCents(), -200);
  assert.equal(b.balanceCents(), 1200);

  // Currency mismatch rolls back cleanly leaving sender unchanged
  assert.deepEqual(transfer(b, eur, new Money(300)), { ok: false, error: 'currency_mismatch' });
  assert.equal(b.balanceCents(), 1200);
  assert.equal(eur.balanceCents(), 0);
});
