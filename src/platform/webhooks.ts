import { hmacSha256Hex, randomId, timingSafeEqualHex } from './crypto';
import type { PlatformRuntime } from './runtime';
import type { OutboxEvent, WebhookEndpointRecord } from './types';

export const WEBHOOK_TOLERANCE_SECONDS = 300;

export async function signWebhookPayload(
  secret: string,
  timestamp: string,
  rawBody: string,
): Promise<string> {
  return hmacSha256Hex(secret, `${timestamp}.${rawBody}`);
}

export async function verifyWebhookSignature(options: {
  secret: string;
  timestamp: string;
  rawBody: string;
  signatureHeader: string;
  nowSeconds: number;
}): Promise<boolean> {
  const timestamp = Number(options.timestamp);
  if (!Number.isInteger(timestamp)) return false;
  if (Math.abs(options.nowSeconds - timestamp) > WEBHOOK_TOLERANCE_SECONDS) return false;
  const expected = await signWebhookPayload(options.secret, options.timestamp, options.rawBody);
  const provided = options.signatureHeader.startsWith('v1=')
    ? options.signatureHeader.slice(3)
    : options.signatureHeader;
  return timingSafeEqualHex(expected, provided);
}

function eventPayload(event: OutboxEvent): string {
  return JSON.stringify({
    id: event.id,
    type: event.type,
    createdAt: event.createdAt,
    data: event.data,
  });
}

async function deliverOnce(
  runtime: PlatformRuntime,
  endpoint: WebhookEndpointRecord,
  event: OutboxEvent,
  secret: string,
): Promise<{ ok: boolean; statusCode: number | null; error: string | null }> {
  const rawBody = eventPayload(event);
  const timestamp = String(Math.floor(runtime.now() / 1000));
  const signature = await signWebhookPayload(secret, timestamp, rawBody);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), runtime.webhookTimeoutMs);
  try {
    const response = await runtime.fetchImpl(endpoint.url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-dfs-webhook-id': event.id,
        'x-dfs-webhook-timestamp': timestamp,
        'x-dfs-webhook-signature': `v1=${signature}`,
      },
      body: rawBody,
      signal: controller.signal,
    });
    if (response.status >= 200 && response.status < 300) {
      return { ok: true, statusCode: response.status, error: null };
    }
    return { ok: false, statusCode: response.status, error: `HTTP ${response.status}` };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'delivery_failed';
    return { ok: false, statusCode: null, error: message.slice(0, 180) };
  } finally {
    clearTimeout(timer);
  }
}

export async function flushWebhookDeliveries(runtime: PlatformRuntime): Promise<void> {
  const pending = runtime.store.outbox.filter((event) => !event.processed);
  for (const event of pending) {
    const endpoints = [...runtime.store.webhooks.values()].filter(
      (endpoint) =>
        endpoint.userId === event.userId &&
        endpoint.active &&
        endpoint.events.includes(event.type),
    );
    for (const endpoint of endpoints) {
      const secret = runtime.store.webhookSecrets.get(endpoint.id);
      if (!secret) continue;
      const deliveryId = randomId('dlv');
      const createdAt = new Date(runtime.now()).toISOString();
      runtime.store.deliveries.set(deliveryId, {
        id: deliveryId,
        endpointId: endpoint.id,
        eventId: event.id,
        eventType: event.type,
        status: 'pending',
        attempts: 0,
        lastStatusCode: null,
        lastError: null,
        createdAt,
        updatedAt: createdAt,
      });
      let delivered = false;
      for (let attempt = 1; attempt <= runtime.webhookMaxAttempts; attempt += 1) {
        const result = await deliverOnce(runtime, endpoint, event, secret);
        const current = runtime.store.deliveries.get(deliveryId)!;
        current.attempts = attempt;
        current.lastStatusCode = result.statusCode;
        current.lastError = result.error;
        current.updatedAt = new Date(runtime.now()).toISOString();
        if (result.ok) {
          current.status = 'delivered';
          runtime.store.metrics.webhookSuccessCount += 1;
          delivered = true;
          break;
        }
        runtime.store.metrics.webhookFailureCount += 1;
        if (attempt < runtime.webhookMaxAttempts) {
          await runtime.sleep(runtime.webhookBackoffMs[attempt - 1] ?? 50);
        }
      }
      if (!delivered) {
        const current = runtime.store.deliveries.get(deliveryId)!;
        current.status = 'dead_letter';
        endpoint.active = false;
        endpoint.updatedAt = new Date(runtime.now()).toISOString();
      }
    }
    event.processed = true;
  }
}
