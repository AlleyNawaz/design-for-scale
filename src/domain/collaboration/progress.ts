import type { LocalCollaborationProgress } from './types';

export const COLLABORATION_STORAGE_KEY = 'dfs-collaboration-v1';

export function emptyCollaborationProgress(): LocalCollaborationProgress {
  return {
    activityAnswers: {},
    reviewNotes: {},
    lessonNotes: {},
    personalPlans: {},
    completedActivityIds: [],
  };
}

export function loadCollaborationProgress(): LocalCollaborationProgress {
  try {
    const raw = localStorage.getItem(COLLABORATION_STORAGE_KEY);
    if (!raw) return emptyCollaborationProgress();
    const parsed = JSON.parse(raw) as Partial<LocalCollaborationProgress>;
    return {
      activityAnswers: parsed.activityAnswers && typeof parsed.activityAnswers === 'object' ? parsed.activityAnswers : {},
      reviewNotes: parsed.reviewNotes && typeof parsed.reviewNotes === 'object' ? parsed.reviewNotes : {},
      lessonNotes: parsed.lessonNotes && typeof parsed.lessonNotes === 'object' ? parsed.lessonNotes : {},
      personalPlans: parsed.personalPlans && typeof parsed.personalPlans === 'object' ? parsed.personalPlans : {},
      completedActivityIds: Array.isArray(parsed.completedActivityIds) ? parsed.completedActivityIds : [],
    };
  } catch {
    return emptyCollaborationProgress();
  }
}

export function saveCollaborationProgress(progress: LocalCollaborationProgress): void {
  localStorage.setItem(COLLABORATION_STORAGE_KEY, JSON.stringify(progress));
}

export function markActivityComplete(
  progress: LocalCollaborationProgress,
  activityId: string,
): LocalCollaborationProgress {
  if (progress.completedActivityIds.includes(activityId)) return progress;
  return { ...progress, completedActivityIds: [...progress.completedActivityIds, activityId] };
}
