export const DISTRIBUTED_ENGINEERING_STORAGE_KEY = 'dfs-distributed-engineering-v1';

export interface DistributedEngineeringProgress {
  completedLabIds: string[];
  clusterCompleted: boolean;
  clocksCompleted: boolean;
  capCompleted: boolean;
  raftCompleted: boolean;
  paxosCompleted: boolean;
  replicationCompleted: boolean;
  hashingCompleted: boolean;
  transactionsCompleted: boolean;
  locksCompleted: boolean;
  crdtCompleted: boolean;
  failuresCompleted: boolean;
  performanceCompleted: boolean;
}

export function emptyDistributedEngineeringProgress(): DistributedEngineeringProgress {
  return {
    completedLabIds: [],
    clusterCompleted: false,
    clocksCompleted: false,
    capCompleted: false,
    raftCompleted: false,
    paxosCompleted: false,
    replicationCompleted: false,
    hashingCompleted: false,
    transactionsCompleted: false,
    locksCompleted: false,
    crdtCompleted: false,
    failuresCompleted: false,
    performanceCompleted: false,
  };
}

export function loadDistributedEngineeringProgress(): DistributedEngineeringProgress {
  try {
    const raw = localStorage.getItem(DISTRIBUTED_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptyDistributedEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<DistributedEngineeringProgress>;
    const empty = emptyDistributedEngineeringProgress();
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds.filter((id) => typeof id === 'string')
        : [],
      clusterCompleted: parsed.clusterCompleted === true,
      clocksCompleted: parsed.clocksCompleted === true,
      capCompleted: parsed.capCompleted === true,
      raftCompleted: parsed.raftCompleted === true,
      paxosCompleted: parsed.paxosCompleted === true,
      replicationCompleted: parsed.replicationCompleted === true,
      hashingCompleted: parsed.hashingCompleted === true,
      transactionsCompleted: parsed.transactionsCompleted === true,
      locksCompleted: parsed.locksCompleted === true,
      crdtCompleted: parsed.crdtCompleted === true,
      failuresCompleted: parsed.failuresCompleted === true,
      performanceCompleted: parsed.performanceCompleted === true,
      ...(!parsed ? empty : {}),
    };
  } catch {
    return emptyDistributedEngineeringProgress();
  }
}

export function saveDistributedEngineeringProgress(progress: DistributedEngineeringProgress): void {
  localStorage.setItem(DISTRIBUTED_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function masteryFromDistributedEngineering(progress: DistributedEngineeringProgress) {
  const evidence = [
    progress.clusterCompleted,
    progress.clocksCompleted,
    progress.capCompleted,
    progress.raftCompleted,
    progress.paxosCompleted,
    progress.replicationCompleted,
    progress.hashingCompleted,
    progress.transactionsCompleted,
    progress.locksCompleted,
    progress.crdtCompleted,
    progress.failuresCompleted,
    progress.performanceCompleted,
  ];
  const score = evidence.filter(Boolean).length;
  return {
    score,
    max: evidence.length,
    label: score >= 8 ? 'several labs recorded' : score >= 4 ? 'some labs recorded' : 'few labs recorded',
  };
}
