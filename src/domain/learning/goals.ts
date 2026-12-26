import { getPathById, pathLessonIds } from './catalog';
import { isValidIsoDate, localDateKey } from './time';
import type { CatalogLesson, GoalProgress, GoalType, LearnerEvidence, LearningGoal } from './types';

export interface GoalDraft {
  type: GoalType;
  title: string;
  targetValue: number;
  targetRef: string | null;
  startDate: string;
  targetDate: string | null;
}

export function validateGoalDraft(
  draft: GoalDraft,
  existing: LearningGoal[],
  catalog: CatalogLesson[],
): string | null {
  if (!draft.title.trim()) return 'Give the goal a short name.';
  if (!Number.isFinite(draft.targetValue) || draft.targetValue <= 0) return 'Target value must be greater than zero.';
  if (!isValidIsoDate(draft.startDate)) return 'Start date must be a real calendar date.';
  if (draft.targetDate) {
    if (!isValidIsoDate(draft.targetDate)) return 'Target date must be a real calendar date.';
    if (draft.targetDate < draft.startDate) return 'Target date cannot be earlier than the start date.';
  }
  if (draft.type === 'complete_path') {
    if (!draft.targetRef) return 'Choose a learning path for this goal.';
    const path = getPathById(draft.targetRef);
    if (path.id !== draft.targetRef) return 'That learning path is not available.';
  }
  if (draft.type === 'practice_course') {
    if (!draft.targetRef || !catalog.some((lesson) => lesson.courseId === draft.targetRef && lesson.published)) {
      return 'Choose a published course for this goal.';
    }
  }
  if (draft.type === 'complete_lessons' && draft.targetValue > catalog.filter((lesson) => lesson.published).length) {
    return 'Lesson target cannot exceed the number of published lessons.';
  }
  const duplicate = existing.find(
    (goal) =>
      goal.status === 'active' &&
      goal.type === draft.type &&
      goal.targetRef === draft.targetRef &&
      goal.targetValue === draft.targetValue,
  );
  if (duplicate) return 'An active goal with the same type and target already exists.';
  return null;
}

export function refreshGoalStatuses(goals: LearningGoal[], today = localDateKey(new Date())): LearningGoal[] {
  return goals.map((goal) => {
    if (goal.status !== 'active') return goal;
    if (goal.targetDate && goal.targetDate < today) return { ...goal, status: 'expired' };
    return goal;
  });
}

export function calculateGoalProgress(
  goal: LearningGoal,
  catalog: CatalogLesson[],
  evidence: LearnerEvidence,
): GoalProgress {
  const published = catalog.filter((lesson) => lesson.published);
  let currentValue = 0;
  let measurable = true;
  let summary = '';

  if (goal.type === 'complete_path' && goal.targetRef) {
    const ids = pathLessonIds(getPathById(goal.targetRef), published);
    currentValue = ids.filter((id) => evidence.progress[id]?.completed).length;
    const target = ids.length;
    summary = `${currentValue} of ${target} published path lessons completed.`;
    return {
      goal,
      currentValue,
      percent: target === 0 ? 0 : Math.min(100, Math.round((currentValue / target) * 1000) / 10),
      measurable: target > 0,
      summary,
    };
  }

  if (goal.type === 'complete_lessons') {
    currentValue = published.filter((lesson) => evidence.progress[lesson.id]?.completed).length;
    summary = `${currentValue} of ${goal.targetValue} published lessons completed.`;
  } else if (goal.type === 'practice_course' && goal.targetRef) {
    const courseLessons = published.filter((lesson) => lesson.courseId === goal.targetRef);
    currentValue = courseLessons.filter((lesson) => evidence.progress[lesson.id]?.completed).length;
    summary = `${currentValue} of ${goal.targetValue} lessons completed in ${goal.targetRef}.`;
  } else if (goal.type === 'complete_exercises') {
    currentValue = evidence.completedExercises.length;
    summary = `${currentValue} of ${goal.targetValue} exercises marked done. Exercise marks are self-reported.`;
  } else if (goal.type === 'study_days') {
    currentValue = evidence.qualifyingDays.filter((day) => day >= goal.startDate).length;
    summary = `${currentValue} of ${goal.targetValue} qualifying study days since ${goal.startDate}.`;
  } else {
    measurable = false;
    summary = 'This goal cannot be measured from current learning records.';
  }

  return {
    goal,
    currentValue,
    percent: Math.min(100, Math.round((currentValue / goal.targetValue) * 1000) / 10),
    measurable,
    summary,
  };
}

export function goalsReadyToComplete(
  catalog: CatalogLesson[],
  evidence: LearnerEvidence,
): LearningGoal[] {
  return evidence.goals.filter((goal) => {
    if (goal.status !== 'active') return false;
    const progress = calculateGoalProgress(goal, catalog, evidence);
    if (!progress.measurable) return false;
    if (goal.type === 'complete_path') return progress.percent >= 100;
    return progress.currentValue >= goal.targetValue;
  });
}
