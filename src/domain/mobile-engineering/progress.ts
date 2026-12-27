import { MOBILE_LABS, type MobileLabId } from './model';

export const MOBILE_ENGINEERING_STORAGE_KEY = 'dfs-mobile-engineering-v1';

export interface MobileEngineeringProgress {
  completedLabIds: string[];
}

export function emptyMobileEngineeringProgress(): MobileEngineeringProgress {
  return { completedLabIds: [] };
}

export function loadMobileEngineeringProgress(): MobileEngineeringProgress {
  try {
    const raw = localStorage.getItem(MOBILE_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptyMobileEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<MobileEngineeringProgress>;
    const allowed = new Set(MOBILE_LABS.map((lab) => lab.id));
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds.filter((id): id is string => typeof id === 'string' && allowed.has(id as MobileLabId))
        : [],
    };
  } catch {
    return emptyMobileEngineeringProgress();
  }
}

export function saveMobileEngineeringProgress(progress: MobileEngineeringProgress): void {
  localStorage.setItem(MOBILE_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function markMobileLab(progress: MobileEngineeringProgress, id: string): MobileEngineeringProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function masteryFromMobileEngineering(progress: MobileEngineeringProgress) {
  const score = progress.completedLabIds.length;
  return {
    score,
    max: MOBILE_LABS.length,
    label: score >= 14 ? 'several labs recorded' : score >= 6 ? 'some labs recorded' : 'few labs recorded',
  };
}
