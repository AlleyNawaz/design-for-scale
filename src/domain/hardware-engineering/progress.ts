export const HARDWARE_ENGINEERING_STORAGE_KEY = 'dfs-hardware-engineering-v1';

export interface HardwareEngineeringProgress {
  completedLabIds: string[];
  logicCompleted: boolean;
  numbersCompleted: boolean;
  cpuCompleted: boolean;
  pipelineCompleted: boolean;
  cacheCompleted: boolean;
  coherenceCompleted: boolean;
  hierarchyCompleted: boolean;
  performanceCompleted: boolean;
  ioCompleted: boolean;
  gpuCompleted: boolean;
}

export function emptyHardwareEngineeringProgress(): HardwareEngineeringProgress {
  return {
    completedLabIds: [],
    logicCompleted: false,
    numbersCompleted: false,
    cpuCompleted: false,
    pipelineCompleted: false,
    cacheCompleted: false,
    coherenceCompleted: false,
    hierarchyCompleted: false,
    performanceCompleted: false,
    ioCompleted: false,
    gpuCompleted: false,
  };
}

export function loadHardwareEngineeringProgress(): HardwareEngineeringProgress {
  try {
    const raw = localStorage.getItem(HARDWARE_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptyHardwareEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<HardwareEngineeringProgress>;
    const empty = emptyHardwareEngineeringProgress();
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds.filter((id) => typeof id === 'string')
        : [],
      logicCompleted: parsed.logicCompleted === true,
      numbersCompleted: parsed.numbersCompleted === true,
      cpuCompleted: parsed.cpuCompleted === true,
      pipelineCompleted: parsed.pipelineCompleted === true,
      cacheCompleted: parsed.cacheCompleted === true,
      coherenceCompleted: parsed.coherenceCompleted === true,
      hierarchyCompleted: parsed.hierarchyCompleted === true,
      performanceCompleted: parsed.performanceCompleted === true,
      ioCompleted: parsed.ioCompleted === true,
      gpuCompleted: parsed.gpuCompleted === true,
      ...(!parsed ? empty : {}),
    };
  } catch {
    return emptyHardwareEngineeringProgress();
  }
}

export function saveHardwareEngineeringProgress(progress: HardwareEngineeringProgress): void {
  localStorage.setItem(HARDWARE_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function masteryFromHardwareEngineering(progress: HardwareEngineeringProgress) {
  const evidence = [
    progress.logicCompleted,
    progress.numbersCompleted,
    progress.cpuCompleted,
    progress.pipelineCompleted,
    progress.cacheCompleted,
    progress.coherenceCompleted,
    progress.hierarchyCompleted,
    progress.performanceCompleted,
    progress.ioCompleted,
    progress.gpuCompleted,
  ];
  const score = evidence.filter(Boolean).length;
  return {
    score,
    max: evidence.length,
    label: score >= 8 ? 'several labs recorded' : score >= 4 ? 'some labs recorded' : 'few labs recorded',
  };
}
