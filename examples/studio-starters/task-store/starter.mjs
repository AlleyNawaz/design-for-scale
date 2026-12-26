import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

export function openTaskDb(dbPath) {
  const schema = readFileSync(join(here, 'schema.sql'), 'utf8');
  execFileSync('sqlite3', [dbPath, schema], { encoding: 'utf8' });
  return {
    dbPath,
    exec(sql) {
      return execFileSync('sqlite3', ['-json', dbPath, sql], { encoding: 'utf8' });
    },
    createTask() {
      throw new Error('NOT_IMPLEMENTED: createTask');
    },
    listTasks() {
      throw new Error('NOT_IMPLEMENTED: listTasks');
    },
    completeTask() {
      throw new Error('NOT_IMPLEMENTED: completeTask');
    },
  };
}
