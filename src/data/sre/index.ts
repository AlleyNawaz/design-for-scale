import type { SreCourse } from './types';

export * from './types';
export { SRE_LAB_SPECS } from './labs';
export { SRE_DIAGRAMS_33 } from './diagrams';
export { SRE_PROJECTS_15 } from './projects';
export { SRE_CASE_STUDIES_20 } from './case-studies';
export { SRE_GLOSSARY } from './glossary';

export async function loadAllSreCourses(): Promise<SreCourse[]> {
  const [p1, p2] = await Promise.all([
    import('./courses-part1').then((m) => m.SRE_COURSES_PART1),
    import('./courses-part2').then((m) => m.SRE_COURSES_PART2),
  ]);
  return [...p1, ...p2];
}
