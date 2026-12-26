#!/usr/bin/env node
/**
 * Validates official collaboration catalogs and authorization journeys.
 */
import { spawnSync } from 'node:child_process';

const vitest = spawnSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vitest', 'run', 'src/domain/__tests__/collaboration.test.ts', '--reporter=dot'],
  { stdio: 'inherit' },
);

if (vitest.status !== 0) {
  process.exit(vitest.status ?? 1);
}

console.log('Collaboration validation passed.');
