export const SRE_OPS_STORAGE_KEY = 'dfs-sre-ops-v1';

export interface SreOpsProgress {
  investigatedIncidentIds: string[];
  completedIncidentIds: string[];
  completedQueryIds: string[];
  communicationPassed: boolean;
  runbooks: Array<{
    id: string;
    title: string;
    purpose: string;
    symptoms: string;
    impact: string;
    preconditions: string;
    diagnostics: string;
    mitigation: string;
    verification: string;
    escalation: string;
    rollback: string;
  }>;
  postmortems: Array<{
    id: string;
    summary: string;
    impact: string;
    detection: string;
    timeline: string;
    causes: string;
    contributing: string;
    wentWell: string;
    wentPoorly: string;
    lucky: string;
    actions: string;
  }>;
}

export function emptySreOpsProgress(): SreOpsProgress {
  return {
    investigatedIncidentIds: [],
    completedIncidentIds: [],
    completedQueryIds: [],
    communicationPassed: false,
    runbooks: [],
    postmortems: [],
  };
}

export function loadSreOpsProgress(): SreOpsProgress {
  try {
    const raw = localStorage.getItem(SRE_OPS_STORAGE_KEY);
    if (!raw) return emptySreOpsProgress();
    const parsed = JSON.parse(raw) as Partial<SreOpsProgress>;
    return {
      investigatedIncidentIds: Array.isArray(parsed.investigatedIncidentIds) ? parsed.investigatedIncidentIds : [],
      completedIncidentIds: Array.isArray(parsed.completedIncidentIds) ? parsed.completedIncidentIds : [],
      completedQueryIds: Array.isArray(parsed.completedQueryIds) ? parsed.completedQueryIds : [],
      communicationPassed: parsed.communicationPassed === true,
      runbooks: Array.isArray(parsed.runbooks) ? parsed.runbooks : [],
      postmortems: Array.isArray(parsed.postmortems) ? parsed.postmortems : [],
    };
  } catch {
    return emptySreOpsProgress();
  }
}

export function saveSreOpsProgress(progress: SreOpsProgress): void {
  localStorage.setItem(SRE_OPS_STORAGE_KEY, JSON.stringify(progress));
}
