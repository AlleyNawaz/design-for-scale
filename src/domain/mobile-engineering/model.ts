export const MOBILE_ENGINEERING_SIMULATION_LABEL =
  'Educational simulation. This laboratory does not run a real device, emulator, push provider, signing identity, or application store.';

export const MOBILE_LABS = [
  { id: 'lifecycle', title: 'Lifecycle simulator', section: 'Lifecycle' },
  { id: 'navigation', title: 'Navigation explorer', section: 'Screens' },
  { id: 'state', title: 'State workbench', section: 'Screens' },
  { id: 'native-compare', title: 'iOS and Android comparison', section: 'Platforms' },
  { id: 'cross-platform', title: 'Cross-platform explorer', section: 'Platforms' },
  { id: 'api-lifecycle', title: 'API request lifecycle', section: 'Network' },
  { id: 'network-interrupt', title: 'Network interruption', section: 'Network' },
  { id: 'offline-sync', title: 'Offline-first sync', section: 'Offline' },
  { id: 'conflict', title: 'Conflict resolution', section: 'Offline' },
  { id: 'retry', title: 'Retry and backoff', section: 'Network' },
  { id: 'background', title: 'Background scheduling', section: 'Background' },
  { id: 'push', title: 'Push notification lifecycle', section: 'Background' },
  { id: 'permission', title: 'Permission decisions', section: 'Background' },
  { id: 'secure-storage', title: 'Secure storage explorer', section: 'Security' },
  { id: 'performance', title: 'Performance profiling', section: 'Performance' },
  { id: 'frames', title: 'Frame-drop simulator', section: 'Performance' },
  { id: 'memory', title: 'Memory management', section: 'Performance' },
  { id: 'accessibility', title: 'Accessibility audit', section: 'Access' },
  { id: 'testing', title: 'Testing strategy', section: 'Testing' },
  { id: 'release', title: 'Release pipeline', section: 'Release' },
] as const;

export type MobileLabId = (typeof MOBILE_LABS)[number]['id'];
