import { exerciseCompletedForLesson } from './exercises';
import { identifyWeakAreas } from './weak-areas';
import { daysBetween } from './time';
import type { CatalogLesson, LearnerEvidence, RevisionItem } from './types';

const STALE_DAYS = 14;

export function buildRevisionQueue(
  catalog: CatalogLesson[],
  evidence: LearnerEvidence,
  nowIso = new Date().toISOString(),
): RevisionItem[] {
  const published = catalog.filter((lesson) => lesson.published);
  const titles = new Map(published.map((lesson) => [lesson.id, lesson.title]));
  const reviewed = new Map(evidence.revisionMarks.map((mark) => [mark.lessonId, mark.reviewedAt]));
  const items: RevisionItem[] = [];
  const seen = new Set<string>();

  for (const weak of identifyWeakAreas(published, evidence)) {
    seen.add(weak.lessonId);
    items.push({
      lessonId: weak.lessonId,
      title: weak.title,
      source: 'weak_quiz',
      reason: weak.reason,
      reviewedAt: reviewed.get(weak.lessonId) ?? null,
    });
  }

  for (const lesson of published) {
    const record = evidence.progress[lesson.id];
    if (!record?.completed) continue;
    if (!exerciseCompletedForLesson(lesson.id, evidence.completedExercises) && !seen.has(lesson.id)) {
      seen.add(lesson.id);
      items.push({
        lessonId: lesson.id,
        title: lesson.title,
        source: 'incomplete_exercise',
        reason: 'The lesson is complete, but its practice exercise is not marked done.',
        reviewedAt: reviewed.get(lesson.id) ?? null,
      });
    }
  }

  for (const lesson of published) {
    const record = evidence.progress[lesson.id];
    if (!record?.completed || !record.completedAt || seen.has(lesson.id)) continue;
    const age = daysBetween(nowIso, record.completedAt);
    if (age !== null && age >= STALE_DAYS) {
      seen.add(lesson.id);
      items.push({
        lessonId: lesson.id,
        title: titles.get(lesson.id) ?? lesson.id,
        source: 'stale_completion',
        reason: `This lesson was completed ${age} days ago. A short revisit can check whether the ideas still feel clear.`,
        reviewedAt: reviewed.get(lesson.id) ?? null,
      });
    }
  }

  return items.sort((a, b) => {
    const aReviewed = a.reviewedAt ? 1 : 0;
    const bReviewed = b.reviewedAt ? 1 : 0;
    if (aReviewed !== bReviewed) return aReviewed - bReviewed;
    return a.lessonId.localeCompare(b.lessonId);
  });
}
