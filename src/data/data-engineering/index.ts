import type { DeCourse } from './types';

export * from './types';
export { DE_LAB_SPECS } from './labs';
export { DE_DIAGRAMS_36 } from './diagrams';
export { DE_PROJECTS_15 } from './projects';
export { DE_CASE_STUDIES_20 } from './case-studies';
export { DE_GLOSSARY } from './glossary';

export async function loadAllDeCourses(): Promise<DeCourse[]> {
  const [p1, p2] = await Promise.all([
    import('./courses-part1').then((m) => m.DE_COURSES_PART1),
    import('./courses-part2').then((m) => m.DE_COURSES_PART2),
  ]);
  return [...p1, ...p2];
}
