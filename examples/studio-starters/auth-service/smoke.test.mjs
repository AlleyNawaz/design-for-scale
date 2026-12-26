import assert from 'node:assert/strict';
import test from 'node:test';
import { createAuthService, hashPassword, verifyPassword } from './starter.mjs';

test('scrypt hash verifies the original password and rejects another', () => {
  const stored = hashPassword('correct-horse');
  assert.equal(verifyPassword('correct-horse', stored.salt, stored.hash), true);
  assert.equal(verifyPassword('wrong', stored.salt, stored.hash), false);
  assert.equal(stored.hash.includes('correct-horse'), false);
});

test('starter factory exposes register, login, and rotateRefresh', () => {
  const auth = createAuthService();
  assert.equal(typeof auth.register, 'function');
  assert.equal(typeof auth.login, 'function');
  assert.equal(typeof auth.rotateRefresh, 'function');
});
