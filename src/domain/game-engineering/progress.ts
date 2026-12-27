import { GAME_LABS, type GameLabId } from './model';

export const GAME_ENGINEERING_STORAGE_KEY = 'dfs-game-engineering-v1';

export interface GameEngineeringProgress {
  completedLabIds: string[];
}

export function emptyGameEngineeringProgress(): GameEngineeringProgress {
  return { completedLabIds: [] };
}

export function loadGameEngineeringProgress(): GameEngineeringProgress {
  try {
    const raw = localStorage.getItem(GAME_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptyGameEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<GameEngineeringProgress>;
    const allowed = new Set(GAME_LABS.map((lab) => lab.id));
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds.filter((id): id is string => typeof id === 'string' && allowed.has(id as GameLabId))
        : [],
    };
  } catch {
    return emptyGameEngineeringProgress();
  }
}

export function saveGameEngineeringProgress(progress: GameEngineeringProgress): void {
  localStorage.setItem(GAME_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function markGameLab(progress: GameEngineeringProgress, id: string): GameEngineeringProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function masteryFromGameEngineering(progress: GameEngineeringProgress) {
  const score = progress.completedLabIds.length;
  return {
    score,
    max: GAME_LABS.length,
    label: score >= 24 ? 'several labs recorded' : score >= 10 ? 'some labs recorded' : 'few labs recorded',
  };
}
