export const AI_ENGINEERING_STORAGE_KEY = 'dfs-ai-engineering-v1';

export interface AiEngineeringProgress {
  completedLabIds: string[];
  ragEvaluated: boolean;
  agentCompleted: boolean;
  incidentInvestigated: boolean;
}

export function emptyAiEngineeringProgress(): AiEngineeringProgress {
  return {
    completedLabIds: [],
    ragEvaluated: false,
    agentCompleted: false,
    incidentInvestigated: false,
  };
}

export function loadAiEngineeringProgress(): AiEngineeringProgress {
  try {
    const raw = localStorage.getItem(AI_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptyAiEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<AiEngineeringProgress>;
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds) ? parsed.completedLabIds : [],
      ragEvaluated: parsed.ragEvaluated === true,
      agentCompleted: parsed.agentCompleted === true,
      incidentInvestigated: parsed.incidentInvestigated === true,
    };
  } catch {
    return emptyAiEngineeringProgress();
  }
}

export function saveAiEngineeringProgress(progress: AiEngineeringProgress): void {
  localStorage.setItem(AI_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function masteryFromAiEngineering(progress: AiEngineeringProgress) {
  const evidence = [
    progress.completedLabIds.length >= 4,
    progress.ragEvaluated,
    progress.agentCompleted,
    progress.incidentInvestigated,
  ];
  const score = evidence.filter(Boolean).length;
  return {
    score,
    max: evidence.length,
    label: score >= 3 ? 'applied' : score >= 2 ? 'practicing' : 'started',
  };
}
