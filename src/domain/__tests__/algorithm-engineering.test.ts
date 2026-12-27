import { describe, expect, it } from 'vitest';
import {
  analyticalSortModel,
  analyzeSnippet,
  avlInorder,
  avlInsert,
  avlIsBalanced,
  bellmanFord,
  bfs,
  binarySearch,
  bstDelete,
  bstInorder,
  bstInsert,
  bstSearch,
  btreeInsert,
  btreeKeys,
  btreeSearch,
  createBTree,
  dfs,
  dijkstra,
  editDistance,
  evaluate3Sat,
  fibonacciBottomUp,
  fibonacciTopDown,
  generateSortInput,
  hasDirectedCycle,
  insertionSortTrace,
  isVertexCover,
  kmpMatch,
  knapsack01,
  kruskal,
  linearSearch,
  longestCommonSubsequence,
  lowerBound,
  mergeSortTrace,
  MinHeap,
  naiveMatch,
  parseGraphEdges,
  prefixFunction,
  prim,
  reconstructPath,
  randomizedQuickSort,
  rbInorder,
  rbInsert,
  rbValid,
  reservoirSample,
  SegmentTree,
  sortTrace,
  TeachingHashTable,
  TeachingTrie,
  topologicalSort,
  UnionFind,
  upperBound,
  type AvlNode,
  type BstNode,
  type RbNode,
  type TeachingGraph,
} from '@/domain/algorithm-engineering';

describe('algorithm engineering engines', () => {
  it('sorts with the documented algorithms and records comparisons', () => {
    const input = [5, 1, 4, 2, 8];
    for (const algorithm of ['insertion', 'merge', 'quick', 'heap', 'counting'] as const) {
      const trace = sortTrace(algorithm, input);
      expect(trace.output).toEqual([1, 2, 4, 5, 8]);
      expect(trace.steps.length).toBeGreaterThan(1);
    }
    expect(insertionSortTrace([1, 2, 3]).comparisons).toBe(2);
    expect(mergeSortTrace([3, 1, 2]).output).toEqual([1, 2, 3]);
    expect(() => sortTrace('counting', [-1, 2])).toThrow(/Counting sort/);
  });

  it('searches linear, binary, and bound variants including missing values', () => {
    const values = [2, 4, 4, 7, 9];
    expect(linearSearch(values, 7).index).toBe(3);
    expect(linearSearch(values, 5).index).toBe(-1);
    expect(binarySearch(values, 4).index).toBeGreaterThanOrEqual(1);
    expect(binarySearch(values, 8).index).toBe(-1);
    expect(lowerBound(values, 4)).toBe(1);
    expect(upperBound(values, 4)).toBe(3);
    expect(lowerBound(values, 10)).toBe(5);
    expect(() => binarySearch([3, 1], 1)).toThrow(/sorted/);
    expect(binarySearch([], 1).index).toBe(-1);
  });

  it('handles hash collisions, updates, and both collision strategies', () => {
    const chaining = new TeachingHashTable('chaining', 3);
    chaining.set('ab', '1');
    chaining.set('ba', '2');
    expect(chaining.get('ab')).toBe('1');
    expect(chaining.get('ba')).toBe('2');
    chaining.set('ab', '9');
    expect(chaining.get('ab')).toBe('9');
    const probing = new TeachingHashTable('linear', 3);
    probing.set('ab', '1');
    probing.set('ba', '2');
    expect(probing.get('ba')).toBe('2');
    expect(probing.get('missing')).toBeUndefined();
  });

  it('inserts, searches, deletes, and balances trees', () => {
    let bst: BstNode | null = null;
    for (const key of [5, 2, 8, 1, 3]) bst = bstInsert(bst, key);
    expect(bstSearch(bst, 3)).toBe(true);
    bst = bstDelete(bst, 2);
    expect(bstInorder(bst)).toEqual([1, 3, 5, 8]);
    expect(bstSearch(bst, 2)).toBe(false);

    let avl: AvlNode | null = null;
    for (const key of [30, 20, 10]) avl = avlInsert(avl, key);
    expect(avl?.key).toBe(20);
    expect(avlIsBalanced(avl)).toBe(true);
    expect(avlInorder(avl)).toEqual([10, 20, 30]);

    let rb: RbNode | null = null;
    for (const key of [10, 20, 30, 15, 25, 5]) rb = rbInsert(rb, key);
    expect(rbInorder(rb)).toEqual([5, 10, 15, 20, 25, 30]);
    expect(rbValid(rb)).toBe(true);
  });

  it('keeps heap, trie, segment tree, union-find, and B-tree invariants', () => {
    const heap = new MinHeap();
    for (const value of [5, 1, 4, 1, 3]) heap.push(value);
    expect(heap.isHeap()).toBe(true);
    expect(heap.pop()).toBe(1);
    expect(heap.pop()).toBe(1);
    expect(heap.isHeap()).toBe(true);
    expect(new MinHeap().pop()).toBeUndefined();

    const trie = new TeachingTrie();
    trie.insert('cat');
    trie.insert('car');
    trie.insert('dog');
    expect(trie.search('cat')).toBe(true);
    expect(trie.search('ca')).toBe(false);
    expect(trie.startsWith('ca')).toBe(true);
    expect(trie.autocomplete('ca')).toEqual(['car', 'cat']);

    const tree = new SegmentTree([1, 3, 5, 7]);
    expect(tree.query(1, 2)).toBe(8);
    tree.update(1, 10);
    expect(tree.query(1, 2)).toBe(15);
    expect(() => tree.query(2, 1)).toThrow(/range/);

    const uf = new UnionFind(5);
    expect(uf.union(0, 1)).toBe(true);
    expect(uf.union(1, 2)).toBe(true);
    expect(uf.connected(0, 2)).toBe(true);
    expect(uf.connected(0, 3)).toBe(false);
    expect(uf.union(0, 2)).toBe(false);

    let btree = createBTree();
    for (const key of [10, 20, 5, 6, 12, 30, 7, 17]) btree = btreeInsert(btree, key);
    expect(btreeSearch(btree, 12)).toBe(true);
    expect(btreeSearch(btree, 99)).toBe(false);
    expect(btreeKeys(btree)).toEqual([5, 6, 7, 10, 12, 17, 20, 30]);
  });

  it('fills DP tables and reconstructs knapsack and LCS solutions', () => {
    const knapsack = knapsack01([2, 3, 4], [3, 4, 5], 5);
    expect(knapsack.value).toBe(7);
    expect(knapsack.reconstruction.length).toBeGreaterThan(0);
    const lcs = longestCommonSubsequence('ABCB', 'BDCAB');
    expect(lcs.value).toBe(3);
    expect(lcs.reconstruction.join('')).toHaveLength(3);
    expect(editDistance('kitten', 'sitting').value).toBe(3);
    expect(fibonacciBottomUp(6)).toEqual([0, 1, 1, 2, 3, 5, 8]);
    expect(knapsack01([], [], 0).value).toBe(0);
    expect(fibonacciTopDown(6).value).toBe(8);
    expect(fibonacciTopDown(6).cache[6]).toBe(8);
  });

  it('runs graph algorithms and refuses invalid shortest-path conditions', () => {
    const undirected: TeachingGraph = {
      nodeCount: 4,
      directed: false,
      edges: [
        { from: 0, to: 1, weight: 1 },
        { from: 1, to: 2, weight: 2 },
        { from: 0, to: 2, weight: 4 },
      ],
    };
    const walk = bfs(undirected, 0);
    expect(walk.distances[2]).toBe(1);
    expect(walk.distances[3]).toBeNull();
    expect(dfs(undirected, 0).order[0]).toBe(0);
    expect(dijkstra(undirected, 0).distances[2]).toBe(3);
    expect(reconstructPath(dijkstra(undirected, 0).predecessors, 0, 2)).toEqual([0, 1, 2]);
    expect(parseGraphEdges('0-1:1, 1-2:2', 3)).toEqual([
      { from: 0, to: 1, weight: 1 },
      { from: 1, to: 2, weight: 2 },
    ]);
    expect(() => parseGraphEdges('0-9:1', 3)).toThrow(/endpoints/);

    const negative: TeachingGraph = {
      nodeCount: 3,
      directed: true,
      edges: [
        { from: 0, to: 1, weight: 4 },
        { from: 0, to: 2, weight: 5 },
        { from: 1, to: 2, weight: -2 },
      ],
    };
    expect(dijkstra(negative, 0).ok).toBe(false);
    expect(bellmanFord(negative, 0).distances[2]).toBe(2);

    const cycle: TeachingGraph = {
      nodeCount: 3,
      directed: true,
      edges: [
        { from: 0, to: 1, weight: 1 },
        { from: 1, to: 2, weight: -3 },
        { from: 2, to: 0, weight: 1 },
      ],
    };
    expect(bellmanFord(cycle, 0).ok).toBe(false);
    expect(hasDirectedCycle(cycle)).toBe(true);

    const dag: TeachingGraph = {
      nodeCount: 3,
      directed: true,
      edges: [
        { from: 0, to: 1, weight: 1 },
        { from: 0, to: 2, weight: 1 },
        { from: 1, to: 2, weight: 1 },
      ],
    };
    expect(topologicalSort(dag).ok).toBe(true);
    expect(topologicalSort(cycle).ok).toBe(false);

    const mstGraph: TeachingGraph = {
      nodeCount: 4,
      directed: false,
      edges: [
        { from: 0, to: 1, weight: 1 },
        { from: 1, to: 2, weight: 2 },
        { from: 0, to: 2, weight: 4 },
        { from: 2, to: 3, weight: 3 },
      ],
    };
    expect(kruskal(mstGraph).result).toBe(6);
    expect(prim(mstGraph).result).toBe(6);
    const disconnected: TeachingGraph = {
      nodeCount: 3,
      directed: false,
      edges: [{ from: 0, to: 1, weight: 1 }],
    };
    expect(kruskal(disconnected).ok).toBe(false);
  });

  it('matches strings with naive search and KMP, including overlaps', () => {
    expect(prefixFunction('ababaca')).toEqual([0, 0, 1, 2, 3, 0, 1]);
    expect(naiveMatch('aaaa', 'aa').indexes).toEqual([0, 1, 2]);
    expect(kmpMatch('aaaa', 'aa').indexes).toEqual([0, 1, 2]);
    expect(kmpMatch('abc', 'z').indexes).toEqual([]);
    expect(kmpMatch('ABABCABAB', 'ABAB').indexes).toEqual([0, 5]);
  });

  it('reproduces randomized results from a documented seed', () => {
    const first = randomizedQuickSort([5, 1, 4, 2, 8, 3], 7);
    const second = randomizedQuickSort([5, 1, 4, 2, 8, 3], 7);
    expect(first.output).toEqual([1, 2, 3, 4, 5, 8]);
    expect(first.pivots).toEqual(second.pivots);
    expect(reservoirSample([1, 2, 3, 4, 5, 6], 3, 11).sample).toEqual(reservoirSample([1, 2, 3, 4, 5, 6], 3, 11).sample);
    expect(generateSortInput(5, 7)).toEqual(generateSortInput(5, 7));
    expect(generateSortInput(5, 7)).toHaveLength(5);
  });

  it('analyzes documented snippets, checks tiny certificates, and keeps performance models analytical', () => {
    const analyzed = analyzeSnippet('nested-loops');
    expect(analyzed.ok).toBe(true);
    if (analyzed.ok) expect(analyzed.snippet.time).toBe('Theta(n^2)');
    expect(analyzeSnippet('learner-code').ok).toBe(false);
    expect(
      evaluate3Sat(
        [{ literals: [{ variable: 'a', negated: false }, { variable: 'b', negated: true }, { variable: 'c', negated: false }] }],
        { a: false, b: false, c: false },
      ).ok,
    ).toBe(true);
    expect(isVertexCover(3, [[0, 1], [1, 2]], [1])).toBe(true);
    expect(isVertexCover(3, [[0, 1], [1, 2]], [0])).toBe(false);
    const model = analyticalSortModel(8);
    expect(model.insertionWorstComparisons).toBe(28);
    expect(model.label).toMatch(/not measured runtimes/);
  });
});
