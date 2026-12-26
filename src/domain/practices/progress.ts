import type { PracticeProgress } from './types';

export const PRACTICES_STORAGE_KEY = 'dfs-practices-v1';

export function emptyPracticeProgress(): PracticeProgress {
  return {
    completedExerciseIds: [],
    completedSimulationIds: [],
    assessmentScores: {},
    studioWorkflow: {},
  };
}

export function loadPracticeProgress(): PracticeProgress {
  try {
    const raw = localStorage.getItem(PRACTICES_STORAGE_KEY);
    if (!raw) return emptyPracticeProgress();
    const parsed = JSON.parse(raw) as Partial<PracticeProgress>;
    return {
      completedExerciseIds: Array.isArray(parsed.completedExerciseIds) ? parsed.completedExerciseIds : [],
      completedSimulationIds: Array.isArray(parsed.completedSimulationIds) ? parsed.completedSimulationIds : [],
      assessmentScores: parsed.assessmentScores && typeof parsed.assessmentScores === 'object' ? parsed.assessmentScores : {},
      studioWorkflow: parsed.studioWorkflow && typeof parsed.studioWorkflow === 'object' ? parsed.studioWorkflow : {},
    };
  } catch {
    return emptyPracticeProgress();
  }
}

export function savePracticeProgress(progress: PracticeProgress): void {
  localStorage.setItem(PRACTICES_STORAGE_KEY, JSON.stringify(progress));
}

export function markExerciseComplete(progress: PracticeProgress, exerciseId: string): PracticeProgress {
  if (progress.completedExerciseIds.includes(exerciseId)) return progress;
  return { ...progress, completedExerciseIds: [...progress.completedExerciseIds, exerciseId] };
}

export function markSimulationComplete(progress: PracticeProgress, simulationId: string): PracticeProgress {
  if (progress.completedSimulationIds.includes(simulationId)) return progress;
  return { ...progress, completedSimulationIds: [...progress.completedSimulationIds, simulationId] };
}

export const STUDIO_WORKFLOW_STEPS = [
  'Read related practices lessons before editing.',
  'Document the technical decision and rejected alternative.',
  'Add or run tests for the changed behavior.',
  'Prepare a release note and rollback note.',
  'Review the project quality checklist.',
] as const;
