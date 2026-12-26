#!/usr/bin/env node
/**
 * Validates Project Studio metadata, publication status, lesson links,
 * case links, and starter smoke tests.
 */
import { spawnSync } from 'node:child_process';

const vitest = spawnSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vitest', 'run', 'src/domain/__tests__/studio-projects.test.ts', '--reporter=dot'],
  { stdio: 'inherit' },
);

if (vitest.status !== 0) {
  process.exit(vitest.status ?? 1);
}

const smoke = spawnSync(
  process.execPath,
  ['--test', 'examples/studio-starters/url-shortener/smoke.test.mjs',
    'examples/studio-starters/task-store/smoke.test.mjs',
    'examples/studio-starters/auth-service/smoke.test.mjs',
    'examples/studio-starters/rate-limiter/smoke.test.mjs',
    'examples/studio-starters/job-processor/smoke.test.mjs',
    'examples/studio-starters/notification-service/smoke.test.mjs',
    'examples/studio-starters/lru-cache/smoke.test.mjs',
    'examples/studio-starters/health-monitor/smoke.test.mjs',
    'examples/studio-starters/api-gateway/smoke.test.mjs',
    'examples/studio-starters/replicated-kv/smoke.test.mjs',
    'examples/studio-starters/payment-ledger/smoke.test.mjs',
    'examples/studio-starters/ci-quality-gate/smoke.test.mjs',
    'examples/studio-starters/safe-release/smoke.test.mjs',
    'examples/studio-starters/legacy-api-refactor/smoke.test.mjs',
    'examples/studio-starters/dependency-audit/smoke.test.mjs'],
  { stdio: 'inherit' },
);

if (smoke.status !== 0) {
  process.exit(smoke.status ?? 1);
}

console.log('Project Studio validation passed.');
