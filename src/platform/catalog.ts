import { CURRICULUM_GLOSSARY } from '@/data/curriculum/glossary';
import { PUBLISHED_ENGINEERING_CASES, getPublishedEngineeringCase } from '@/data/engineering-cases';
import { PUBLISHED_LESSON_SEARCH_INDEX } from '@/data/lessons-v2/published-search-index';
import { STRUCTURED_COURSES, loadStructuredLessonById } from '@/data/lessons-v2';
import { ALL_ROADMAP_TOPICS } from '@/data/roadmap';
import { PUBLISHED_STUDIO_PROJECTS, getPublishedStudioProject } from '@/data/studio-projects';
import { STRUCTURED_LEARNING_PATHS } from '@/domain/learning/catalog';
import type { EngineeringCaseStudy } from '@/domain/engineering-case';
import type { LessonV2 } from '@/domain/lesson-v2-schema';
import type { StudioProject } from '@/domain/studio-project';

const publishedLessonIds = new Set(PUBLISHED_LESSON_SEARCH_INDEX.map((lesson) => lesson.id));

export function listPublishedLessons() {
  return PUBLISHED_LESSON_SEARCH_INDEX.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    summary: lesson.summary,
    difficulty: lesson.difficulty,
    tags: lesson.tags,
    courseId: lesson.courseId,
  }));
}

export function toPublicLesson(lesson: LessonV2) {
  return {
    id: lesson.id,
    title: lesson.title,
    summary: lesson.summary,
    difficulty: lesson.difficulty,
    courseId: lesson.courseId,
    tags: lesson.tags,
    estimatedMinutes: lesson.estimatedMinutes,
    prerequisites: lesson.prerequisites,
    learningObjectives: lesson.learningObjectives,
    whyItMatters: lesson.whyItMatters,
    coreExplanation: {
      intuition: lesson.coreExplanation.intuition,
      definition: lesson.coreExplanation.definition,
      keyTerms: lesson.coreExplanation.keyTerms,
    },
    quiz: lesson.quiz.map((item) => ({
      id: item.id,
      question: item.question,
      options: item.options,
    })),
    furtherLearning: lesson.furtherLearning,
  };
}

export async function getPublicLesson(id: string) {
  if (!publishedLessonIds.has(id)) return undefined;
  const lesson = await loadStructuredLessonById(id);
  if (!lesson || lesson.status !== 'published') return undefined;
  return toPublicLesson(lesson);
}

export function listCourses() {
  return STRUCTURED_COURSES.filter((course) =>
    course.lessonIds.some((lessonId) => publishedLessonIds.has(lessonId)),
  ).map((course) => ({
    courseId: course.courseId,
    domainId: course.domainId,
    title: course.title,
    summary: course.summary,
    difficulty: course.difficulty,
    publishedLessonIds: course.lessonIds.filter((lessonId) => publishedLessonIds.has(lessonId)),
  }));
}

export function listPaths() {
  return STRUCTURED_LEARNING_PATHS.map((path) => ({
    id: path.id,
    title: path.title,
    objective: path.objective,
    audience: path.audience,
    courseIds: path.courseIds,
    checkpoints: (path.checkpoints ?? []).filter((lessonId) => publishedLessonIds.has(lessonId)),
  }));
}

export function getPath(id: string) {
  return listPaths().find((path) => path.id === id);
}

export function listTopics() {
  return ALL_ROADMAP_TOPICS.map((topic) => ({
    id: topic.id,
    title: topic.title,
    sectionNumber: topic.sectionNumber,
    subsectionTitle: topic.subsectionTitle,
    difficulty: topic.difficulty,
    lessonId: topic.lessonId ?? null,
  }));
}

export function toPublicCaseSummary(study: EngineeringCaseStudy) {
  return {
    id: study.id,
    title: study.title,
    shortDescription: study.shortDescription,
    domain: study.domain,
    difficulty: study.difficulty,
    evidenceClass: study.evidenceClass,
    estimatedReadingMinutes: study.estimatedReadingMinutes,
    technicalConcepts: study.technicalConcepts,
  };
}

export function toPublicCase(study: EngineeringCaseStudy) {
  return {
    ...toPublicCaseSummary(study),
    learningObjectives: study.learningObjectives,
    prerequisites: study.prerequisites,
    problemBackground: study.problemBackground,
    requirements: study.requirements,
    architecture: study.architecture,
    sources: study.sources.map((source) => ({
      id: source.id,
      title: source.title,
      publisher: source.publisher,
      url: source.url,
      publicationDate: source.publicationDate ?? null,
    })),
    assessmentQuestions: study.assessmentQuestions.map((item) => ({
      id: item.id,
      question: item.question,
      options: item.options,
    })),
  };
}

export function listPublishedCases() {
  return PUBLISHED_ENGINEERING_CASES.map(toPublicCaseSummary);
}

export function getPublicCase(id: string) {
  const study = getPublishedEngineeringCase(id);
  return study ? toPublicCase(study) : undefined;
}

export function toPublicProjectSummary(project: StudioProject) {
  return {
    id: project.id,
    title: project.title,
    shortDescription: project.shortDescription,
    category: project.category,
    projectType: project.projectType,
    difficulty: project.difficulty,
    estimatedHours: project.estimatedHours,
    technologies: project.technologies,
  };
}

export function toPublicProject(project: StudioProject) {
  return {
    ...toPublicProjectSummary(project),
    learningObjectives: project.learningObjectives,
    prerequisites: project.prerequisites,
    problem: project.problem,
    whyItMatters: project.whyItMatters,
    relatedLessonIds: project.relatedLessonIds.filter((lessonId) => publishedLessonIds.has(lessonId)),
    relatedCaseIds: project.relatedCaseIds,
  };
}

export function listPublishedProjects() {
  return PUBLISHED_STUDIO_PROJECTS.map(toPublicProjectSummary);
}

export function getPublicProject(id: string) {
  const project = getPublishedStudioProject(id);
  return project ? toPublicProject(project) : undefined;
}

export function listGlossary() {
  return CURRICULUM_GLOSSARY.map((entry) => ({
    term: entry.term,
    definition: entry.definition,
    explanation: entry.explanation,
    example: entry.example,
    related: entry.related,
    lessonIds: entry.lessonIds.filter((lessonId) => publishedLessonIds.has(lessonId)),
  }));
}

export function curriculumOverview() {
  return {
    publishedLessonCount: PUBLISHED_LESSON_SEARCH_INDEX.length,
    courseCount: listCourses().length,
    pathCount: STRUCTURED_LEARNING_PATHS.length,
    caseCount: PUBLISHED_ENGINEERING_CASES.length,
    projectCount: PUBLISHED_STUDIO_PROJECTS.length,
    topicCount: ALL_ROADMAP_TOPICS.length,
    glossaryCount: CURRICULUM_GLOSSARY.length,
    unpublishedLessonIdsExcluded: true,
  };
}

export function isPublishedLessonId(id: string): boolean {
  return publishedLessonIds.has(id);
}
