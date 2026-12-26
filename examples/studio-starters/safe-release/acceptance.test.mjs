import assert from 'node:assert/strict';
import test from 'node:test';
import { createReleaseTrain } from './starter.mjs';

test('promote reuses the same artifact digest', () => {
  const train = createReleaseTrain();
  const artifact = train.build({ commit: 'abc123', version: '1.4.0' });
  train.promote('staging', artifact.digest);
  train.promote('production', artifact.digest);
  assert.equal(train.current('staging').digest, artifact.digest);
  assert.equal(train.current('production').digest, artifact.digest);
});

test('rebuild is rejected for a later environment', () => {
  const train = createReleaseTrain();
  const first = train.build({ commit: 'abc123', version: '1.4.0' });
  train.promote('staging', first.digest);
  const second = train.build({ commit: 'abc123', version: '1.4.0' });
  assert.notEqual(second.digest, first.digest);
  assert.throws(() => train.promote('production', second.digest), /same artifact|digest/i);
});

test('rollback restores the previous production digest', () => {
  const train = createReleaseTrain();
  const first = train.build({ commit: 'aaa', version: '1.4.0' });
  train.promote('staging', first.digest);
  train.promote('production', first.digest);
  const second = train.build({ commit: 'bbb', version: '1.4.1' });
  train.promote('staging', second.digest);
  train.promote('production', second.digest);
  train.rollback('production');
  assert.equal(train.current('production').digest, first.digest);
});
