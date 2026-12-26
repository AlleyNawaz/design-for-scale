import assert from 'node:assert/strict';
import test from 'node:test';
import { createUrlShortener, isSafeHttpUrl } from './starter.mjs';

test('url helper accepts http and https and rejects other schemes', () => {
  assert.equal(isSafeHttpUrl('https://example.com/a'), true);
  assert.equal(isSafeHttpUrl('http://example.com/a'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/plain,hi'), false);
  assert.equal(isSafeHttpUrl('not a url'), false);
});

test('starter factory returns shorten and resolve', () => {
  const shortener = createUrlShortener();
  assert.equal(typeof shortener.shorten, 'function');
  assert.equal(typeof shortener.resolve, 'function');
});
