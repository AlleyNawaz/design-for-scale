import type { EaCourse } from './types';

export * from './types';
export { EA_LAB_SPECS } from './labs';
export { EA_LEARNING_PATHS_10 } from './learning-paths';
export { EA_DIAGRAMS_62 } from './diagrams';
export { EA_PROJECTS_20 } from './projects';
export { EA_CASE_STUDIES_25 } from './case-studies';
export { EA_QUESTIONS_60 } from './questions';
export { EA_GLOSSARY_42 } from './glossary';

export async function loadAllEaCourses(): Promise<EaCourse[]> {
  const [p1, p2] = await Promise.all([
    import('./courses-part1').then((m) => m.EA_COURSES_PART1),
    import('./courses-part2').then((m) => m.EA_COURSES_PART2),
  ]);
  return [...p1, ...p2];
}
