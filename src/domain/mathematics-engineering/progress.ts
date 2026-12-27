import { MATH_LABS, type MathLabId } from './model';

export const MATHEMATICS_ENGINEERING_STORAGE_KEY = 'dfs-mathematics-v1';

export interface MathematicsEngineeringProgress {
  completedLabIds: string[];
}

export function emptyMathematicsEngineeringProgress(): MathematicsEngineeringProgress {
  return { completedLabIds: [] };
}

export function loadMathematicsEngineeringProgress(): MathematicsEngineeringProgress {
  try {
    const raw = localStorage.getItem(MATHEMATICS_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptyMathematicsEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<MathematicsEngineeringProgress>;
    const allowed = new Set(MATH_LABS.map((lab) => lab.id));
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds.filter((id): id is string => typeof id === 'string' && allowed.has(id as MathLabId))
        : [],
    };
  } catch {
    return emptyMathematicsEngineeringProgress();
  }
}

export function saveMathematicsEngineeringProgress(progress: MathematicsEngineeringProgress): void {
  localStorage.setItem(MATHEMATICS_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function markMathLab(progress: MathematicsEngineeringProgress, id: string): MathematicsEngineeringProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function masteryFromMathematicsEngineering(progress: MathematicsEngineeringProgress) {
  const score = progress.completedLabIds.length;
  return {
    score,
    max: MATH_LABS.length,
    label: score >= 24 ? 'several labs recorded' : score >= 10 ? 'some labs recorded' : 'few labs recorded',
  };
}
