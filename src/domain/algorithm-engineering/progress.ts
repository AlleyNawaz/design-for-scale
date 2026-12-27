export const ALGORITHM_ENGINEERING_STORAGE_KEY = 'dfs-algorithm-engineering-v1';

export interface AlgorithmEngineeringProgress {
  completedLabIds: string[];
  complexityCompleted: boolean;
  sortCompleted: boolean;
  structuresCompleted: boolean;
  dpCompleted: boolean;
  graphCompleted: boolean;
  stringCompleted: boolean;
  randomCompleted: boolean;
  theoryCompleted: boolean;
  performanceCompleted: boolean;
}

export function emptyAlgorithmEngineeringProgress(): AlgorithmEngineeringProgress {
  return {
    completedLabIds: [],
    complexityCompleted: false,
    sortCompleted: false,
    structuresCompleted: false,
    dpCompleted: false,
    graphCompleted: false,
    stringCompleted: false,
    randomCompleted: false,
    theoryCompleted: false,
    performanceCompleted: false,
  };
}

export function loadAlgorithmEngineeringProgress(): AlgorithmEngineeringProgress {
  try {
    const raw = localStorage.getItem(ALGORITHM_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptyAlgorithmEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<AlgorithmEngineeringProgress>;
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds.filter((id) => typeof id === 'string')
        : [],
      complexityCompleted: parsed.complexityCompleted === true,
      sortCompleted: parsed.sortCompleted === true,
      structuresCompleted: parsed.structuresCompleted === true,
      dpCompleted: parsed.dpCompleted === true,
      graphCompleted: parsed.graphCompleted === true,
      stringCompleted: parsed.stringCompleted === true,
      randomCompleted: parsed.randomCompleted === true,
      theoryCompleted: parsed.theoryCompleted === true,
      performanceCompleted: parsed.performanceCompleted === true,
    };
  } catch {
    return emptyAlgorithmEngineeringProgress();
  }
}

export function saveAlgorithmEngineeringProgress(progress: AlgorithmEngineeringProgress): void {
  localStorage.setItem(ALGORITHM_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function masteryFromAlgorithmEngineering(progress: AlgorithmEngineeringProgress) {
  const evidence = [
    progress.complexityCompleted,
    progress.sortCompleted,
    progress.structuresCompleted,
    progress.dpCompleted,
    progress.graphCompleted,
    progress.stringCompleted,
    progress.randomCompleted,
    progress.theoryCompleted,
    progress.performanceCompleted,
  ];
  const score = evidence.filter(Boolean).length;
  return {
    score,
    max: evidence.length,
    label: score >= 7 ? 'several labs recorded' : score >= 3 ? 'some labs recorded' : 'few labs recorded',
  };
}
