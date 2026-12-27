import { describe, expect, it } from 'vitest';
import {
  MATH_CHALLENGES,
  MATH_COURSE_MODULES,
  MATH_LABS,
  MATH_PATHS,
  MATHEMATICS_ENGINEERING_SIMULATION_LABEL,
  amortizedAppend,
  bayesTheorem,
  birthdayCollision,
  colorGraph,
  combinations,
  compareGrowth,
  constructProof,
  countCombinatorics,
  describeSample,
  diffieHellmanToy,
  discreteProbability,
  emptyMathematicsEngineeringProgress,
  euclidSteps,
  exploreComplexity,
  exploreGraph,
  explorePredicate,
  factorize,
  floatingPointDemo,
  gaussianSolve,
  gcd,
  gradientDescent,
  hamming74,
  hoareTriple,
  huffmanCodes,
  hypothesisZ,
  inductionSum,
  linearProgram2d,
  markMathLab,
  maxFlowTeaching,
  modularCalc,
  multiplyMatrices,
  operateSets,
  parseCfg,
  permutations,
  rsaToy,
  runDfa,
  runTuring,
  shannonEntropy,
  simplifyBoolean,
  solveRecurrence,
  transformVector,
  traverseGraph,
  treeStats,
  truthTable,
  vennCounts,
} from '@/domain/mathematics-engineering';

describe('mathematics engineering engines', () => {
  it('lists forty laboratories, twenty-two modules, and ten paths', () => {
    expect(MATH_LABS).toHaveLength(40);
    expect(MATH_COURSE_MODULES).toHaveLength(22);
    expect(MATH_PATHS).toHaveLength(10);
    expect(MATH_CHALLENGES).toHaveLength(3);
    expect(MATHEMATICS_ENGINEERING_SIMULATION_LABEL).toMatch(/does not run a computer-algebra system/);
  });

  it('computes set operations, Venn counts, and rejects oversized sets', () => {
    expect(operateSets('a,b,c', 'c,d', 'a,b,c,d,e', 'union').output).toBe('{a, b, c, d}');
    expect(operateSets('a,b,c', 'c,d', 'a,b,c,d,e', 'intersection').output).toBe('{c}');
    expect(operateSets('a,b,c', 'c,d', 'a,b,c,d,e', 'difference').output).toBe('{a, b}');
    expect(vennCounts('a,b,c', 'c,d').output).toBe('only A 2, both 1, only B 1');
    expect(operateSets('a,b,c,d,e,f,g', 'x', 'a', 'power').ok).toBe(false);
    expect(operateSets('', 'a', 'a,b', 'union').output).toBe('{a}');
    expect(operateSets('a', 'b', 'a,b,c', 'complement').output).toBe('{b, c}');
  });

  it('builds truth tables and simplifies De Morgan', () => {
    const table = truthTable('A&B', ['A', 'B']);
    expect(table.ok).toBe(true);
    expect(table.steps).toHaveLength(4);
    expect(table.steps.at(-1)).toMatch(/=> 1/);
    expect(simplifyBoolean('!(A&B)').output).toBe('!A|!B');
    expect(truthTable('A->B', ['A', 'B']).ok).toBe(false);
    expect(explorePredicate('2,4,6', 'forall-even').output).toBe('true');
    expect(explorePredicate('2,3', 'forall-even').output).toBe('false');
    expect(explorePredicate('', 'forall-even').ok).toBe(false);
    expect(constructProof('direct').output).toBe('even + even = even');
    expect(constructProof('counterexample').output).toMatch(/n = 1/);
  });

  it('checks induction, combinatorics, probability, birthday, and Bayes', () => {
    expect(inductionSum(10).output).toBe('55');
    expect(combinations(10, 3)).toBe(120);
    expect(permutations(10, 3)).toBe(720);
    expect(countCombinatorics(10, 4, 'password').output).toBe('10000');
    expect(discreteProbability(1, 6).output).toBe((1 / 6).toFixed(6));
    expect(Number(birthdayCollision(23).output)).toBeCloseTo(0.507297, 5);
    expect(Number(bayesTheorem(0.01, 0.99, 0.05).output)).toBeCloseTo(0.166667, 5);
    expect(bayesTheorem(0, 0, 0).ok).toBe(false);
  });

  it('computes graph properties, traversal, coloring, and teaching max flow', () => {
    expect(exploreGraph('A,B,C,D', 'A-B,B-C,C-A').output).toBe('2 components');
    expect(traverseGraph('A,B,C', 'A-B,B-C', 'A', 'bfs').output).toBe('A -> B -> C');
    expect(colorGraph('A,B,C', 'A-B,B-C,C-A').ok).toBe(true);
    expect(maxFlowTeaching().output).toBe('5');
  });

  it('computes modular arithmetic, factors, Euclid, matrices, and Gaussian elimination', () => {
    expect(gcd(48, 18)).toBe(6);
    expect(euclidSteps(48, 18).output).toBe('6');
    expect(factorize(84).output).toBe('2 * 2 * 3 * 7');
    expect(modularCalc(7, 15, 26, 'mul').output).toBe('1');
    expect(modularCalc(7, 0, 26, 'inv').output).toBe('15');
    expect(modularCalc(6, 0, 26, 'inv').ok).toBe(false);
    expect(multiplyMatrices('1,2;3,4', '5,6;7,8').output).toBe('19,22; 43,50');
    const solved = gaussianSolve('2,1,5;1,3,8');
    expect(solved.ok).toBe(true);
    expect(solved.output).toMatch(/x=1\.4/);
    expect(solved.output).toMatch(/y=2\.2/);
    expect(gaussianSolve('1,1,2;2,2,4').ok).toBe(false);
    expect(transformVector(1, 2, 'rotate90').output).toBe('(-2, 1)');
  });

  it('solves recurrences, growth, amortization, automata, entropy, and codes', () => {
    expect(solveRecurrence('merge', 16).output).toMatch(/64/);
    expect(compareGrowth(16).output).toMatch(/n\^2 = 256/);
    expect(amortizedAppend(8).output).toBe('copies 7, amortized 1.875');
    expect(treeStats('1,2,3,4,5,6,7').output).toBe('nodes 7, height 2');
    expect(runDfa('1010').output).toBe('accept');
    expect(runDfa('111').output).toBe('reject');
    expect(parseCfg('aabb').output).toBe('accept');
    expect(parseCfg('aaab').output).toBe('reject');
    expect(runTuring('101').output).toBe('010');
    expect(exploreComplexity('sat').output).toBe('NP-complete');
    expect(exploreComplexity('sat').steps.join(' ')).toMatch(/unsolved|remains open/);
    expect(shannonEntropy([0.5, 0.5]).output).toBe('1.000000');
    expect(Number(shannonEntropy([0.9, 0.1]).output)).toBeCloseTo(0.468996, 5);
    expect(huffmanCodes('a:5,b:2,c:1,d:1').output).toBe('b=00 c=010 d=011 a=1');
    const corrected = hamming74('1011', 5);
    expect(corrected.ok).toBe(true);
    expect(corrected.output).toBe(hamming74('1011').output);
  });

  it('checks toy RSA, Diffie-Hellman, optimization, floats, stats, and progress', () => {
    expect(rsaToy(65).output).toBe('cipher 2790, recovered 65');
    expect(diffieHellmanToy().output).toBe('shared 2');
    expect(linearProgram2d().output).toBe('max 3x+4y = 19 at (1,4)');
    expect(gradientDescent(4, 0.1, 1).output).toBe('3.200000');
    expect(floatingPointDemo('add').output).toBe(String(0.1 + 0.2));
    expect(floatingPointDemo('add').exact).toBe(false);
    expect(floatingPointDemo('div0').ok).toBe(false);
    expect(describeSample('10,12,11,13,80').steps.join(' ')).toMatch(/median = 12/);
    expect(hypothesisZ(12, 10, 4, 16).output).toBe('2.0000');
    expect(hypothesisZ(12, 10, 0, 16).ok).toBe(false);
    expect(hoareTriple('assign').output).toBe('valid');
    const next = markMathLab(emptyMathematicsEngineeringProgress(), 'set-theory');
    expect(next.completedLabIds).toEqual(['set-theory']);
    expect(markMathLab(next, 'set-theory').completedLabIds).toHaveLength(1);
  });
});
