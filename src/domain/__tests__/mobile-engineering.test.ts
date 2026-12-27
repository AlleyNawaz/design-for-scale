import { describe, expect, it } from 'vitest';
import {
  MOBILE_CHALLENGES,
  MOBILE_COURSE_MODULES,
  MOBILE_LABS,
  MOBILE_PATHS,
  addObserver,
  advanceRelease,
  applyLifecycleEvent,
  auditAccessibility,
  backoffDelay,
  cancelApiRequest,
  chooseTestLayer,
  comparePlatforms,
  decidePermission,
  decidePushPermission,
  editDraft,
  editList,
  editOffline,
  editRemoteNote,
  emptyApiLab,
  emptyBackgroundLab,
  emptyConflictLab,
  emptyLifecycleLab,
  emptyMemoryLab,
  emptyNavigationLab,
  emptyNetworkLab,
  emptyOfflineLab,
  emptyPermissionLab,
  emptyPushLab,
  emptyReleaseLab,
  emptyStateLab,
  explainCrossPlatform,
  expireToken,
  finishApiRequest,
  flushPending,
  frameBudget,
  inspectStateSync,
  inspectStorage,
  markCrashSpike,
  openDeepLink,
  openPush,
  popScreen,
  pushScreen,
  receivePush,
  refreshToken,
  removeObserver,
  resolveConflict,
  runBackground,
  scheduleBackground,
  sendWhenPossible,
  setOfflineOnline,
  setOnline,
  setStateOwner,
  shouldRetry,
  showPermissionPurpose,
  startApiRequest,
  startupKind,
  syncOffline,
} from '@/domain/mobile-engineering';

describe('mobile engineering engines', () => {
  it('lists twenty laboratories, sixteen modules, and ten paths', () => {
    expect(MOBILE_LABS).toHaveLength(20);
    expect(MOBILE_COURSE_MODULES).toHaveLength(16);
    expect(MOBILE_PATHS).toHaveLength(10);
    expect(MOBILE_CHALLENGES).toHaveLength(3);
    expect(MOBILE_COURSE_MODULES.map((item) => item.id)).toContain('offline');
    const offline = MOBILE_COURSE_MODULES.find((item) => item.id === 'offline');
    expect(offline?.technical).toMatch(/Notes:/);
    expect(offline?.technical).toMatch(/Expenses:/);
    expect(offline?.technical).toMatch(/Tasks:/);
    expect(offline?.technical).toMatch(/Messages:/);
    expect(MOBILE_COURSE_MODULES.find((item) => item.id === 'ios')?.code).toMatch(/URLSession/);
    expect(MOBILE_COURSE_MODULES.find((item) => item.id === 'android')?.code).toMatch(/NotesViewModel/);
  });

  it('restores a saved note after termination and rejects an invalid launch', () => {
    let lab = emptyLifecycleLab();
    lab = applyLifecycleEvent(lab, 'launch');
    lab = applyLifecycleEvent(lab, 'home', 'Buy milk');
    lab = applyLifecycleEvent(lab, 'kill');
    lab = applyLifecycleEvent(lab, 'restore');
    expect(lab.state).toBe('foreground');
    expect(lab.restored).toBe(true);
    expect(lab.savedNote).toBe('Buy milk');
    const invalid = applyLifecycleEvent(lab, 'launch');
    expect(invalid.trace.at(-1)).toMatch(/Launch is valid only/);
  });

  it('keeps navigation drafts and rebuilds a deep-link stack', () => {
    let lab = emptyNavigationLab();
    lab = pushScreen(lab, 'Details');
    lab = editDraft(lab, 'Gift wrap');
    expect(lab.stack.at(-1)?.draft).toBe('Gift wrap');
    lab = popScreen(lab);
    expect(lab.stack).toHaveLength(1);
    lab = openDeepLink(lab, 'Order 18');
    expect(lab.stack.map((screen) => screen.title)).toEqual(['Home', 'Order 18']);
    expect(popScreen(emptyNavigationLab()).stack).toHaveLength(1);
  });

  it('shows local state divergence and keeps lifted state in sync', () => {
    const local = editList(emptyStateLab(), 'Archive');
    expect(inspectStateSync(local).ok).toBe(false);
    const lifted = editList(setStateOwner(emptyStateLab(), 'lifted'), 'Archive');
    expect(inspectStateSync(lifted).ok).toBe(true);
  });

  it('compares native platforms and explains cross-platform limits', () => {
    expect(comparePlatforms('Local storage')?.ios).toContain('Keychain');
    expect(comparePlatforms('unknown')).toBeNull();
    expect(explainCrossPlatform('react-native', true).path).toMatch(/native module/);
    expect(explainCrossPlatform('flutter', false).path).toMatch(/widget tree/);
  });

  it('cancels an API request and fails closed without a token', () => {
    let lab = startApiRequest(emptyApiLab());
    lab = cancelApiRequest(lab);
    expect(lab.phase).toBe('cancelled');
    expect(finishApiRequest(emptyApiLab(), 'success').phase).toBe('idle');
    expect(startApiRequest(expireToken(emptyApiLab())).phase).toBe('unauthorized');
    expect(refreshToken(expireToken(emptyApiLab())).hasToken).toBe(true);
  });

  it('queues offline messages and flushes them after reconnect', () => {
    let lab = setOnline(emptyNetworkLab(), false);
    lab = sendWhenPossible(lab, 'hello');
    expect(lab.pending).toEqual(['hello']);
    expect(flushPending(lab).pending).toEqual(['hello']);
    lab = flushPending(setOnline(lab, true));
    expect(lab.delivered).toEqual(['hello']);
    expect(lab.pending).toEqual([]);
  });

  it('edits a note offline and syncs only after reconnect', () => {
    let lab = setOfflineOnline(emptyOfflineLab(), false);
    lab = editOffline(lab, 'Buy oat milk');
    expect(lab.local.text).toBe('Buy oat milk');
    expect(syncOffline(lab).message).toMatch(/offline/);
    lab = setOfflineOnline(lab, true);
    const synced = syncOffline(lab);
    expect(synced.lab.local.dirty).toBe(false);
    expect(synced.message).toMatch(/client-side teaching model/);
  });

  it('stops sync when a remote edit diverges from the offline local edit', () => {
    let lab = setOfflineOnline(emptyOfflineLab(), false);
    lab = editOffline(lab, 'Buy oat milk');
    lab = editRemoteNote(lab, 'Buy oat milk and eggs');
    lab = setOfflineOnline(lab, true);
    const synced = syncOffline(lab);
    expect(synced.lab.local.dirty).toBe(true);
    expect(synced.lab.queue).toEqual(['note-1']);
    expect(synced.message).toMatch(/conflict resolution/);
  });

  it('resolves conflicts with last-write, merge, and manual review', () => {
    expect(resolveConflict({ ...emptyConflictLab(), policy: 'last_write' }).result).toContain('Call Ana at 6');
    expect(resolveConflict({ ...emptyConflictLab(), policy: 'merge' }).result).toContain('/');
    expect(resolveConflict(emptyConflictLab()).result).toMatch(/Manual review/);
  });

  it('caps backoff and refuses a 400 retry', () => {
    expect(backoffDelay(0, 200, 2000)).toBe(200);
    expect(backoffDelay(4, 200, 2000)).toBe(2000);
    expect(shouldRetry(503, 0, 4)).toBe(true);
    expect(shouldRetry(400, 0, 4)).toBe(false);
    expect(shouldRetry(503, 4, 4)).toBe(false);
  });

  it('defers background work on low battery and runs after charging', () => {
    let lab = scheduleBackground({ ...emptyBackgroundLab(), batteryLow: true });
    lab = runBackground(lab);
    expect(lab.ran).toBe(false);
    lab = runBackground({ ...lab, charging: true });
    expect(lab.ran).toBe(true);
  });

  it('registers push only after permission and requires a purpose for location', () => {
    expect(receivePush(emptyPushLab(), 'New message').phase).toBe('permission_unknown');
    let push = decidePushPermission(emptyPushLab(), true);
    push = receivePush(push, 'New message');
    expect(openPush(push).phase).toBe('opened');
    expect(decidePermission(emptyPermissionLab(), true).state).toBe('not_determined');
    expect(decidePermission(showPermissionPurpose(emptyPermissionLab()), true).state).toBe('granted');
  });

  it('rejects a secret in preferences and clears a memory leak', () => {
    expect(inspectStorage('user_defaults', true).safe).toBe(false);
    expect(inspectStorage('keychain', true).safe).toBe(true);
    const leaked = addObserver(emptyMemoryLab());
    expect(leaked.leaked).toBe(true);
    expect(removeObserver(leaked).leaked).toBe(false);
  });

  it('labels startup, frames, accessibility, tests, and release halt', () => {
    expect(startupKind(false)).toBe('cold');
    expect(frameBudget(28).dropped).toBe(true);
    expect(auditAccessibility([{ id: 'label', label: 'Pay button has a name', pass: false }]).failed).toHaveLength(1);
    expect(chooseTestLayer('logic')).toMatch(/unit test/);
    let release = emptyReleaseLab();
    release = advanceRelease(advanceRelease(advanceRelease(release)));
    expect(release.stage).toBe('beta');
    release = advanceRelease(markCrashSpike(release));
    expect(release.stage).toBe('halted');
  });
});
