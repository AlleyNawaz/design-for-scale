export const SOFTWARE_ARCHITECTURE_STORAGE_KEY = 'dfs-software-architecture-v1';

export interface SoftwareArchitectureProgress {
  completedLabIds: string[];
  solidCompleted: boolean;
  patternsCompleted: boolean;
  umlCompleted: boolean;
  depsCompleted: boolean;
  cleanCompleted: boolean;
  dddCompleted: boolean;
  compareCompleted: boolean;
  cqrsCompleted: boolean;
  refactorCompleted: boolean;
  adrCompleted: boolean;
}

export function emptySoftwareArchitectureProgress(): SoftwareArchitectureProgress {
  return {
    completedLabIds: [],
    solidCompleted: false,
    patternsCompleted: false,
    umlCompleted: false,
    depsCompleted: false,
    cleanCompleted: false,
    dddCompleted: false,
    compareCompleted: false,
    cqrsCompleted: false,
    refactorCompleted: false,
    adrCompleted: false,
  };
}

export function loadSoftwareArchitectureProgress(): SoftwareArchitectureProgress {
  try {
    const raw = localStorage.getItem(SOFTWARE_ARCHITECTURE_STORAGE_KEY);
    if (!raw) return emptySoftwareArchitectureProgress();
    const parsed = JSON.parse(raw) as Partial<SoftwareArchitectureProgress>;
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds) ? parsed.completedLabIds.filter((id) => typeof id === 'string') : [],
      solidCompleted: parsed.solidCompleted === true,
      patternsCompleted: parsed.patternsCompleted === true,
      umlCompleted: parsed.umlCompleted === true,
      depsCompleted: parsed.depsCompleted === true,
      cleanCompleted: parsed.cleanCompleted === true,
      dddCompleted: parsed.dddCompleted === true,
      compareCompleted: parsed.compareCompleted === true,
      cqrsCompleted: parsed.cqrsCompleted === true,
      refactorCompleted: parsed.refactorCompleted === true,
      adrCompleted: parsed.adrCompleted === true,
    };
  } catch {
    return emptySoftwareArchitectureProgress();
  }
}

export function saveSoftwareArchitectureProgress(progress: SoftwareArchitectureProgress): void {
  localStorage.setItem(SOFTWARE_ARCHITECTURE_STORAGE_KEY, JSON.stringify(progress));
}

export function masteryFromSoftwareArchitecture(progress: SoftwareArchitectureProgress) {
  const evidence = [
    progress.solidCompleted,
    progress.patternsCompleted,
    progress.umlCompleted,
    progress.depsCompleted,
    progress.cleanCompleted,
    progress.dddCompleted,
    progress.compareCompleted,
    progress.cqrsCompleted,
    progress.refactorCompleted,
    progress.adrCompleted,
  ];
  const score = evidence.filter(Boolean).length;
  return {
    score,
    max: evidence.length,
    label: score >= 8 ? 'several labs recorded' : score >= 4 ? 'some labs recorded' : 'few labs recorded',
  };
}
