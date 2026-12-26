import assert from 'node:assert/strict';
import test from 'node:test';
import { createLedger } from './starter.mjs';

test('ledger factory exposes account and transfer operations', () => {
  const ledger = createLedger();
  assert.equal(typeof ledger.openAccount, 'function');
  assert.equal(typeof ledger.transfer, 'function');
  assert.equal(typeof ledger.balance, 'function');
});
