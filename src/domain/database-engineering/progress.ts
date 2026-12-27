export const DATABASE_ENGINEERING_STORAGE_KEY = 'dfs-database-engineering-v1';

export interface DatabaseEngineeringProgress {
  completedLabIds: string[];
  solvedSqlIds: string[];
  diagnosisCorrect: number;
  diagnosisAttempts: number;
  btreeCompleted: boolean;
  mvccCompleted: boolean;
}

export function emptyDatabaseEngineeringProgress(): DatabaseEngineeringProgress {
  return {
    completedLabIds: [],
    solvedSqlIds: [],
    diagnosisCorrect: 0,
    diagnosisAttempts: 0,
    btreeCompleted: false,
    mvccCompleted: false,
  };
}

export function loadDatabaseEngineeringProgress(): DatabaseEngineeringProgress {
  try {
    const raw = localStorage.getItem(DATABASE_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptyDatabaseEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<DatabaseEngineeringProgress>;
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds.filter((id) => typeof id === 'string')
        : [],
      solvedSqlIds: Array.isArray(parsed.solvedSqlIds)
        ? parsed.solvedSqlIds.filter((id) => typeof id === 'string')
        : [],
      diagnosisCorrect: Number.isFinite(parsed.diagnosisCorrect) ? Number(parsed.diagnosisCorrect) : 0,
      diagnosisAttempts: Number.isFinite(parsed.diagnosisAttempts) ? Number(parsed.diagnosisAttempts) : 0,
      btreeCompleted: parsed.btreeCompleted === true,
      mvccCompleted: parsed.mvccCompleted === true,
    };
  } catch {
    return emptyDatabaseEngineeringProgress();
  }
}

export function saveDatabaseEngineeringProgress(progress: DatabaseEngineeringProgress): void {
  localStorage.setItem(DATABASE_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function masteryFromDatabaseEngineering(progress: DatabaseEngineeringProgress) {
  const diagnosisAccuracy =
    progress.diagnosisAttempts === 0 ? 0 : progress.diagnosisCorrect / progress.diagnosisAttempts;
  const evidence = [
    progress.completedLabIds.length >= 4,
    progress.solvedSqlIds.length >= 2,
    progress.btreeCompleted && progress.mvccCompleted,
    progress.diagnosisAttempts >= 2 && diagnosisAccuracy >= 0.8,
  ];
  const score = evidence.filter(Boolean).length;
  return {
    score,
    max: evidence.length,
    diagnosisAccuracy,
    label: score >= 3 ? 'applied' : score >= 2 ? 'practicing' : 'started',
  };
}
