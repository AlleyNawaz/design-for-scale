export const CLOUD_NATIVE_STORAGE_KEY = 'dfs-cloud-native-v1';

export interface CloudNativeProgress {
  completedLabIds: string[];
  dockerReviewed: boolean;
  clusterInvestigated: boolean;
  terraformPlanned: boolean;
  gitopsReconciled: boolean;
}

export function emptyCloudNativeProgress(): CloudNativeProgress {
  return {
    completedLabIds: [],
    dockerReviewed: false,
    clusterInvestigated: false,
    terraformPlanned: false,
    gitopsReconciled: false,
  };
}

export function loadCloudNativeProgress(): CloudNativeProgress {
  try {
    const raw = localStorage.getItem(CLOUD_NATIVE_STORAGE_KEY);
    if (!raw) return emptyCloudNativeProgress();
    const parsed = JSON.parse(raw) as Partial<CloudNativeProgress>;
    return {
      completedLabIds: Array.isArray(parsed.completedLabIds) ? parsed.completedLabIds : [],
      dockerReviewed: parsed.dockerReviewed === true,
      clusterInvestigated: parsed.clusterInvestigated === true,
      terraformPlanned: parsed.terraformPlanned === true,
      gitopsReconciled: parsed.gitopsReconciled === true,
    };
  } catch {
    return emptyCloudNativeProgress();
  }
}

export function saveCloudNativeProgress(progress: CloudNativeProgress): void {
  localStorage.setItem(CLOUD_NATIVE_STORAGE_KEY, JSON.stringify(progress));
}

export function masteryFromCloudNative(progress: CloudNativeProgress) {
  const evidence = [
    progress.completedLabIds.length >= 4,
    progress.dockerReviewed,
    progress.clusterInvestigated,
    progress.terraformPlanned && progress.gitopsReconciled,
  ];
  const score = evidence.filter(Boolean).length;
  return {
    score,
    max: evidence.length,
    label: score >= 3 ? 'applied' : score >= 2 ? 'practicing' : 'started',
  };
}
