// Project 07: Event-Driven Cloud Queue Worker with Retry + DLQ
export function processCloudEvent(evt, maxRetries, handler) {
  for (let i = 1; i <= maxRetries; i++) {
    try {
      handler(evt);
      return { status: 'ok', attempts: i };
    } catch {
      // retry
    }
  }
  return { status: 'dlq', attempts: maxRetries };
}
