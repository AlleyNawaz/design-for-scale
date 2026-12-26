import type { TestingCourse } from './types';

export * from './types';
export { TESTING_LAB_SPECS } from './labs';
export { TESTING_LEARNING_PATHS_15 } from './learning-paths';
export { TESTING_DIAGRAMS_62 } from './diagrams';
export { TESTING_PROJECTS_27 } from './projects';
export { TESTING_CASE_STUDIES_20 } from './case-studies';
export { TESTING_GLOSSARY_45 } from './glossary';

export async function loadAllTestingCourses(): Promise<TestingCourse[]> {
  const [p1, p2] = await Promise.all([
    import('./courses-part1').then((m) => m.TESTING_COURSES_PART1),
    import('./courses-part2').then((m) => m.TESTING_COURSES_PART2),
  ]);
  return [...p1, ...p2];
}
