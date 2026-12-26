import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { openTaskDb } from './starter.mjs';

function fresh() {
  const dir = mkdtempSync(join(tmpdir(), 'stu-task-acc-'));
  return openTaskDb(join(dir, 'tasks.db'));
}

test('create and list', () => {
  const db = fresh();
  const created = db.createTask('owner-a', 'Write schema');
  assert.equal(created.status, 'open');
  const listed = db.listTasks('owner-a');
  assert.equal(listed.length, 1);
  assert.equal(listed[0].title, 'Write schema');
  assert.equal(db.listTasks('owner-b').length, 0);
});

test('constraint', () => {
  const db = fresh();
  assert.throws(() => {
    db.exec("INSERT INTO tasks(owner_id, title, status, updated_at) VALUES ('a', 'Bad', 'blocked', 't0');");
  });
});

test('atomic done', () => {
  const db = fresh();
  const created = db.createTask('owner-a', 'Ship');
  assert.equal(db.completeTask('owner-a', created.id).changed, 1);
  assert.equal(db.completeTask('owner-a', created.id).changed, 0);
});

test('owner isolation', () => {
  const db = fresh();
  const created = db.createTask('owner-a', 'Private');
  assert.equal(db.completeTask('owner-b', created.id).changed, 0);
  assert.equal(db.listTasks('owner-a')[0].status, 'open');
});
