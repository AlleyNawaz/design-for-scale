export const SECURITY_ENGINEERING_STORAGE_KEY = 'dfs-security-engineering-v1';

export interface SecurityEngineeringProgress {
  completedLabIds: string[];
  threatModelWritten: boolean;
  authReviewed: boolean;
  incidentSummarized: boolean;
  architectureReviewed: boolean;
}

export function emptySecurityEngineeringProgress(): SecurityEngineeringProgress {
  return {
    completedLabIds: [],
    threatModelWritten: false,
    authReviewed: false,
    incidentSummarized: false,
    architectureReviewed: false,
  };
}

export function loadSecurityEngineeringProgress(): SecurityEngineeringProgress {
  try {
    const raw = localStorage.getItem(SECURITY_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptySecurityEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<SecurityEngineeringProgress>;
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds) ? parsed.completedLabIds : [],
      threatModelWritten: parsed.threatModelWritten === true,
      authReviewed: parsed.authReviewed === true,
      incidentSummarized: parsed.incidentSummarized === true,
      architectureReviewed: parsed.architectureReviewed === true,
    };
  } catch {
    return emptySecurityEngineeringProgress();
  }
}

export function saveSecurityEngineeringProgress(progress: SecurityEngineeringProgress): void {
  localStorage.setItem(SECURITY_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function masteryFromSecurityEngineering(progress: SecurityEngineeringProgress) {
  const evidence = [
    progress.completedLabIds.length >= 4,
    progress.threatModelWritten,
    progress.authReviewed,
    progress.incidentSummarized && progress.architectureReviewed,
  ];
  const score = evidence.filter(Boolean).length;
  return {
    score,
    max: evidence.length,
    label: score >= 3 ? 'applied' : score >= 2 ? 'practicing' : 'started',
  };
}
