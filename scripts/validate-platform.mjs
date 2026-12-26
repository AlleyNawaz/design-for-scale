#!/usr/bin/env node
/**
 * Validates Step 37 platform contracts, publication boundaries, and OpenAPI route coverage.
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const requiredDocs = [
  'docs/step-37/00-platform-and-backend-readiness-audit.md',
  'docs/step-37/01-developer-platform-architecture.md',
  'docs/step-37/02-public-api-design.md',
  'docs/step-37/03-api-versioning-and-compatibility.md',
  'docs/step-37/04-api-authentication.md',
  'docs/step-37/05-authorization-and-scopes.md',
  'docs/step-37/06-request-and-response-standards.md',
  'docs/step-37/07-pagination-filtering-and-sorting.md',
  'docs/step-37/08-rate-limiting-and-abuse-protection.md',
  'docs/step-37/09-webhook-infrastructure.md',
  'docs/step-37/10-webhook-reliability.md',
  'docs/step-37/11-openapi-documentation.md',
  'docs/step-37/12-developer-portal.md',
  'docs/step-37/13-api-explorer.md',
  'docs/step-37/14-integration-management.md',
  'docs/step-37/15-github-integration.md',
  'docs/step-37/16-future-integration-architecture.md',
  'docs/step-37/17-sdk-and-client-library-strategy.md',
  'docs/step-37/18-api-observability.md',
  'docs/step-37/19-api-security-review.md',
  'docs/step-37/20-api-testing-strategy.md',
  'docs/step-37/21-performance-and-scalability.md',
  'docs/step-37/22-developer-experience.md',
  'docs/step-37/23-end-to-end-testing.md',
  'docs/step-37/24-known-limitations.md',
  'docs/step-37/25-final-implementation-report.md',
];

for (const file of requiredDocs) {
  if (!existsSync(file)) {
    console.error(`Missing ${file}`);
    process.exit(1);
  }
}

const vitest = spawnSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vitest', 'run', 'src/domain/__tests__/developer-platform.test.ts', 'src/domain/__tests__/platform-journeys.test.tsx', '--reporter=dot'],
  { stdio: 'inherit' },
);

if (vitest.status !== 0) {
  process.exit(vitest.status ?? 1);
}

console.log('Developer platform validation passed.');
