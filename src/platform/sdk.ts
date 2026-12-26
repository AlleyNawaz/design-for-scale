export interface SdkOptions {
  baseUrl: string;
  token?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export class DesignForScaleApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId: string | null;

  constructor(status: number, code: string, message: string, requestId: string | null) {
    super(message);
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

export class DesignForScaleClient {
  private readonly baseUrl: string;
  private readonly token?: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options: SdkOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.token = options.token;
    this.timeoutMs = options.timeoutMs ?? 5000;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  listLessons(query: Record<string, string> = {}) {
    return this.request('GET', '/api/v1/lessons', query);
  }

  getLesson(id: string) {
    return this.request('GET', `/api/v1/lessons/${encodeURIComponent(id)}`);
  }

  getMe() {
    return this.request('GET', '/api/v1/me');
  }

  async listAllLessons(pageSize = 20) {
    const items: unknown[] = [];
    let page = 1;
    let totalPages = 1;
    while (page <= totalPages) {
      const payload = (await this.listLessons({ page: String(page), pageSize: String(pageSize) })) as {
        data: unknown[];
        pagination: { totalPages: number };
      };
      items.push(...payload.data);
      totalPages = payload.pagination.totalPages;
      page += 1;
    }
    return items;
  }

  private async request(method: string, path: string, query: Record<string, string> = {}, body?: unknown) {
    const url = new URL(path, `${this.baseUrl}/`);
    for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await this.fetchImpl(url, {
        method,
        headers: {
          accept: 'application/json',
          ...(this.token ? { authorization: `Bearer ${this.token}` } : {}),
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
      const payload = (await response.json()) as {
        error?: { code: string; message: string; requestId: string };
      };
      if (!response.ok) {
        throw new DesignForScaleApiError(
          response.status,
          payload.error?.code ?? 'request_failed',
          payload.error?.message ?? 'The request failed.',
          payload.error?.requestId ?? null,
        );
      }
      return payload;
    } finally {
      clearTimeout(timer);
    }
  }
}
