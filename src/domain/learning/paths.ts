import { getPathById, pathLessonIds, publishedCatalogCourses } from './catalog';
import { isCourseComplete, lastAccessedLesson } from './progress-engine';
import type { CatalogLesson, LearnerEvidence, PathProgress } from './types';

export function calculatePathProgress(
  pathId: string,
  catalog: CatalogLesson[],
  evidence: LearnerEvidence,
): PathProgress {
  const path = getPathById(pathId);
  const publishedLessonIds = pathLessonIds(path, catalog);
  const completedCount = publishedLessonIds.filter((id) => evidence.progress[id]?.completed).length;
  const courses = publishedCatalogCourses();
  const unmetPrerequisiteCourseIds = path.courseIds.flatMap((courseId) => {
    const course = courses.find((item) => item.courseId === courseId);
    if (!course) return [];
    return course.prerequisites.filter((prereqId) => {
      const prereq = courses.find((item) => item.courseId === prereqId);
      return prereq ? !isCourseComplete(prereq, catalog, evidence.progress) : false;
    });
  });

  const last = lastAccessedLesson(catalog, evidence.progress);
  const nextIncomplete = publishedLessonIds.find((id) => !evidence.progress[id]?.completed) ?? null;
  const resumeId =
    last && publishedLessonIds.includes(last.lessonId) && !last.completed ? last.lessonId : nextIncomplete;

  return {
    pathId: path.id,
    title: path.title,
    publishedLessonIds,
    completedCount,
    percent:
      publishedLessonIds.length === 0
        ? 0
        : Math.round((completedCount / publishedLessonIds.length) * 1000) / 10,
    nextLessonId: resumeId,
    unmetPrerequisiteCourseIds: [...new Set(unmetPrerequisiteCourseIds)],
  };
}

export function firstIncompletePrerequisiteLesson(
  courseId: string,
  catalog: CatalogLesson[],
  evidence: LearnerEvidence,
): string | null {
  const courses = publishedCatalogCourses();
  const course = courses.find((item) => item.courseId === courseId);
  if (!course) return null;
  for (const prereqId of course.prerequisites) {
    const prereq = courses.find((item) => item.courseId === prereqId);
    if (!prereq || isCourseComplete(prereq, catalog, evidence.progress)) continue;
    const next = prereq.lessonIds.find((lessonId) => catalog.some((lesson) => lesson.id === lessonId) && !evidence.progress[lessonId]?.completed);
    if (next) return next;
  }
  return null;
}
