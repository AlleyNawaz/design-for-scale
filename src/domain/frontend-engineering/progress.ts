import { FRONTEND_LABS, type FrontendLabId } from './model';

export const FRONTEND_ENGINEERING_STORAGE_KEY = 'dfs-frontend-engineering-v1';

export interface FrontendEngineeringProgress {
  completedLabIds: string[];
}

export function emptyFrontendEngineeringProgress(): FrontendEngineeringProgress {
  return { completedLabIds: [] };
}

export function loadFrontendEngineeringProgress(): FrontendEngineeringProgress {
  try {
    const raw = localStorage.getItem(FRONTEND_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptyFrontendEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<FrontendEngineeringProgress>;
    const allowed = new Set(FRONTEND_LABS.map((lab) => lab.id));
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds.filter((id): id is string => typeof id === 'string' && allowed.has(id as FrontendLabId))
        : [],
    };
  } catch {
    return emptyFrontendEngineeringProgress();
  }
}

export function saveFrontendEngineeringProgress(progress: FrontendEngineeringProgress): void {
  localStorage.setItem(FRONTEND_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function markFrontendLab(progress: FrontendEngineeringProgress, id: string): FrontendEngineeringProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function masteryFromFrontendEngineering(progress: FrontendEngineeringProgress) {
  const score = progress.completedLabIds.length;
  return {
    score,
    max: FRONTEND_LABS.length,
    label: score >= 20 ? 'several labs recorded' : score >= 8 ? 'some labs recorded' : 'few labs recorded',
  };
}
