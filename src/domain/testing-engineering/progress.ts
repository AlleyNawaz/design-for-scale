export const TESTING_ENGINEERING_STORAGE_KEY = 'dfs-testing-engineering-v1';

export interface TestingEngineeringProgress {
  completedLabIds: string[];
  designCompleted: boolean;
  unitCompleted: boolean;
  doublesCompleted: boolean;
  apiCompleted: boolean;
  coverageCompleted: boolean;
  mutationCompleted: boolean;
  flakyCompleted: boolean;
  loadCompleted: boolean;
  distributedCompleted: boolean;
  a11yCompleted: boolean;
  strategyCompleted: boolean;
}

export function emptyTestingEngineeringProgress(): TestingEngineeringProgress {
  return {
    completedLabIds: [],
    designCompleted: false,
    unitCompleted: false,
    doublesCompleted: false,
    apiCompleted: false,
    coverageCompleted: false,
    mutationCompleted: false,
    flakyCompleted: false,
    loadCompleted: false,
    distributedCompleted: false,
    a11yCompleted: false,
    strategyCompleted: false,
  };
}

export function loadTestingEngineeringProgress(): TestingEngineeringProgress {
  try {
    const raw = localStorage.getItem(TESTING_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptyTestingEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<TestingEngineeringProgress>;
    const empty = emptyTestingEngineeringProgress();
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds.filter((id) => typeof id === 'string')
        : [],
      designCompleted: parsed.designCompleted === true,
      unitCompleted: parsed.unitCompleted === true,
      doublesCompleted: parsed.doublesCompleted === true,
      apiCompleted: parsed.apiCompleted === true,
      coverageCompleted: parsed.coverageCompleted === true,
      mutationCompleted: parsed.mutationCompleted === true,
      flakyCompleted: parsed.flakyCompleted === true,
      loadCompleted: parsed.loadCompleted === true,
      distributedCompleted: parsed.distributedCompleted === true,
      a11yCompleted: parsed.a11yCompleted === true,
      strategyCompleted: parsed.strategyCompleted === true,
      ...(!parsed ? empty : {}),
    };
  } catch {
    return emptyTestingEngineeringProgress();
  }
}

export function saveTestingEngineeringProgress(progress: TestingEngineeringProgress): void {
  localStorage.setItem(TESTING_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function masteryFromTestingEngineering(progress: TestingEngineeringProgress) {
  const evidence = [
    progress.designCompleted,
    progress.unitCompleted,
    progress.doublesCompleted,
    progress.apiCompleted,
    progress.coverageCompleted,
    progress.mutationCompleted,
    progress.flakyCompleted,
    progress.loadCompleted,
    progress.distributedCompleted,
    progress.a11yCompleted,
    progress.strategyCompleted,
  ];
  const score = evidence.filter(Boolean).length;
  return {
    score,
    max: evidence.length,
    label: score >= 8 ? 'several labs recorded' : score >= 4 ? 'some labs recorded' : 'few labs recorded',
  };
}
