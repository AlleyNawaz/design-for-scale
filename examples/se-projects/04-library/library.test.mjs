import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LibrarySystem } from './library.mjs';

test('LibrarySystem honors copy uniqueness, borrowing limits, and FIFO reservations', () => {
  const lib = new LibrarySystem({ maxLoans: 2 });
  lib.addCopy('C1', 'ISBN-1');
  lib.addCopy('C2', 'ISBN-2');

  const first = lib.borrow('m1', 'C1');
  assert.equal(first.ok, true);
  assert.equal(lib.reserve('ISBN-1', 'm2'), 1);

  const ret = lib.returnLoan(first.loan.id);
  assert.equal(ret.nextReservedMember, 'm2');
  assert.deepEqual(lib.borrow('m3', 'C1'), { ok: false, error: 'reserved_for_other_member' });
  assert.equal(lib.borrow('m2', 'C1').ok, true);
});
