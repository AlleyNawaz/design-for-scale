import assert from 'node:assert/strict';
import test from 'node:test';
import {
  classifyReviewFindings,
  detectDependencyCycle,
  isSafeBranchOperation,
  paginateItems,
} from './review-and-oss.mjs';

test('Step 24 leadership lab helpers verify pagination, cycle detection, PR findings, and Git safety', () => {
  assert.deepEqual(paginateItems([1, 2, 3, 4, 5], 1, 2), [1, 2]);
  assert.deepEqual(paginateItems([1, 2, 3, 4, 5], 3, 2), [5]);
  assert.deepEqual(paginateItems([1, 2], 0, 2), [1, 2]);

  assert.equal(detectDependencyCycle({ a: ['b'], b: ['c'], c: ['a'] }), true);
  assert.equal(detectDependencyCycle({ a: ['b'], b: ['c'], c: [] }), false);

  const findings = classifyReviewFindings([
    'const sql = `SELECT * FROM users WHERE id = ${id}`;',
    'const skipAuth = true;',
    'console.log(sql);',
  ]);
  assert.equal(findings.filter((f) => f.severity === 'blocking').length, 2);
  assert.equal(findings.filter((f) => f.severity === 'suggestion').length, 1);

  assert.equal(isSafeBranchOperation('force-push-main'), false);
  assert.equal(isSafeBranchOperation('revert-commit'), true);
});
