import assert from 'node:assert/strict';
import test from 'node:test';
import { createAuthService } from './starter.mjs';

test('register and login', () => {
  const auth = createAuthService();
  assert.equal(auth.register('a@example.com', 'strong-pass').ok, true);
  const login = auth.login('a@example.com', 'strong-pass');
  assert.equal(login.ok, true);
  assert.ok(login.refresh);
});

test('wrong password', () => {
  const auth = createAuthService();
  auth.register('a@example.com', 'strong-pass');
  const failed = auth.login('a@example.com', 'nope');
  assert.equal(failed.ok, false);
  assert.equal(failed.error, 'invalid_credentials');
  const missing = auth.login('missing@example.com', 'strong-pass');
  assert.equal(missing.error, 'invalid_credentials');
});

test('no plaintext', () => {
  const auth = createAuthService();
  auth.register('a@example.com', 'strong-pass');
  const stored = [...auth.users.values()][0];
  assert.equal(JSON.stringify(stored).includes('strong-pass'), false);
  assert.ok(stored.salt);
  assert.ok(stored.hash);
});

test('refresh reuse', () => {
  const auth = createAuthService();
  auth.register('a@example.com', 'strong-pass');
  const login = auth.login('a@example.com', 'strong-pass');
  const rotated = auth.rotateRefresh(login.refresh);
  assert.equal(rotated.ok, true);
  assert.equal(auth.rotateRefresh(login.refresh).error, 'reuse_detected_family_revoked');
  assert.equal(auth.rotateRefresh(rotated.refresh).ok, false);
});
