export const LANGUAGE_ENGINEERING_STORAGE_KEY = 'dfs-language-engineering-v1';

export interface LanguageEngineeringProgress {
  completedLabIds: string[];
  lexerCompleted: boolean;
  parserCompleted: boolean;
  interpreterCompleted: boolean;
  bytecodeCompleted: boolean;
  memoryCompleted: boolean;
}

export function emptyLanguageEngineeringProgress(): LanguageEngineeringProgress {
  return {
    completedLabIds: [],
    lexerCompleted: false,
    parserCompleted: false,
    interpreterCompleted: false,
    bytecodeCompleted: false,
    memoryCompleted: false,
  };
}

export function loadLanguageEngineeringProgress(): LanguageEngineeringProgress {
  try {
    const raw = localStorage.getItem(LANGUAGE_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptyLanguageEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<LanguageEngineeringProgress>;
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds.filter((id) => typeof id === 'string')
        : [],
      lexerCompleted: parsed.lexerCompleted === true,
      parserCompleted: parsed.parserCompleted === true,
      interpreterCompleted: parsed.interpreterCompleted === true,
      bytecodeCompleted: parsed.bytecodeCompleted === true,
      memoryCompleted: parsed.memoryCompleted === true,
    };
  } catch {
    return emptyLanguageEngineeringProgress();
  }
}

export function saveLanguageEngineeringProgress(progress: LanguageEngineeringProgress): void {
  localStorage.setItem(LANGUAGE_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function masteryFromLanguageEngineering(progress: LanguageEngineeringProgress) {
  const evidence = [
    progress.lexerCompleted && progress.parserCompleted,
    progress.interpreterCompleted,
    progress.bytecodeCompleted,
    progress.memoryCompleted,
    progress.completedLabIds.length >= 4,
  ];
  const score = evidence.filter(Boolean).length;
  return {
    score,
    max: evidence.length,
    label: score >= 4 ? 'applied' : score >= 2 ? 'practicing' : 'started',
  };
}
