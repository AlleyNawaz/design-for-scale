import type { CyberCourse } from './types';

export * from './types';
export { CYBER_LAB_SPECS } from './labs';
export { CYBER_DIAGRAMS_34 } from './diagrams';
export { CYBER_PROJECTS_15 } from './projects';
export { CYBER_CASE_STUDIES_20 } from './case-studies';
export { CYBER_GLOSSARY } from './glossary';

export async function loadAllCyberCourses(): Promise<CyberCourse[]> {
  const [p1, p2, p3, p4] = await Promise.all([
    import('./courses-part1').then((m) => m.CYBER_COURSES_PART1),
    import('./courses-part2').then((m) => m.CYBER_COURSES_PART2),
    import('./courses-part3').then((m) => m.CYBER_COURSES_PART3),
    import('./courses-part4').then((m) => m.CYBER_COURSES_PART4),
  ]);
  return [...p1, ...p2, ...p3, ...p4];
}
