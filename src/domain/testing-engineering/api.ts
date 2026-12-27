export interface MockApiRequest {
  method: 'GET' | 'POST';
  path: string;
  token?: string;
  idempotencyKey?: string;
  body?: Record<string, unknown>;
  page?: number;
  timeoutMs?: number;
}

export interface MockApiResponse {
  status: number;
  headers: Record<string, string>;
  body: Record<string, unknown>;
  simulated: true;
}

const ITEMS = Array.from({ length: 5 }, (_, index) => ({ id: `item-${index + 1}`, name: `Item ${index + 1}` }));
const payments = new Map<string, { id: string; amountCents: number }>();

export function resetMockApi(): void {
  payments.clear();
}

export function isExternalUrl(path: string): boolean {
  return /^https?:\/\//i.test(path.trim());
}

export function handleMockApi(request: MockApiRequest): MockApiResponse {
  if (isExternalUrl(request.path)) {
    return {
      status: 400,
      headers: { 'content-type': 'application/json' },
      body: { error: 'External URLs are blocked. Use a controlled mock path such as /items or /payments.' },
      simulated: true,
    };
  }
  if ((request.timeoutMs ?? 1000) < 50) {
    return {
      status: 504,
      headers: { 'content-type': 'application/json' },
      body: { error: 'The mock dependency timed out.' },
      simulated: true,
    };
  }
  if (request.path === '/items' && request.method === 'GET') {
    const page = request.page && request.page > 0 ? request.page : 1;
    const size = 2;
    const start = (page - 1) * size;
    return {
      status: 200,
      headers: { 'content-type': 'application/json', 'x-total-count': String(ITEMS.length) },
      body: { items: ITEMS.slice(start, start + size), page, pageSize: size },
      simulated: true,
    };
  }
  if (request.path === '/secure' && request.method === 'GET') {
    if (!request.token) {
      return { status: 401, headers: { 'content-type': 'application/json' }, body: { error: 'Authentication required.' }, simulated: true };
    }
    if (request.token !== 'learner-token') {
      return { status: 403, headers: { 'content-type': 'application/json' }, body: { error: 'This token cannot read the resource.' }, simulated: true };
    }
    return { status: 200, headers: { 'content-type': 'application/json' }, body: { ok: true }, simulated: true };
  }
  if (request.path === '/payments' && request.method === 'POST') {
    const amount = request.body?.amountCents;
    if (typeof amount !== 'number' || !Number.isInteger(amount) || amount <= 0) {
      return { status: 400, headers: { 'content-type': 'application/json' }, body: { error: 'amountCents must be a positive integer.' }, simulated: true };
    }
    if (!request.idempotencyKey) {
      return { status: 400, headers: { 'content-type': 'application/json' }, body: { error: 'Idempotency-Key is required.' }, simulated: true };
    }
    const existing = payments.get(request.idempotencyKey);
    if (existing) {
      return { status: 200, headers: { 'content-type': 'application/json', 'idempotent-replay': 'true' }, body: existing, simulated: true };
    }
    const created = { id: `pay-${payments.size + 1}`, amountCents: amount };
    payments.set(request.idempotencyKey, created);
    return { status: 201, headers: { 'content-type': 'application/json' }, body: created, simulated: true };
  }
  return { status: 404, headers: { 'content-type': 'application/json' }, body: { error: 'Unknown mock route.' }, simulated: true };
}

export function validateMockResponse(
  response: MockApiResponse,
  expectedStatus: number,
  requiredField?: string,
): { ok: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (response.status !== expectedStatus) reasons.push(`Expected status ${expectedStatus}, received ${response.status}.`);
  if (requiredField && !(requiredField in response.body)) reasons.push(`Missing field ${requiredField}.`);
  return { ok: reasons.length === 0, reasons };
}
