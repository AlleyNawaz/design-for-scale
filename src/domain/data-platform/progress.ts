export const DATA_PLATFORM_STORAGE_KEY = 'dfs-data-platform-v1';

export interface DataPlatformProgress {
  completedLabIds: string[];
  solvedSqlIds: string[];
  qualityReviewed: boolean;
  lineageVisitedIds: string[];
  pipelineInvestigated: boolean;
}

export function emptyDataPlatformProgress(): DataPlatformProgress {
  return {
    completedLabIds: [],
    solvedSqlIds: [],
    qualityReviewed: false,
    lineageVisitedIds: [],
    pipelineInvestigated: false,
  };
}

export function loadDataPlatformProgress(): DataPlatformProgress {
  try {
    const raw = localStorage.getItem(DATA_PLATFORM_STORAGE_KEY);
    if (!raw) return emptyDataPlatformProgress();
    const parsed = JSON.parse(raw) as Partial<DataPlatformProgress>;
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds) ? parsed.completedLabIds : [],
      solvedSqlIds: Array.isArray(parsed.solvedSqlIds) ? parsed.solvedSqlIds : [],
      qualityReviewed: parsed.qualityReviewed === true,
      lineageVisitedIds: Array.isArray(parsed.lineageVisitedIds) ? parsed.lineageVisitedIds : [],
      pipelineInvestigated: parsed.pipelineInvestigated === true,
    };
  } catch {
    return emptyDataPlatformProgress();
  }
}

export function saveDataPlatformProgress(progress: DataPlatformProgress): void {
  localStorage.setItem(DATA_PLATFORM_STORAGE_KEY, JSON.stringify(progress));
}

export function masteryFromDataPlatform(progress: DataPlatformProgress) {
  const evidence = [
    progress.completedLabIds.length >= 4,
    progress.solvedSqlIds.length >= 3,
    progress.qualityReviewed,
    progress.lineageVisitedIds.length >= 2,
    progress.pipelineInvestigated,
  ];
  const score = evidence.filter(Boolean).length;
  return {
    score,
    max: evidence.length,
    label: score >= 4 ? 'applied' : score >= 2 ? 'practicing' : 'started',
  };
}
