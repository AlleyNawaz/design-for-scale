import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { openTaskDb } from './starter.mjs';

test('schema loads and rejects an illegal status', () => {
  const dir = mkdtempSync(join(tmpdir(), 'stu-task-'));
  const db = openTaskDb(join(dir, 'tasks.db'));
  db.exec("INSERT INTO tasks(owner_id, title, status, updated_at) VALUES ('a', 'One', 'open', 't0');");
  const rows = JSON.parse(db.exec('SELECT title, status FROM tasks;') || '[]');
  assert.equal(rows[0].status, 'open');
  assert.throws(() => {
    db.exec("INSERT INTO tasks(owner_id, title, status, updated_at) VALUES ('a', 'Bad', 'blocked', 't0');");
  });
});
