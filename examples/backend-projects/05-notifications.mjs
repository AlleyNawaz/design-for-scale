export function createNotificationBackend(sendFn) {
  const seen = new Map();
  return {
    dispatch({ idempotencyKey, channel, to, body, mutedChannels = [] }) {
      if (seen.has(idempotencyKey)) return seen.get(idempotencyKey);
      if (mutedChannels.includes(channel)) {
        const res = { ok: true, status: 'SKIPPED_MUTED' };
        seen.set(idempotencyKey, res);
        return res;
      }
      const sent = sendFn({ channel, to, body });
      const res = sent.ok ? { ok: true, status: 'SENT' } : { ok: false, status: 'FAILED' };
      seen.set(idempotencyKey, res);
      return res;
    },
  };
}
