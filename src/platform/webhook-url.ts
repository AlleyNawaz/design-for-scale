import { ApiError } from './errors';

function ipv4Parts(hostname: string): number[] | null {
  const parts = hostname.split('.');
  if (parts.length !== 4) return null;
  const numbers = parts.map((part) => Number(part));
  if (numbers.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return null;
  return numbers;
}

function isPrivateIpv4(hostname: string): boolean {
  const parts = ipv4Parts(hostname);
  if (!parts) return false;
  const [a, b] = parts;
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
}

function isLoopbackHost(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
}

export function assertSafeWebhookUrl(raw: string, allowLoopback: boolean): URL {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new ApiError(400, 'validation_error', 'Request validation failed.', [
      { field: 'url', message: 'url must be an absolute http or https URL.' },
    ]);
  }
  if (parsed.username || parsed.password) {
    throw new ApiError(400, 'validation_error', 'Request validation failed.', [
      { field: 'url', message: 'url must not include credentials.' },
    ]);
  }
  const hostname = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  const loopback = isLoopbackHost(hostname);
  if (loopback) {
    if (!allowLoopback || parsed.protocol !== 'http:') {
      throw new ApiError(400, 'unsafe_webhook_url', 'Loopback webhook URLs are allowed only for local tests.');
    }
    return parsed;
  }
  if (parsed.protocol !== 'https:') {
    throw new ApiError(400, 'unsafe_webhook_url', 'Webhook URLs must use https.');
  }
  if (
    isPrivateIpv4(hostname) ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname === 'metadata.google.internal' ||
    hostname.includes(':')
  ) {
    throw new ApiError(400, 'unsafe_webhook_url', 'Webhook URLs cannot target private or metadata hosts.');
  }
  return parsed;
}
