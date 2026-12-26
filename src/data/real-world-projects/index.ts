import type { RweProjectSpec } from './types';

export * from './types';
export { RWE_IMPLEMENTATION_LABS_24 } from './implementation-labs';
export { RWE_SCENARIOS_12 } from './scenarios';
export { RWE_FLAGSHIP_STAGES_10 } from './flagship-capstone';
export { RWE_RUBRIC_15 } from './assessment-rubric';
export { RWE_QUESTIONS_96 } from './questions';

export async function loadAllRweProjects(): Promise<RweProjectSpec[]> {
  const [p1, p2] = await Promise.all([
    import('./projects-part1').then((m) => m.RWE_PROJECTS_PART1),
    import('./projects-part2').then((m) => m.RWE_PROJECTS_PART2),
  ]);
  return [...p1, ...p2];
}
