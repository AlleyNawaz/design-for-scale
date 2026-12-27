#!/usr/bin/env node
/**
 * Validates the Step 53 software-architecture engines and learner journeys.
 */
import { spawnSync } from 'node:child_process';

const vitest = spawnSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vitest', 'run', 'src/domain/__tests__/software-architecture.test.ts', 'src/domain/__tests__/software-architecture-journeys.test.tsx', '--reporter=dot'],
  { stdio: 'inherit' },
);

process.exit(vitest.status ?? 1);
