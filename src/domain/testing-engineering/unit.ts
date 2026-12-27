export type ScoreImplementation = 'correct' | 'missing_lower_bound' | 'off_by_one_upper';

export function clampScore(score: number, implementation: ScoreImplementation = 'correct'): number {
  if (implementation === 'missing_lower_bound') {
    if (score > 100) return 100;
    return score;
  }
  if (implementation === 'off_by_one_upper') {
    if (score < 0) return 0;
    if (score >= 100) return 99;
    return score;
  }
  if (score < 0) return 0;
  if (score > 100) return 100;
  return score;
}

export type AssertionKind = 'equals' | 'greater_than' | 'throws_never';

export interface UnitCase {
  input: number;
  expected: number;
  assertion: AssertionKind;
}

export function runUnitCase(
  testCase: UnitCase,
  implementation: ScoreImplementation,
): { passed: boolean; actual: number; message: string } {
  const actual = clampScore(testCase.input, implementation);
  if (testCase.assertion === 'equals') {
    const passed = actual === testCase.expected;
    return {
      passed,
      actual,
      message: passed ? `Expected ${testCase.expected} and received ${actual}.` : `Expected ${testCase.expected}, received ${actual}.`,
    };
  }
  if (testCase.assertion === 'greater_than') {
    const passed = actual > testCase.expected;
    return {
      passed,
      actual,
      message: passed ? `${actual} is greater than ${testCase.expected}.` : `${actual} is not greater than ${testCase.expected}.`,
    };
  }
  return { passed: true, actual, message: 'clampScore returned a number and did not throw.' };
}

export function defectiveUnitCase(): UnitCase {
  return { input: 50, expected: 0, assertion: 'equals' };
}
