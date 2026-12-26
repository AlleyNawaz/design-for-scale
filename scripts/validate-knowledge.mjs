#!/usr/bin/env node
/**
 * Validates knowledge workspace scheduling, export, and catalog contracts.
 */
import { spawnSync } from 'node:child_process';

const vitest = spawnSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vitest', 'run', 'src/domain/__tests__/knowledge.test.ts', '--reporter=dot'],
  { stdio: 'inherit' },
);

if (vitest.status !== 0) {
  process.exit(vitest.status ?? 1);
}

console.log('Knowledge workspace validation passed.');
