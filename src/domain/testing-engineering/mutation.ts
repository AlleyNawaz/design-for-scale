import { computeMutationScore } from '@/domain/testing-sim-engines';

export type MutantId = 'original' | 'gte_to_gt' | 'drop_validation' | 'flip_return' | 'reverse_condition' | 'drop_error_check';

export function shippingAllowed(total: number, paid: boolean, mutant: MutantId = 'original'): boolean {
  if (mutant === 'drop_validation' || mutant === 'drop_error_check') {
    return paid;
  }
  if (!paid) return false;
  if (total < 0) return false;
  if (mutant === 'gte_to_gt') return total > 10;
  if (mutant === 'flip_return') return total < 10;
  if (mutant === 'reverse_condition') return !(total >= 10);
  return total >= 10;
}

export interface MutationCase {
  total: number;
  paid: boolean;
  expected: boolean;
}

export const DEFAULT_MUTATION_SUITE: MutationCase[] = [
  { total: 10, paid: true, expected: true },
  { total: 9, paid: true, expected: false },
  { total: 12, paid: false, expected: false },
];

export const WEAK_MUTATION_SUITE: MutationCase[] = [{ total: 12, paid: true, expected: true }];

export function runMutationLab(suite: MutationCase[]) {
  const mutants: MutantId[] = ['gte_to_gt', 'drop_validation', 'flip_return', 'reverse_condition', 'drop_error_check'];
  const rows = mutants.map((mutant) => {
    const killed = suite.some((testCase) => shippingAllowed(testCase.total, testCase.paid, mutant) !== testCase.expected);
    return { mutant, killed };
  });
  const killed = rows.filter((row) => row.killed).length;
  const survived = rows.length - killed;
  return {
    rows,
    ...computeMutationScore(killed, survived),
  };
}
