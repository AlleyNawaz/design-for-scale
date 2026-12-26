import type { ApiErrorBody, FieldError, PlatformResponse } from './types';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: FieldError[];

  constructor(status: number, code: string, message: string, details?: FieldError[]) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function jsonResponse(
  status: number,
  payload: unknown,
  headers: Record<string, string> = {},
): PlatformResponse {
  return {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...headers,
    },
    body: JSON.stringify(payload),
  };
}

export function errorResponse(
  requestId: string,
  error: ApiError,
  headers: Record<string, string> = {},
): PlatformResponse {
  const body: ApiErrorBody = {
    error: {
      code: error.code,
      message: error.message,
      requestId,
      ...(error.details ? { details: error.details } : {}),
    },
  };
  return jsonResponse(error.status, body, headers);
}

export function parseJsonObject(raw: string): Record<string, unknown> {
  if (!raw.trim()) {
    throw new ApiError(400, 'invalid_json', 'Request body must be a JSON object.');
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new ApiError(400, 'invalid_json', 'Request body must be a JSON object.');
    }
    return parsed as Record<string, unknown>;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, 'invalid_json', 'Request body must be valid JSON.');
  }
}

export function requireString(
  body: Record<string, unknown>,
  field: string,
  options: { min?: number; max?: number } = {},
): string {
  const value = body[field];
  if (typeof value !== 'string') {
    throw new ApiError(400, 'validation_error', 'Request validation failed.', [
      { field, message: `${field} must be a string.` },
    ]);
  }
  const trimmed = value.trim();
  const min = options.min ?? 1;
  const max = options.max ?? 500;
  if (trimmed.length < min || trimmed.length > max) {
    throw new ApiError(400, 'validation_error', 'Request validation failed.', [
      { field, message: `${field} must be between ${min} and ${max} characters.` },
    ]);
  }
  return trimmed;
}
