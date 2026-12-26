import assert from 'node:assert/strict';
import test from 'node:test';
import { auditDependencies } from './starter.mjs';

const fixture = {
  packageJson: {
    dependencies: { 'left-pad-utils': '^1.2.0' },
  },
  lockfile: {
    packages: {
      'left-pad-utils': { version: '1.2.4', dependencies: { 'tiny-parse': '0.9.1' } },
      'tiny-parse': { version: '0.9.1' },
    },
  },
  advisories: [{ name: 'tiny-parse', version: '0.9.1', severity: 'high', id: 'ADV-1' }],
  licenses: { 'left-pad-utils': 'MIT', 'tiny-parse': 'UNKNOWN' },
};

test('reports the direct dependency and the pinned lockfile version', () => {
  const report = auditDependencies(fixture);
  assert.equal(report.direct[0].name, 'left-pad-utils');
  assert.equal(report.direct[0].declared, '^1.2.0');
  assert.equal(report.direct[0].locked, '1.2.4');
});

test('reports the transitive high advisory', () => {
  const report = auditDependencies(fixture);
  assert.equal(report.transitive.some((item) => item.name === 'tiny-parse'), true);
  assert.equal(report.findings.some((item) => item.id === 'ADV-1' && item.severity === 'high'), true);
});

test('flags an unknown license', () => {
  const report = auditDependencies(fixture);
  assert.equal(report.findings.some((item) => item.name === 'tiny-parse' && item.kind === 'license'), true);
});

test('refuses a missing lockfile', () => {
  assert.throws(
    () =>
      auditDependencies({
        ...fixture,
        lockfile: null,
      }),
    /lockfile/i,
  );
});
