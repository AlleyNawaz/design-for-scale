export const OPERATING_SYSTEMS_STORAGE_KEY = 'dfs-operating-systems-v1';

export interface OperatingSystemsProgress {
  completedLabIds: string[];
  scheduleCorrect: number;
  scheduleAttempts: number;
  translationCorrect: number;
  translationAttempts: number;
  deadlockSolved: boolean;
  diagnosticCompleted: boolean;
}

export function emptyOperatingSystemsProgress(): OperatingSystemsProgress {
  return {
    completedLabIds: [],
    scheduleCorrect: 0,
    scheduleAttempts: 0,
    translationCorrect: 0,
    translationAttempts: 0,
    deadlockSolved: false,
    diagnosticCompleted: false,
  };
}

export function loadOperatingSystemsProgress(): OperatingSystemsProgress {
  try {
    const raw = localStorage.getItem(OPERATING_SYSTEMS_STORAGE_KEY);
    if (!raw) return emptyOperatingSystemsProgress();
    const parsed = JSON.parse(raw) as Partial<OperatingSystemsProgress>;
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds.filter((id) => typeof id === 'string')
        : [],
      scheduleCorrect: Number.isFinite(parsed.scheduleCorrect) ? Number(parsed.scheduleCorrect) : 0,
      scheduleAttempts: Number.isFinite(parsed.scheduleAttempts) ? Number(parsed.scheduleAttempts) : 0,
      translationCorrect: Number.isFinite(parsed.translationCorrect) ? Number(parsed.translationCorrect) : 0,
      translationAttempts: Number.isFinite(parsed.translationAttempts) ? Number(parsed.translationAttempts) : 0,
      deadlockSolved: parsed.deadlockSolved === true,
      diagnosticCompleted: parsed.diagnosticCompleted === true,
    };
  } catch {
    return emptyOperatingSystemsProgress();
  }
}

export function saveOperatingSystemsProgress(progress: OperatingSystemsProgress): void {
  localStorage.setItem(OPERATING_SYSTEMS_STORAGE_KEY, JSON.stringify(progress));
}

export function masteryFromOperatingSystems(progress: OperatingSystemsProgress) {
  const scheduleAccuracy = progress.scheduleAttempts === 0 ? 0 : progress.scheduleCorrect / progress.scheduleAttempts;
  const translationAccuracy =
    progress.translationAttempts === 0 ? 0 : progress.translationCorrect / progress.translationAttempts;
  const evidence = [
    progress.completedLabIds.length >= 4,
    progress.scheduleAttempts >= 2 && scheduleAccuracy >= 0.8,
    progress.translationAttempts >= 2 && translationAccuracy >= 0.8,
    progress.deadlockSolved && progress.diagnosticCompleted,
  ];
  const score = evidence.filter(Boolean).length;
  return {
    score,
    max: evidence.length,
    scheduleAccuracy,
    translationAccuracy,
    label: score >= 3 ? 'applied' : score >= 2 ? 'practicing' : 'started',
  };
}
