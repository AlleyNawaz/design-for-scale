import type {
  CatalogCourse,
  CatalogLesson,
  CourseProgress,
  CurriculumProgress,
  LearnerEvidence,
  LessonProgressEvidence,
} from './types';

export function uniquePublishedLessons(catalog: CatalogLesson[]): CatalogLesson[] {
  const seen = new Set<string>();
  const published: CatalogLesson[] = [];
  for (const lesson of catalog) {
    if (!lesson.published) continue;
    if (seen.has(lesson.id)) continue;
    seen.add(lesson.id);
    published.push(lesson);
  }
  return published;
}

function recordFor(
  progress: Record<string, LessonProgressEvidence>,
  lessonId: string,
): LessonProgressEvidence | undefined {
  return progress[lessonId];
}

export function lessonState(
  lessonId: string,
  progress: Record<string, LessonProgressEvidence>,
): 'completed' | 'in_progress' | 'not_started' {
  const record = recordFor(progress, lessonId);
  if (!record) return 'not_started';
  if (record.completed) return 'completed';
  if (record.lastViewedAt) return 'in_progress';
  return 'not_started';
}

/**
 * Curriculum percent uses published lessons only.
 * Unknown or unpublished progress records are ignored.
 */
export function calculateCurriculumProgress(
  catalog: CatalogLesson[],
  progress: Record<string, LessonProgressEvidence>,
): CurriculumProgress {
  const published = uniquePublishedLessons(catalog);
  let completedCount = 0;
  let inProgressCount = 0;
  for (const lesson of published) {
    const state = lessonState(lesson.id, progress);
    if (state === 'completed') completedCount += 1;
    else if (state === 'in_progress') inProgressCount += 1;
  }
  const publishedCount = published.length;
  const notStartedCount = publishedCount - completedCount - inProgressCount;
  const percent = publishedCount === 0 ? 0 : Math.round((completedCount / publishedCount) * 1000) / 10;
  return { publishedCount, completedCount, inProgressCount, notStartedCount, percent };
}

export function calculateCourseProgress(
  courses: CatalogCourse[],
  catalog: CatalogLesson[],
  progress: Record<string, LessonProgressEvidence>,
): CourseProgress[] {
  const published = uniquePublishedLessons(catalog);
  const publishedIds = new Set(published.map((lesson) => lesson.id));
  return courses.map((course) => {
    const lessonIds = course.lessonIds.filter((id) => publishedIds.has(id));
    let completedCount = 0;
    let inProgressCount = 0;
    for (const lessonId of lessonIds) {
      const state = lessonState(lessonId, progress);
      if (state === 'completed') completedCount += 1;
      else if (state === 'in_progress') inProgressCount += 1;
    }
    const publishedCount = lessonIds.length;
    return {
      courseId: course.courseId,
      title: course.title,
      publishedCount,
      completedCount,
      inProgressCount,
      percent: publishedCount === 0 ? 0 : Math.round((completedCount / publishedCount) * 1000) / 10,
    };
  });
}

export function lastAccessedLesson(
  catalog: CatalogLesson[],
  progress: Record<string, LessonProgressEvidence>,
): LessonProgressEvidence | null {
  const publishedIds = new Set(uniquePublishedLessons(catalog).map((lesson) => lesson.id));
  const records = Object.values(progress)
    .filter((record) => publishedIds.has(record.lessonId) && record.lastViewedAt)
    .sort((a, b) => b.lastViewedAt.localeCompare(a.lastViewedAt));
  return records[0] ?? null;
}

export function recentActivityLessons(
  catalog: CatalogLesson[],
  progress: Record<string, LessonProgressEvidence>,
  limit = 6,
): LessonProgressEvidence[] {
  const publishedIds = new Set(uniquePublishedLessons(catalog).map((lesson) => lesson.id));
  return Object.values(progress)
    .filter((record) => publishedIds.has(record.lessonId) && record.lastViewedAt)
    .sort((a, b) => b.lastViewedAt.localeCompare(a.lastViewedAt))
    .slice(0, limit);
}

export function isCourseComplete(
  course: CatalogCourse,
  catalog: CatalogLesson[],
  progress: Record<string, LessonProgressEvidence>,
): boolean {
  const publishedIds = new Set(uniquePublishedLessons(catalog).map((lesson) => lesson.id));
  const lessonIds = course.lessonIds.filter((id) => publishedIds.has(id));
  if (lessonIds.length === 0) return false;
  return lessonIds.every((id) => progress[id]?.completed);
}

export function emptyLearnerEvidence(): LearnerEvidence {
  return {
    progress: {},
    quizAttempts: [],
    completedExercises: [],
    activityLog: [],
    goals: [],
    revisionMarks: [],
    qualifyingDays: [],
    preferences: {
      displayName: null,
      sessionTrackingEnabled: false,
      showAnalytics: true,
    },
    studySessions: [],
    activeStructuredPathId: 'path-foundations',
  };
}
