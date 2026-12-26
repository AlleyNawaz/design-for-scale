export function routeNotification(msg, opts) {
  if (opts.seenIds.has(msg.id)) return { status: 'deduped', queue: null };
  if (msg.category === 'promo' && opts.optedOutPromo.has(msg.userId)) {
    return { status: 'suppressed', queue: null };
  }
  opts.seenIds.add(msg.id);
  const queue = msg.category === 'otp' ? 'priority-high' : 'bulk-standard';
  return { status: 'queued', queue };
}
