import { EMB_LABS, type EmbLabId } from './model';

export const EMBEDDED_ENGINEERING_STORAGE_KEY = 'dfs-embedded-engineering-v1';

export interface EmbeddedEngineeringProgress {
  completedLabIds: string[];
}

export function emptyEmbeddedEngineeringProgress(): EmbeddedEngineeringProgress {
  return { completedLabIds: [] };
}

export function loadEmbeddedEngineeringProgress(): EmbeddedEngineeringProgress {
  try {
    const raw = localStorage.getItem(EMBEDDED_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptyEmbeddedEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<EmbeddedEngineeringProgress>;
    const allowed = new Set(EMB_LABS.map((lab) => lab.id));
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds.filter((id): id is string => typeof id === 'string' && allowed.has(id as EmbLabId))
        : [],
    };
  } catch {
    return emptyEmbeddedEngineeringProgress();
  }
}

export function saveEmbeddedEngineeringProgress(progress: EmbeddedEngineeringProgress): void {
  localStorage.setItem(EMBEDDED_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function markEmbLab(progress: EmbeddedEngineeringProgress, id: string): EmbeddedEngineeringProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function masteryFromEmbeddedEngineering(progress: EmbeddedEngineeringProgress) {
  const score = progress.completedLabIds.length;
  return {
    score,
    max: EMB_LABS.length,
    label: score >= 20 ? 'several labs recorded' : score >= 8 ? 'some labs recorded' : 'few labs recorded',
  };
}
