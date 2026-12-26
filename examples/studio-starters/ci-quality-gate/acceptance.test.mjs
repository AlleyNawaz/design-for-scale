import assert from 'node:assert/strict';
import test from 'node:test';
import { createQualityGate } from './starter.mjs';

test('all passing gates allow promotion', () => {
  const gate = createQualityGate();
  const result = gate.run({
    install: 'pass',
    lint: 'pass',
    typecheck: 'pass',
    test: 'pass',
    build: 'pass',
  });
  assert.equal(result.ok, true);
  assert.equal(result.promoted, true);
});

test('lint failure stops before later gates', () => {
  const gate = createQualityGate();
  const result = gate.run({
    install: 'pass',
    lint: 'fail',
    typecheck: 'pass',
    test: 'pass',
    build: 'pass',
  });
  assert.equal(result.ok, false);
  assert.equal(result.failedGate, 'lint');
  assert.equal(result.promoted, false);
  assert.deepEqual(result.ran, ['install', 'lint']);
});

test('missing gate result is a failure', () => {
  const gate = createQualityGate();
  const result = gate.run({
    install: 'pass',
    lint: 'pass',
  });
  assert.equal(result.ok, false);
  assert.equal(result.promoted, false);
});
