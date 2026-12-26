export function createMockAdapter() {
  const calls = [];
  return {
    calls,
    failNext: false,
    send(message) {
      calls.push(message);
      if (this.failNext) {
        this.failNext = false;
        return { ok: false, error: 'vendor_unavailable' };
      }
      return { ok: true };
    },
  };
}

export function createNotificationService(adapter = createMockAdapter()) {
  return {
    adapter,
    setPref() {
      throw new Error('NOT_IMPLEMENTED: setPref');
    },
    notify() {
      throw new Error('NOT_IMPLEMENTED: notify');
    },
    retry() {
      throw new Error('NOT_IMPLEMENTED: retry');
    },
  };
}
