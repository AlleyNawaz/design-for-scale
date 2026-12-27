#!/usr/bin/env node
/**
 * Validates the networking engineering engines, Step 49 protocol labs, and learner journeys.
 */
import { spawnSync } from 'node:child_process';

const vitest = spawnSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vitest', 'run', 'src/domain/__tests__/networking-engineering.test.ts', 'src/domain/__tests__/networking-engineering-journeys.test.tsx', 'src/domain/__tests__/networking-protocol-labs.test.ts', '--reporter=dot'],
  { stdio: 'inherit' },
);

process.exit(vitest.status ?? 1);
