import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createInMemoryTaskRepo,
  createTaskHttpAdapter,
  createTaskUseCases,
} from './task-api.mjs';

test('Clean/Hexagonal Task API enforces domain rules cleanly across adapters', () => {
  let seq = 0;
  const repo = createInMemoryTaskRepo();
  const useCases = createTaskUseCases({
    taskRepo: repo,
    clock: () => '2026-12-26T00:00:00Z',
    idGen: () => `T-${++seq}`,
  });
  const handle = createTaskHttpAdapter(useCases);

  assert.equal(handle('POST', '/tasks', { title: 'hi' }).status, 400);
  const created = handle('POST', '/tasks', { title: 'Ship Hexagonal Core' });
  assert.equal(created.status, 201);
  assert.equal(handle('POST', '/tasks/T-1/complete').status, 200);
  assert.equal(handle('POST', '/tasks/T-1/complete').status, 409);
  assert.equal(handle('GET', '/tasks').body.length, 1);
});
