import assert from 'node:assert/strict';
import test from 'node:test';
import { createUrlShortener } from './starter.mjs';

test('create and resolve', () => {
  const shortener = createUrlShortener(() => 1_000);
  const created = shortener.shorten('https://example.com/docs', 5_000);
  assert.equal(created.ok, true);
  const resolved = shortener.resolve(created.code);
  assert.equal(resolved.ok, true);
  assert.equal(resolved.location, 'https://example.com/docs');
});

test('unsafe scheme', () => {
  const shortener = createUrlShortener();
  const created = shortener.shorten('javascript:alert(1)');
  assert.equal(created.ok, false);
  assert.equal(created.error, 'unsafe_scheme');
});

test('missing code', () => {
  const shortener = createUrlShortener();
  const resolved = shortener.resolve('missing');
  assert.equal(resolved.ok, false);
  assert.equal(resolved.status, 404);
});

test('expiry', () => {
  let now = 1_000;
  const shortener = createUrlShortener(() => now);
  const created = shortener.shorten('https://example.com/ttl', 100);
  now = 1_200;
  const resolved = shortener.resolve(created.code);
  assert.equal(resolved.ok, false);
  assert.equal(resolved.status, 410);
});
