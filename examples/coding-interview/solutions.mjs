export function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i += 1) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}

export function isValidParens(s) {
  const stack = [];
  const pairs = { ')': '(', '}': '{', ']': '[' };
  for (const ch of s) {
    if (ch === '(' || ch === '{' || ch === '[') stack.push(ch);
    else if (stack.pop() !== pairs[ch]) return false;
  }
  return stack.length === 0;
}

export function searchRotated(nums, target) {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

export function mergeIntervals(intervals) {
  if (intervals.length === 0) return [];
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const out = [[sorted[0][0], sorted[0][1]]];
  for (let i = 1; i < sorted.length; i += 1) {
    const prev = out[out.length - 1];
    if (sorted[i][0] <= prev[1]) prev[1] = Math.max(prev[1], sorted[i][1]);
    else out.push([sorted[i][0], sorted[i][1]]);
  }
  return out;
}

export function longestUniqueSubstring(s) {
  const seen = new Map();
  let left = 0;
  let best = 0;
  for (let r = 0; r < s.length; r += 1) {
    if (seen.has(s[r]) && seen.get(s[r]) >= left) left = seen.get(s[r]) + 1;
    seen.set(s[r], r);
    best = Math.max(best, r - left + 1);
  }
  return best;
}

export class LruCache {
  constructor(cap) { this.cap = cap; this.m = new Map(); }
  get(k) {
    if (!this.m.has(k)) return -1;
    const v = this.m.get(k);
    this.m.delete(k);
    this.m.set(k, v);
    return v;
  }
  put(k, v) {
    if (this.m.has(k)) this.m.delete(k);
    else if (this.m.size >= this.cap) this.m.delete(this.m.keys().next().value);
    this.m.set(k, v);
  }
}

export function topoSort(n, prereqs) {
  const adj = Array.from({ length: n }, () => []);
  const deg = Array(n).fill(0);
  for (const [a, b] of prereqs) { adj[b].push(a); deg[a] += 1; }
  const q = [];
  for (let i = 0; i < n; i += 1) if (deg[i] === 0) q.push(i);
  const out = [];
  while (q.length > 0) {
    const u = q.shift();
    out.push(u);
    for (const v of adj[u]) {
      deg[v] -= 1;
      if (deg[v] === 0) q.push(v);
    }
  }
  return out.length === n ? out : [];
}

export function dijkstra(n, edges, src) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) adj[u].push([v, w]);
  const dist = Array(n).fill(Infinity);
  dist[src] = 0;
  const visited = Array(n).fill(false);
  for (let i = 0; i < n; i += 1) {
    let u = -1;
    for (let j = 0; j < n; j += 1) {
      if (!visited[j] && (u === -1 || dist[j] < dist[u])) u = j;
    }
    if (u === -1 || dist[u] === Infinity) break;
    visited[u] = true;
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    }
  }
  return dist;
}

export function coinChange(coins, amount) {
  const dp = Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a += 1) {
    for (const c of coins) if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}

export function countComponents(n, edges) {
  const p = Array.from({ length: n }, (_, i) => i);
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  let comps = n;
  for (const [u, v] of edges) {
    const ru = find(u);
    const rv = find(v);
    if (ru !== rv) { p[ru] = rv; comps -= 1; }
  }
  return comps;
}

export function lcaBinaryTree(root, p, q) {
  if (!root || root.val === p || root.val === q) return root;
  const left = lcaBinaryTree(root.left, p, q);
  const right = lcaBinaryTree(root.right, p, q);
  if (left && right) return root;
  return left ?? right;
}

export function trapRainWater(height) {
  let l = 0;
  let r = height.length - 1;
  let lMax = 0;
  let rMax = 0;
  let total = 0;
  while (l < r) {
    if (height[l] < height[r]) {
      lMax = Math.max(lMax, height[l]);
      total += lMax - height[l];
      l += 1;
    } else {
      rMax = Math.max(rMax, height[r]);
      total += rMax - height[r];
      r -= 1;
    }
  }
  return total;
}
