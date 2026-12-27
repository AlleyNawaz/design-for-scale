export type LifecycleState = 'not_running' | 'foreground' | 'background' | 'suspended' | 'terminated';
export type LifecycleEvent = 'launch' | 'home' | 'resume' | 'suspend' | 'kill' | 'restore';

export interface LifecycleLab {
  state: LifecycleState;
  savedNote: string;
  restored: boolean;
  trace: string[];
}

export function emptyLifecycleLab(): LifecycleLab {
  return { state: 'not_running', savedNote: '', restored: false, trace: ['Process is not running.'] };
}

export function applyLifecycleEvent(lab: LifecycleLab, event: LifecycleEvent, note = ''): LifecycleLab {
  const next = { ...lab, trace: [...lab.trace] };
  const fail = (reason: string): LifecycleLab => ({ ...next, trace: [...next.trace, reason] });

  if (event === 'launch') {
    if (lab.state !== 'not_running' && lab.state !== 'terminated') return fail('Launch is valid only from not running or terminated.');
    next.state = 'foreground';
    next.restored = lab.state === 'terminated' && lab.savedNote.length > 0;
    next.trace.push(next.restored ? 'Cold start restored the saved note.' : 'Cold start opened the first screen.');
    return next;
  }
  if (event === 'home') {
    if (lab.state !== 'foreground') return fail('Only a foreground app can move to the background.');
    next.state = 'background';
    next.savedNote = note || lab.savedNote;
    next.trace.push('App left the foreground. Unsaved work must already be persisted.');
    return next;
  }
  if (event === 'suspend') {
    if (lab.state !== 'background') return fail('Suspension follows background, not a live foreground session.');
    next.state = 'suspended';
    next.trace.push('The OS suspended the process. Timers and open sockets are not guaranteed.');
    return next;
  }
  if (event === 'resume') {
    if (lab.state !== 'background' && lab.state !== 'suspended') return fail('Resume is valid from background or suspended.');
    next.state = 'foreground';
    next.trace.push('Warm resume returned to the foreground. Memory may still hold the previous screen.');
    return next;
  }
  if (event === 'kill') {
    if (lab.state === 'not_running' || lab.state === 'terminated') return fail('There is no live process to terminate.');
    next.state = 'terminated';
    next.trace.push('The process ended. In-memory state is gone. Only persisted state can return.');
    return next;
  }
  if (event === 'restore') {
    if (lab.state !== 'terminated') return fail('Restoration starts after termination.');
    next.state = 'foreground';
    next.restored = lab.savedNote.length > 0;
    next.trace.push(next.restored ? 'Restoration rebuilt the saved note.' : 'Restoration found no saved note.');
    return next;
  }
  return fail('Unknown lifecycle event.');
}

export interface NavScreen {
  id: string;
  title: string;
  draft: string;
}

export interface NavigationLab {
  stack: NavScreen[];
}

export function emptyNavigationLab(): NavigationLab {
  return { stack: [{ id: 'home', title: 'Home', draft: '' }] };
}

export function pushScreen(lab: NavigationLab, title: string): NavigationLab {
  const id = `screen-${lab.stack.length + 1}`;
  return { stack: [...lab.stack, { id, title, draft: '' }] };
}

export function popScreen(lab: NavigationLab): NavigationLab {
  if (lab.stack.length <= 1) return lab;
  return { stack: lab.stack.slice(0, -1) };
}

export function editDraft(lab: NavigationLab, draft: string): NavigationLab {
  const stack = lab.stack.map((screen, index) => (index === lab.stack.length - 1 ? { ...screen, draft } : screen));
  return { stack };
}

export function openDeepLink(_lab: NavigationLab, title: string): NavigationLab {
  return { stack: [{ id: 'home', title: 'Home', draft: '' }, { id: 'deep', title, draft: '' }] };
}

export type StateOwner = 'local' | 'lifted' | 'store';

export interface StateLab {
  owner: StateOwner;
  listValue: string;
  detailValue: string;
}

export function emptyStateLab(): StateLab {
  return { owner: 'local', listValue: 'Inbox', detailValue: 'Inbox' };
}

export function setStateOwner(lab: StateLab, owner: StateOwner): StateLab {
  return { ...lab, owner };
}

export function editList(lab: StateLab, value: string): StateLab {
  if (lab.owner === 'local') return { ...lab, listValue: value };
  return { ...lab, listValue: value, detailValue: value };
}

export function inspectStateSync(lab: StateLab): { ok: boolean; message: string } {
  if (lab.owner === 'local' && lab.listValue !== lab.detailValue) {
    return { ok: false, message: 'Local state diverged. The detail screen still shows the old value.' };
  }
  return { ok: true, message: `Both screens show ${lab.listValue}.` };
}

export const PLATFORM_MAP = [
  { concern: 'UI toolkit', ios: 'SwiftUI or UIKit', android: 'Jetpack Compose or Views' },
  { concern: 'Lifecycle', ios: 'Scene and view lifecycle', android: 'Activity and Fragment lifecycle' },
  { concern: 'Async work', ios: 'async/await and structured concurrency', android: 'Coroutines, StateFlow, and SharedFlow' },
  { concern: 'Local storage', ios: 'SwiftData, Core Data, Keychain', android: 'Room, DataStore, Keystore' },
  { concern: 'Background work', ios: 'BGTaskScheduler with OS limits', android: 'WorkManager with constraints' },
] as const;

export function comparePlatforms(concern: string): { ios: string; android: string } | null {
  return PLATFORM_MAP.find((item) => item.concern === concern) ?? null;
}

export type CrossStack = 'react-native' | 'flutter';

export function explainCrossPlatform(stack: CrossStack, nativeApi: boolean): { path: string; limit: string } {
  if (stack === 'react-native') {
    return {
      path: nativeApi
        ? 'JavaScript requests a native module through the bridge or the newer interop layer.'
        : 'JavaScript renders shared components and the native renderer draws platform views.',
      limit: 'A missing native module forces a platform-specific implementation. Shared UI does not erase OS rules.',
    };
  }
  return {
    path: nativeApi
      ? 'Dart calls a platform channel or a plugin that talks to the host OS.'
      : 'Dart builds a widget tree and Flutter paints it with its own renderer.',
    limit: 'A plugin can lag a new OS API. Custom painting still needs platform permission and lifecycle handling.',
  };
}

export type ApiPhase = 'idle' | 'in_flight' | 'success' | 'timeout' | 'cancelled' | 'unauthorized';

export interface ApiLab {
  phase: ApiPhase;
  hasToken: boolean;
  cancelled: boolean;
}

export function emptyApiLab(): ApiLab {
  return { phase: 'idle', hasToken: true, cancelled: false };
}

export function startApiRequest(lab: ApiLab): ApiLab {
  if (!lab.hasToken) return { ...lab, phase: 'unauthorized' };
  return { ...lab, phase: 'in_flight', cancelled: false };
}

export function finishApiRequest(lab: ApiLab, outcome: 'success' | 'timeout'): ApiLab {
  if (lab.phase !== 'in_flight') return lab;
  if (lab.cancelled) return { ...lab, phase: 'cancelled' };
  return { ...lab, phase: outcome };
}

export function cancelApiRequest(lab: ApiLab): ApiLab {
  if (lab.phase !== 'in_flight') return lab;
  return { ...lab, cancelled: true, phase: 'cancelled' };
}

export function expireToken(lab: ApiLab): ApiLab {
  return { ...lab, hasToken: false };
}

export function refreshToken(lab: ApiLab): ApiLab {
  return { ...lab, hasToken: true, phase: 'idle' };
}

export interface NetworkLab {
  online: boolean;
  pending: string[];
  delivered: string[];
}

export function emptyNetworkLab(): NetworkLab {
  return { online: true, pending: [], delivered: [] };
}

export function setOnline(lab: NetworkLab, online: boolean): NetworkLab {
  return { ...lab, online };
}

export function sendWhenPossible(lab: NetworkLab, message: string): NetworkLab {
  if (!lab.online) return { ...lab, pending: [...lab.pending, message] };
  return { ...lab, delivered: [...lab.delivered, message] };
}

export function flushPending(lab: NetworkLab): NetworkLab {
  if (!lab.online) return lab;
  return { ...lab, delivered: [...lab.delivered, ...lab.pending], pending: [] };
}

export interface SyncRecord {
  id: string;
  text: string;
  version: number;
  dirty: boolean;
}

export interface OfflineLab {
  online: boolean;
  local: SyncRecord;
  remote: SyncRecord;
  queue: string[];
  baseVersion: number;
}

export function emptyOfflineLab(): OfflineLab {
  const record = { id: 'note-1', text: 'Buy milk', version: 1, dirty: false };
  return { online: true, local: { ...record }, remote: { ...record }, queue: [], baseVersion: 1 };
}

export function editOffline(lab: OfflineLab, text: string): OfflineLab {
  const local = { ...lab.local, text, version: lab.baseVersion + 1, dirty: true };
  return { ...lab, local, queue: lab.queue.includes(local.id) ? lab.queue : [...lab.queue, local.id] };
}

export function editRemoteNote(lab: OfflineLab, text: string): OfflineLab {
  return { ...lab, remote: { ...lab.remote, text, version: lab.remote.version + 1, dirty: false } };
}

export function setOfflineOnline(lab: OfflineLab, online: boolean): OfflineLab {
  return { ...lab, online };
}

export function syncOffline(lab: OfflineLab): { lab: OfflineLab; message: string } {
  if (!lab.online) return { lab, message: 'Sync waits. The device is offline and the pending queue stays local.' };
  if (!lab.local.dirty) return { lab, message: 'Nothing to sync. Local and remote already match the last version.' };
  if (lab.remote.version > lab.baseVersion && lab.remote.text !== lab.local.text) {
    return { lab, message: 'Remote and local edits diverged. Sync stops and opens conflict resolution.' };
  }
  const synced = { ...lab.local, dirty: false };
  return {
    lab: { ...lab, local: synced, remote: { ...synced }, queue: [], baseVersion: synced.version },
    message: 'Pending operation uploaded. This is a client-side teaching model, not a multi-device cluster.',
  };
}

export type ConflictPolicy = 'last_write' | 'merge' | 'manual';

export interface ConflictLab {
  localText: string;
  remoteText: string;
  laterWrite: 'local' | 'remote';
  policy: ConflictPolicy;
  result: string;
}

export function emptyConflictLab(): ConflictLab {
  return { localText: 'Call Ana', remoteText: 'Call Ana at 6', laterWrite: 'remote', policy: 'manual', result: '' };
}

export function resolveConflict(lab: ConflictLab): ConflictLab {
  if (lab.policy === 'last_write') {
    const kept = lab.laterWrite === 'remote' ? lab.remoteText : lab.localText;
    return { ...lab, result: `Last write kept ${kept}. The other edit was discarded.` };
  }
  if (lab.policy === 'merge') return { ...lab, result: `${lab.localText} / ${lab.remoteText}` };
  return { ...lab, result: 'Manual review required before either edit is discarded.' };
}

export function backoffDelay(attempt: number, baseMs: number, capMs: number): number {
  const safeAttempt = Math.max(0, Math.min(attempt, 8));
  return Math.min(capMs, baseMs * 2 ** safeAttempt);
}

export function shouldRetry(status: number, attempt: number, maxAttempts: number): boolean {
  if (attempt >= maxAttempts) return false;
  return status === 408 || status === 429 || status >= 500;
}

export interface BackgroundLab {
  charging: boolean;
  network: boolean;
  batteryLow: boolean;
  scheduled: boolean;
  ran: boolean;
  reason: string;
}

export function emptyBackgroundLab(): BackgroundLab {
  return { charging: false, network: true, batteryLow: false, scheduled: false, ran: false, reason: 'No task scheduled.' };
}

export function scheduleBackground(lab: BackgroundLab): BackgroundLab {
  return { ...lab, scheduled: true, ran: false, reason: 'Task is scheduled. The OS still decides when it may run.' };
}

export function runBackground(lab: BackgroundLab): BackgroundLab {
  if (!lab.scheduled) return { ...lab, ran: false, reason: 'Nothing is scheduled.' };
  if (lab.batteryLow && !lab.charging) return { ...lab, ran: false, reason: 'Deferred. Battery is low and the device is not charging.' };
  if (!lab.network) return { ...lab, ran: false, reason: 'Deferred. The task requires a network and none is available.' };
  return { ...lab, ran: true, reason: 'The teaching OS allowed the task. A real device can still delay it.' };
}

export type PushPhase = 'permission_unknown' | 'denied' | 'registered' | 'received' | 'opened';

export interface PushLab {
  phase: PushPhase;
  payload: string;
}

export function emptyPushLab(): PushLab {
  return { phase: 'permission_unknown', payload: '' };
}

export function decidePushPermission(lab: PushLab, allow: boolean): PushLab {
  return { ...lab, phase: allow ? 'registered' : 'denied' };
}

export function receivePush(lab: PushLab, payload: string): PushLab {
  if (lab.phase !== 'registered' && lab.phase !== 'received' && lab.phase !== 'opened') return lab;
  return { ...lab, phase: 'received', payload };
}

export function openPush(lab: PushLab): PushLab {
  if (lab.phase !== 'received') return lab;
  return { ...lab, phase: 'opened' };
}

export type PermissionState = 'not_determined' | 'granted' | 'denied';

export interface PermissionLab {
  state: PermissionState;
  purposeShown: boolean;
}

export function emptyPermissionLab(): PermissionLab {
  return { state: 'not_determined', purposeShown: false };
}

export function showPermissionPurpose(lab: PermissionLab): PermissionLab {
  return { ...lab, purposeShown: true };
}

export function decidePermission(lab: PermissionLab, allow: boolean): PermissionLab {
  if (!lab.purposeShown) return lab;
  return { ...lab, state: allow ? 'granted' : 'denied' };
}

export type StoragePlace = 'user_defaults' | 'plain_file' | 'keychain' | 'keystore';

export function inspectStorage(place: StoragePlace, secret: boolean): { safe: boolean; message: string } {
  if (!secret) return { safe: true, message: 'Non-secret preferences can live in ordinary local storage.' };
  if (place === 'keychain' || place === 'keystore') {
    return { safe: true, message: 'A secret belongs in Keychain or Android Keystore, not in logs or screenshots.' };
  }
  return { safe: false, message: 'A token in preferences or a plain file is easy to copy from a backup or a debug dump.' };
}

export function startupKind(processAlive: boolean): 'warm' | 'cold' {
  return processAlive ? 'warm' : 'cold';
}

export function frameBudget(workMs: number, budgetMs = 16): { dropped: boolean; message: string } {
  if (workMs <= budgetMs) return { dropped: false, message: `Work of ${workMs} ms fits the ${budgetMs} ms frame budget.` };
  return { dropped: true, message: `Work of ${workMs} ms missed the ${budgetMs} ms budget. The UI thread dropped a frame.` };
}

export interface MemoryLab {
  observers: number;
  leaked: boolean;
}

export function emptyMemoryLab(): MemoryLab {
  return { observers: 0, leaked: false };
}

export function addObserver(lab: MemoryLab): MemoryLab {
  return { observers: lab.observers + 1, leaked: true };
}

export function removeObserver(lab: MemoryLab): MemoryLab {
  const observers = Math.max(0, lab.observers - 1);
  return { observers, leaked: observers > 0 };
}

export interface AccessCheck {
  id: string;
  label: string;
  pass: boolean;
}

export function auditAccessibility(checks: AccessCheck[]): { passed: number; failed: string[] } {
  const failed = checks.filter((item) => !item.pass).map((item) => item.label);
  return { passed: checks.length - failed.length, failed };
}

export function chooseTestLayer(bug: 'logic' | 'screen' | 'device'): string {
  if (bug === 'logic') return 'Start with a unit test of the rule. Do not open a device farm for a pure function.';
  if (bug === 'screen') return 'Add a UI test for the visible state. Keep selectors on labels and roles.';
  return 'Use a device or emulator check for lifecycle, permission, or OS version behavior.';
}

export type ReleaseStage = 'source' | 'built' | 'signed' | 'beta' | 'staged' | 'halted';

export interface ReleaseLab {
  stage: ReleaseStage;
  crashSpike: boolean;
}

export function emptyReleaseLab(): ReleaseLab {
  return { stage: 'source', crashSpike: false };
}

export function advanceRelease(lab: ReleaseLab): ReleaseLab {
  if (lab.crashSpike && (lab.stage === 'beta' || lab.stage === 'staged')) return { ...lab, stage: 'halted' };
  if (lab.stage === 'source') return { ...lab, stage: 'built' };
  if (lab.stage === 'built') return { ...lab, stage: 'signed' };
  if (lab.stage === 'signed') return { ...lab, stage: 'beta' };
  if (lab.stage === 'beta') return { ...lab, stage: 'staged' };
  return lab;
}

export function markCrashSpike(lab: ReleaseLab): ReleaseLab {
  return { ...lab, crashSpike: true };
}
