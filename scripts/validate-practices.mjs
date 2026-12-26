#!/usr/bin/env node
/**
 * Validates professional practices topics, exercises, simulations, and assessments.
 */
import { spawnSync } from 'node:child_process';

const vitest = spawnSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vitest', 'run', 'src/domain/__tests__/practices.test.ts', '--reporter=dot'],
  { stdio: 'inherit' },
);

if (vitest.status !== 0) {
  process.exit(vitest.status ?? 1);
}

console.log('Professional practices validation passed.');
