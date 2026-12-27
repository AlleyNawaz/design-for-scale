export interface CoverageProgram {
  id: string;
  source: string[];
  statements: string[];
  branches: Array<{ id: string; label: string }>;
  conditions: string[];
  functions: string[];
}

export const COVERAGE_SAMPLE: CoverageProgram = {
  id: 'age-gate',
  source: [
    'function classify(age) {',
    '  if (age < 0) return "invalid";',
    '  if (age < 18) return "minor";',
    '  return "adult";',
    '}',
  ],
  statements: ['s-invalid', 's-minor', 's-adult'],
  branches: [
    { id: 'b-neg-true', label: 'age < 0 is true' },
    { id: 'b-neg-false', label: 'age < 0 is false' },
    { id: 'b-minor-true', label: 'age < 18 is true' },
    { id: 'b-minor-false', label: 'age < 18 is false' },
  ],
  conditions: ['age < 0', 'age < 18'],
  functions: ['classify'],
};

export function classifyAgeForCoverage(age: number): { result: string; statements: string[]; branches: string[]; conditions: string[] } {
  if (age < 0) {
    return { result: 'invalid', statements: ['s-invalid'], branches: ['b-neg-true'], conditions: ['age < 0 true'] };
  }
  if (age < 18) {
    return {
      result: 'minor',
      statements: ['s-minor'],
      branches: ['b-neg-false', 'b-minor-true'],
      conditions: ['age < 0 false', 'age < 18 true'],
    };
  }
  return {
    result: 'adult',
    statements: ['s-adult'],
    branches: ['b-neg-false', 'b-minor-false'],
    conditions: ['age < 0 false', 'age < 18 false'],
  };
}

export function measureCoverage(ages: number[]) {
  const statements = new Set<string>();
  const branches = new Set<string>();
  const conditions = new Set<string>();
  const functions = new Set<string>();
  const results = ages.map((age) => {
    const row = classifyAgeForCoverage(age);
    row.statements.forEach((item) => statements.add(item));
    row.branches.forEach((item) => branches.add(item));
    row.conditions.forEach((item) => conditions.add(item));
    functions.add('classify');
    return { age, result: row.result };
  });
  const pct = (hit: number, total: number) => (total === 0 ? 0 : Number(((hit / total) * 100).toFixed(1)));
  return {
    results,
    statementPct: pct(statements.size, COVERAGE_SAMPLE.statements.length),
    branchPct: pct(branches.size, COVERAGE_SAMPLE.branches.length),
    conditionPct: pct(conditions.size, 4),
    functionPct: pct(functions.size, COVERAGE_SAMPLE.functions.length),
    uncoveredStatements: COVERAGE_SAMPLE.statements.filter((item) => !statements.has(item)),
    uncoveredBranches: COVERAGE_SAMPLE.branches.filter((item) => !branches.has(item.id)).map((item) => item.label),
    note: 'Coverage shows what ran. It does not prove the assertions checked the result.',
  };
}
