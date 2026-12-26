#!/usr/bin/env node
/**
 * Validates the engineering case study library through the same Vitest checks
 * used for metadata, sources, lesson links, publication status, and search.
 */
import { spawnSync } from 'node:child_process';

const result = spawnSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vitest', 'run', 'src/domain/__tests__/engineering-cases.test.ts', '--reporter=dot'],
  { stdio: 'inherit' },
);

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

console.log('Case study validation passed.');
