import type { SdCaseStudy, SdCourse } from './types';

export * from './types';
export { SD_LAB_SPECS } from './labs';
export { SD_LEARNING_PATHS_12 } from './learning-paths';
export { SD_DIAGRAMS_104 } from './diagrams';
export { SD_CALCULATIONS_22 } from './calculations';
export { SD_LLD_EXERCISES_25 } from './lld-exercises';
export { SD_PROJECTS_20 } from './projects';
export { SD_GLOSSARY } from './glossary';
export { SD_QUESTIONS_120 } from './questions';
export {
  SD_INTERVIEW_STAGES_10,
  SD_RUBRIC_DIMENSIONS_12,
  SD_SIMULATOR_PROMPTS,
} from './interview-methodology';

export async function loadAllSdCourses(): Promise<SdCourse[]> {
  const [p1, p2] = await Promise.all([
    import('./courses-part1').then((m) => m.SD_COURSES_PART1),
    import('./courses-part2').then((m) => m.SD_COURSES_PART2),
  ]);
  return [...p1, ...p2];
}

export async function loadAllSdCaseStudies(): Promise<SdCaseStudy[]> {
  const [p1, p2] = await Promise.all([
    import('./case-studies-part1').then((m) => m.SD_CASE_STUDIES_PART1),
    import('./case-studies-part2').then((m) => m.SD_CASE_STUDIES_PART2),
  ]);
  return [...p1, ...p2];
}
