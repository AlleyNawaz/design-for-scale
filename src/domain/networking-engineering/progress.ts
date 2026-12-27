export const NETWORKING_ENGINEERING_STORAGE_KEY = 'dfs-networking-engineering-v1';

export interface NetworkingEngineeringProgress {
  completedLabIds: string[];
  subnetCorrect: number;
  subnetAttempts: number;
  packetTraced: boolean;
  dnsTraced: boolean;
  httpBuilt: boolean;
  troubleshootingCompleted: boolean;
}

export function emptyNetworkingEngineeringProgress(): NetworkingEngineeringProgress {
  return {
    completedLabIds: [],
    subnetCorrect: 0,
    subnetAttempts: 0,
    packetTraced: false,
    dnsTraced: false,
    httpBuilt: false,
    troubleshootingCompleted: false,
  };
}

export function loadNetworkingEngineeringProgress(): NetworkingEngineeringProgress {
  try {
    const raw = localStorage.getItem(NETWORKING_ENGINEERING_STORAGE_KEY);
    if (!raw) return emptyNetworkingEngineeringProgress();
    const parsed = JSON.parse(raw) as Partial<NetworkingEngineeringProgress>;
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds) ? parsed.completedLabIds.filter((id) => typeof id === 'string') : [],
      subnetCorrect: Number.isFinite(parsed.subnetCorrect) ? Number(parsed.subnetCorrect) : 0,
      subnetAttempts: Number.isFinite(parsed.subnetAttempts) ? Number(parsed.subnetAttempts) : 0,
      packetTraced: parsed.packetTraced === true,
      dnsTraced: parsed.dnsTraced === true,
      httpBuilt: parsed.httpBuilt === true,
      troubleshootingCompleted: parsed.troubleshootingCompleted === true,
    };
  } catch {
    return emptyNetworkingEngineeringProgress();
  }
}

export function saveNetworkingEngineeringProgress(progress: NetworkingEngineeringProgress): void {
  localStorage.setItem(NETWORKING_ENGINEERING_STORAGE_KEY, JSON.stringify(progress));
}

export function masteryFromNetworkingEngineering(progress: NetworkingEngineeringProgress) {
  const accuracy = progress.subnetAttempts === 0 ? 0 : progress.subnetCorrect / progress.subnetAttempts;
  const evidence = [
    progress.completedLabIds.length >= 4,
    progress.subnetAttempts >= 3 && accuracy >= 0.8,
    progress.packetTraced && progress.dnsTraced,
    progress.httpBuilt && progress.troubleshootingCompleted,
  ];
  const score = evidence.filter(Boolean).length;
  return {
    score,
    max: evidence.length,
    accuracy,
    label: score >= 3 ? 'applied' : score >= 2 ? 'practicing' : 'started',
  };
}
