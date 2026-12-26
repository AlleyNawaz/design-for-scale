import assert from 'node:assert/strict';
import test from 'node:test';
import {
  coinChange,
  countComponents,
  dijkstra,
  isValidParens,
  lcaBinaryTree,
  longestUniqueSubstring,
  LruCache,
  mergeIntervals,
  searchRotated,
  topoSort,
  trapRainWater,
  twoSum,
} from './solutions.mjs';

test('12 verified coding interview solutions pass core and edge assertions', () => {
  assert.deepEqual(twoSum([2, 7, 11, 15], 9), [0, 1]);
  assert.equal(isValidParens('{[]}'), true);
  assert.equal(isValidParens('([)]'), false);
  assert.equal(searchRotated([4, 5, 6, 7, 0, 1, 2], 0), 4);
  assert.deepEqual(mergeIntervals([[1, 3], [2, 6], [8, 10]]), [[1, 6], [8, 10]]);
  assert.equal(longestUniqueSubstring('abcabcbb'), 3);
  const c = new LruCache(2);
  c.put(1, 1); c.put(2, 2); assert.equal(c.get(1), 1); c.put(3, 3); assert.equal(c.get(2), -1);
  assert.deepEqual(topoSort(2, [[1, 0]]), [0, 1]);
  assert.deepEqual(topoSort(2, [[1, 0], [0, 1]]), []);
  assert.deepEqual(dijkstra(3, [[0, 1, 4], [0, 2, 1], [2, 1, 2]], 0), [0, 3, 1]);
  assert.equal(coinChange([1, 2, 5], 11), 3);
  assert.equal(coinChange([2], 3), -1);
  assert.equal(countComponents(5, [[0, 1], [1, 2], [3, 4]]), 2);
  const tree = { val: 3, left: { val: 5, left: { val: 6 }, right: { val: 2 } }, right: { val: 1 } };
  assert.equal(lcaBinaryTree(tree, 5, 1).val, 3);
  assert.equal(trapRainWater([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]), 6);
});
