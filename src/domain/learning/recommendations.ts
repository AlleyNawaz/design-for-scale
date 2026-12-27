import { getPathById, pathLessonIds } from './catalog';
import { exerciseCompletedForLesson } from './exercises';
import { lastAccessedLesson } from './progress-engine';
import { firstIncompletePrerequisiteLesson } from './paths';
import { identifyWeakAreas } from './weak-areas';
import type { CatalogLesson, LearnerEvidence, Recommendation } from './types';

function lessonTitle(catalog: CatalogLesson[], lessonId: string): string {
  return catalog.find((lesson) => lesson.id === lessonId)?.title ?? lessonId;
}

function available(catalog: CatalogLesson[], lessonId: string | null | undefined): lessonId is string {
  return Boolean(lessonId && catalog.some((lesson) => lesson.id === lessonId && lesson.published));
}

function unmetLessonPrerequisite(
  catalog: CatalogLesson[],
  evidence: LearnerEvidence,
  lessonId: string,
): string | null {
  const lesson = catalog.find((item) => item.id === lessonId);
  if (!lesson) return null;
  for (const prereqId of lesson.prerequisites) {
    if (!available(catalog, prereqId)) continue;
    if (!evidence.progress[prereqId]?.completed) return prereqId;
  }
  return null;
}

export function recommendNextStep(catalog: CatalogLesson[], evidence: LearnerEvidence): Recommendation | null {
  const published = catalog.filter((lesson) => lesson.published);
  if (published.length === 0) return null;

  const last = lastAccessedLesson(published, evidence.progress);
  if (last && !last.completed && available(published, last.lessonId)) {
    const prereq = unmetLessonPrerequisite(published, evidence, last.lessonId);
    if (prereq) {
      return {
        id: `prereq-${prereq}`,
        kind: 'complete_prerequisite',
        lessonId: prereq,
        title: lessonTitle(published, prereq),
        actionLabel: 'Complete prerequisite',
        reason: `${lessonTitle(published, last.lessonId)} lists this lesson as a prerequisite that is not finished yet.`,
        evidence: `${lessonTitle(published, last.lessonId)} was opened, and ${lessonTitle(published, prereq)} is still incomplete.`,
        gain: 'You will have the background this lesson expects before continuing.',
      };
    }
    return {
      id: `continue-${last.lessonId}`,
      kind: 'continue_lesson',
      lessonId: last.lessonId,
      title: lessonTitle(published, last.lessonId),
      actionLabel: 'Continue lesson',
      reason: 'This is the last published lesson you opened, and it is not marked complete.',
      evidence: `Last opened at ${last.lastViewedAt}.`,
      gain: 'You can resume from the unfinished lesson instead of starting over.',
    };
  }

  const path = getPathById(evidence.activeStructuredPathId);
  const pathIds = pathLessonIds(path, published);
  const nextPathLesson = pathIds.find((id) => !evidence.progress[id]?.completed) ?? null;
  if (nextPathLesson) {
    const lessonPrereq = unmetLessonPrerequisite(published, evidence, nextPathLesson);
    const courseId = published.find((lesson) => lesson.id === nextPathLesson)?.courseId;
    const coursePrereq = courseId ? firstIncompletePrerequisiteLesson(courseId, published, evidence) : null;
    const prereq = lessonPrereq ?? coursePrereq;
    if (prereq && available(published, prereq)) {
      return {
        id: `prereq-${prereq}`,
        kind: 'complete_prerequisite',
        lessonId: prereq,
        title: lessonTitle(published, prereq),
        actionLabel: 'Complete prerequisite',
        reason: `The next lesson on ${path.title} depends on unfinished prerequisite work.`,
        evidence: `${lessonTitle(published, nextPathLesson)} is next on the path, and ${lessonTitle(published, prereq)} is still incomplete.`,
        gain: 'Finishing the prerequisite keeps the path sequence honest.',
      };
    }
  }

  const weak = identifyWeakAreas(published, evidence)[0];
  if (weak && available(published, weak.lessonId)) {
    return {
      id: `weak-${weak.lessonId}`,
      kind: 'review_weak_topic',
      lessonId: weak.lessonId,
      title: weak.title,
      actionLabel: 'Review topic',
      reason: weak.reason,
      evidence: weak.evidence,
      gain: 'A focused review can raise the recorded quiz evidence for this topic.',
    };
  }

  const recentCompleted = Object.values(evidence.progress)
    .filter((record) => record.completed && available(published, record.lessonId))
    .sort((a, b) => (b.completedAt ?? b.lastViewedAt).localeCompare(a.completedAt ?? a.lastViewedAt))[0];
  if (recentCompleted) {
    const practiced = exerciseCompletedForLesson(recentCompleted.lessonId, evidence.completedExercises);
    if (!practiced) {
      return {
        id: `practice-${recentCompleted.lessonId}`,
        kind: 'practice_topic',
        lessonId: recentCompleted.lessonId,
        title: lessonTitle(published, recentCompleted.lessonId),
        actionLabel: 'Try the exercise',
        reason: 'This recently completed lesson does not yet have a marked practice exercise.',
        evidence: `Lesson ${recentCompleted.lessonId} is complete, and no matching exercise ID is marked done.`,
        gain: 'The exercise checks whether you can apply the lesson, not only finish reading it.',
      };
    }
  }

  if (nextPathLesson && available(published, nextPathLesson)) {
    return {
      id: `path-${nextPathLesson}`,
      kind: 'continue_path',
      lessonId: nextPathLesson,
      title: lessonTitle(published, nextPathLesson),
      actionLabel: 'Continue path',
      reason: `This is the next unfinished published lesson on ${path.title}.`,
      evidence: `${path.courseIds.join(', ')} define the path. Unpublished lessons are excluded.`,
      gain: path.objective,
    };
  }

  const firstOpen = published.find((lesson) => !evidence.progress[lesson.id]?.completed);
  if (firstOpen) {
    return {
      id: `explore-${firstOpen.id}`,
      kind: 'explore_topic',
      lessonId: firstOpen.id,
      title: firstOpen.title,
      actionLabel: 'Start lesson',
      reason: 'No unfinished path lesson or review item is available, so the next published lesson is suggested.',
      evidence: `${firstOpen.id} is published and not completed.`,
      gain: 'You can keep moving through available curriculum.',
    };
  }

  return {
    id: 'explore-complete',
    kind: 'explore_topic',
    lessonId: published[0].id,
    title: published[0].title,
    actionLabel: 'Revisit a lesson',
    reason: 'Every published lesson in the current catalog is marked complete.',
    evidence: `${published.length} published lessons are complete.`,
    gain: 'You can revisit a lesson or switch to another path.',
  };
}
