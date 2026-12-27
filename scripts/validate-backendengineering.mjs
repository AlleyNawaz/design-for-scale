#!/usr/bin/env node
/**
 * Validates the Step 56 backend-engineering engines and learner journeys.
 */
import { spawnSync } from 'node:child_process';

const vitest = spawnSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vitest', 'run', 'src/domain/__tests__/backend-engineering.test.ts', 'src/domain/__tests__/backend-engineering-journeys.test.tsx', '--reporter=dot'],
  { stdio: 'inherit' },
);

process.exit(vitest.status ?? 1);
