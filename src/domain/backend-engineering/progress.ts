import { BACKEND_LABS, type BackendLabId } from './model';

export const BACKEND_ENGINEERING_STORAGE_KEY = 'dfs-backend-engineering-v1';

export interface BackendEngineeringProgress {
  completedLabIds: string[];
}

export function emptyBackendEngineeringProgress(): BackendEngineeringProgress {
  return { completedLabIds: [] };
}

export function loadBackendEngineeringProgress(): BackendEngineeringProgress {
  try {
    const raw = localStorage.getItem(BACKEND_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptyBackendEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<BackendEngineeringProgress>;
    const allowed = new Set(BACKEND_LABS.map((lab) => lab.id));
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds.filter((id): id is string => typeof id === 'string' && allowed.has(id as BackendLabId))
        : [],
    };
  } catch {
    return emptyBackendEngineeringProgress();
  }
}

export function saveBackendEngineeringProgress(progress: BackendEngineeringProgress): void {
  localStorage.setItem(BACKEND_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function markBackendLab(progress: BackendEngineeringProgress, id: string): BackendEngineeringProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function masteryFromBackendEngineering(progress: BackendEngineeringProgress) {
  const score = progress.completedLabIds.length;
  return {
    score,
    max: BACKEND_LABS.length,
    label: score >= 20 ? 'several labs recorded' : score >= 8 ? 'some labs recorded' : 'few labs recorded',
  };
}
