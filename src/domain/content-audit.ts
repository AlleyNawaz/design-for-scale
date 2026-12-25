import { CASE_STUDIES } from '@/data/curriculum/case-studies';
import { CURRICULUM_DOMAINS } from '@/data/curriculum/domains';
import { INTERVIEW_QUESTIONS } from '@/data/curriculum/interviews';
import { ALL_LESSONS } from '@/data/curriculum/lessons';
import { LAB_CATALOG, LEARNING_PATHS } from '@/data/curriculum/paths';
import { RESOURCE_LIBRARY } from '@/data/curriculum/resources';
import { ALL_ROADMAP_SECTIONS, ALL_ROADMAP_TOPICS } from '@/data/roadmap';
import { CASE_STUDY_CATALOG_40, ROADMAP_RESOURCES_PART24 } from '@/data/roadmap/sections-part3';
import type { Lesson, LessonStatus } from '@/data/curriculum/types';

export interface LessonAuditIssue {
  lessonId: string;
  title: string;
  status: LessonStatus;
  missing: string[];
  quizCount: number;
  interviewCount: number;
  exerciseCount: number;
  referenceCount: number;
}

export interface ContentAuditReport {
  domains: number;
  learningPaths: number;
  lessonsTotal: number;
  lessonsByStatus: Record<LessonStatus, number>;
  lessonsWithDiagram: number;
  lessonsWithExercises: number;
  lessonsWithFullQuiz: number; // >= 5 questions
  lessonsWithFullInterviews: number; // >= 5 prompts
  totalQuizQuestions: number;
  totalLessonInterviewPrompts: number;
  totalExercises: number;
  labsTotal: number;
  presetCaseStudies: number;
  catalogCaseStudies: number;
  mockInterviews: number;
  primaryResources: number;
  part24Resources: number;
  roadmapSections: number;
  roadmapTopics: number;
  issues: LessonAuditIssue[];
}

export function auditLesson(lesson: Lesson): LessonAuditIssue {
  const status: LessonStatus = lesson.status ?? 'draft';
  const missing: string[] = [];

  if (!lesson.diagramId) missing.push('diagram');
  if (!lesson.workedExample) missing.push('worked-example');
  if (!lesson.practicalExample.expectedOutput) missing.push('expected-output');
  if (!lesson.misconceptions || lesson.misconceptions.length < 2) missing.push('misconceptions(<2)');
  if (!lesson.commonMistakes || lesson.commonMistakes.length < 2) missing.push('common-mistakes(<2)');
  if (!lesson.exercises || lesson.exercises.length < 1) missing.push('exercise');
  if (lesson.quiz.length < 5) missing.push(`quiz(${lesson.quiz.length}/5)`);
  if (lesson.interviewQuestions.length < 5) missing.push(`interviews(${lesson.interviewQuestions.length}/5)`);
  if (lesson.references.length < 2) missing.push(`references(${lesson.references.length}/2)`);

  return {
    lessonId: lesson.id,
    title: lesson.title,
    status,
    missing,
    quizCount: lesson.quiz.length,
    interviewCount: lesson.interviewQuestions.length,
    exerciseCount: lesson.exercises?.length ?? 0,
    referenceCount: lesson.references.length,
  };
}

export function runContentAudit(): ContentAuditReport {
  const lessonsByStatus: Record<LessonStatus, number> = {
    draft: 0,
    in_review: 0,
    verified: 0,
    published: 0,
  };

  let lessonsWithDiagram = 0;
  let lessonsWithExercises = 0;
  let lessonsWithFullQuiz = 0;
  let lessonsWithFullInterviews = 0;
  let totalQuizQuestions = 0;
  let totalLessonInterviewPrompts = 0;
  let totalExercises = 0;

  const issues: LessonAuditIssue[] = [];

  for (const lesson of ALL_LESSONS) {
    const issue = auditLesson(lesson);
    lessonsByStatus[issue.status] += 1;
    if (lesson.diagramId) lessonsWithDiagram += 1;
    if (issue.exerciseCount > 0) lessonsWithExercises += 1;
    if (issue.quizCount >= 5) lessonsWithFullQuiz += 1;
    if (issue.interviewCount >= 5) lessonsWithFullInterviews += 1;
    totalQuizQuestions += issue.quizCount;
    totalLessonInterviewPrompts += issue.interviewCount;
    totalExercises += issue.exerciseCount;
    if (issue.missing.length > 0) {
      issues.push(issue);
    }
  }

  return {
    domains: CURRICULUM_DOMAINS.length,
    learningPaths: LEARNING_PATHS.length,
    lessonsTotal: ALL_LESSONS.length,
    lessonsByStatus,
    lessonsWithDiagram,
    lessonsWithExercises,
    lessonsWithFullQuiz,
    lessonsWithFullInterviews,
    totalQuizQuestions,
    totalLessonInterviewPrompts,
    totalExercises,
    labsTotal: LAB_CATALOG.length,
    presetCaseStudies: CASE_STUDIES.length,
    catalogCaseStudies: CASE_STUDY_CATALOG_40.length,
    mockInterviews: INTERVIEW_QUESTIONS.length,
    primaryResources: RESOURCE_LIBRARY.length,
    part24Resources: ROADMAP_RESOURCES_PART24.length,
    roadmapSections: ALL_ROADMAP_SECTIONS.length,
    roadmapTopics: ALL_ROADMAP_TOPICS.length,
    issues,
  };
}
