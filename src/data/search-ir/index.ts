import type { SearchIrCourse } from './types';

export * from './types';
export { SEARCH_IR_LAB_SPECS } from './labs';
export { SEARCH_IR_DIAGRAMS_42 } from './diagrams';
export { SEARCH_IR_PROJECTS_18 } from './projects';
export { SEARCH_IR_CASE_STUDIES_20 } from './case-studies';
export { SEARCH_IR_GLOSSARY } from './glossary';

export async function loadAllSearchIrCourses(): Promise<SearchIrCourse[]> {
  const [p1, p2] = await Promise.all([
    import('./courses-part1').then((m) => m.SEARCH_IR_COURSES_PART1),
    import('./courses-part2').then((m) => m.SEARCH_IR_COURSES_PART2),
  ]);
  return [...p1, ...p2];
}
