import type { AiCourse } from './types';

export * from './types';
export { AI_ML_LAB_SPECS } from './labs';
export { AI_LEARNING_PATHS_14 } from './learning-paths';
export { AI_DIAGRAMS_64 } from './diagrams';
export { AI_PROJECTS_29 } from './projects';
export { AI_CASE_STUDIES_20 } from './case-studies';
export { AI_GLOSSARY_40 } from './glossary';

export async function loadAllAiCourses(): Promise<AiCourse[]> {
  const [p1, p2] = await Promise.all([
    import('./courses-part1').then((m) => m.AI_COURSES_PART1),
    import('./courses-part2').then((m) => m.AI_COURSES_PART2),
  ]);
  return [...p1, ...p2];
}
