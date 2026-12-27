import { ROBOTICS_LABS, type RoboticsLabId } from './model';

export const ROBOTICS_ENGINEERING_STORAGE_KEY = 'dfs-robotics-engineering-v1';

export interface RoboticsEngineeringProgress {
  completedLabIds: string[];
}

export function emptyRoboticsEngineeringProgress(): RoboticsEngineeringProgress {
  return { completedLabIds: [] };
}

export function loadRoboticsEngineeringProgress(): RoboticsEngineeringProgress {
  try {
    const raw = localStorage.getItem(ROBOTICS_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptyRoboticsEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<RoboticsEngineeringProgress>;
    const allowed = new Set(ROBOTICS_LABS.map((lab) => lab.id));
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds.filter((id): id is string => typeof id === 'string' && allowed.has(id as RoboticsLabId))
        : [],
    };
  } catch {
    return emptyRoboticsEngineeringProgress();
  }
}

export function saveRoboticsEngineeringProgress(progress: RoboticsEngineeringProgress): void {
  localStorage.setItem(ROBOTICS_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function markRoboticsLab(progress: RoboticsEngineeringProgress, id: string): RoboticsEngineeringProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function masteryFromRoboticsEngineering(progress: RoboticsEngineeringProgress) {
  const score = progress.completedLabIds.length;
  return {
    score,
    max: ROBOTICS_LABS.length,
    label: score >= 24 ? 'several labs recorded' : score >= 10 ? 'some labs recorded' : 'few labs recorded',
  };
}
