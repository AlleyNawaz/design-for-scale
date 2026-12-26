import assert from 'node:assert/strict';
import test from 'node:test';
import { createTaskApi } from './starter.mjs';

test('create rejects an empty title with 400', () => {
  const api = createTaskApi();
  const result = api.create({ title: '   ' });
  assert.equal(result.status, 400);
});

test('create and complete a task', () => {
  const api = createTaskApi();
  const created = api.create({ title: 'Ship notes' });
  assert.equal(created.status, 201);
  const done = api.complete(created.body.id);
  assert.equal(done.status, 200);
  assert.equal(done.body.status, 'done');
});

test('missing task returns 404', () => {
  const api = createTaskApi();
  const result = api.complete('missing');
  assert.equal(result.status, 404);
});

test('repeat complete is idempotent', () => {
  const api = createTaskApi();
  const created = api.create({ title: 'Ship notes' });
  api.complete(created.body.id);
  const again = api.complete(created.body.id);
  assert.equal(again.status, 200);
  assert.equal(again.body.status, 'done');
});
