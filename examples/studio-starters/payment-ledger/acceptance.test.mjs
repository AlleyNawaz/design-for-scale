import assert from 'node:assert/strict';
import test from 'node:test';
import { createLedger } from './starter.mjs';

function funded() {
  const ledger = createLedger();
  ledger.openAccount('funding');
  ledger.openAccount('alice');
  ledger.openAccount('bob');
  ledger.deposit('alice', 500, 'dep-1');
  return ledger;
}

test('transfer', () => {
  const ledger = funded();
  const result = ledger.transfer('alice', 'bob', 200, 't-1');
  assert.equal(result.ok, true);
  assert.equal(ledger.balance('alice'), 300);
  assert.equal(ledger.balance('bob'), 200);
  const sum = ledger.postings().reduce((total, posting) => total + posting.signedAmount, 0);
  assert.equal(sum, 0);
});

test('overdraft', () => {
  const ledger = funded();
  const result = ledger.transfer('alice', 'bob', 900, 't-2');
  assert.equal(result.ok, false);
  assert.equal(ledger.balance('alice'), 500);
  assert.equal(ledger.balance('bob'), 0);
});

test('replay', () => {
  const ledger = funded();
  const first = ledger.transfer('alice', 'bob', 100, 't-3');
  const second = ledger.transfer('alice', 'bob', 100, 't-3');
  assert.equal(second.id, first.id);
  assert.equal(ledger.balance('alice'), 400);
});

test('mismatch', () => {
  const ledger = funded();
  ledger.transfer('alice', 'bob', 100, 't-4');
  const mismatch = ledger.transfer('alice', 'bob', 50, 't-4');
  assert.equal(mismatch.ok, false);
  assert.equal(mismatch.error, 'idempotency_mismatch');
  assert.equal(ledger.balance('alice'), 400);
});
