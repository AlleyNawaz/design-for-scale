export const API_VERSION = 'v1';
export const API_PREFIX = '/api/v1';

export const API_SCOPES = [
  'curriculum:read',
  'projects:read',
  'profile:read',
  'progress:read',
  'notes:read',
  'notes:write',
  'bookmarks:read',
  'bookmarks:write',
  'webhooks:manage',
] as const;

export type ApiScope = (typeof API_SCOPES)[number];

export const WEBHOOK_EVENTS = [
  'learning.progress.updated',
  'project.submission.created',
  'assessment.completed',
] as const;

export type WebhookEventName = (typeof WEBHOOK_EVENTS)[number];

export interface PlatformRequest {
  method: string;
  path: string;
  query: URLSearchParams;
  headers: Record<string, string>;
  body: string;
  ip: string;
}

export interface PlatformResponse {
  status: number;
  headers: Record<string, string>;
  body: string;
}

export interface FieldError {
  field: string;
  message: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    requestId: string;
    details?: FieldError[];
  };
}

export interface RateLimitConfig {
  anonymousPerMinute: number;
  authenticatedPerMinute: number;
  writePerMinute: number;
  tokenCreatePerMinute: number;
  webhookPerMinute: number;
  searchPerMinute: number;
  githubPerMinute: number;
}

export const DEFAULT_RATE_LIMITS: RateLimitConfig = {
  anonymousPerMinute: 60,
  authenticatedPerMinute: 120,
  writePerMinute: 30,
  tokenCreatePerMinute: 10,
  webhookPerMinute: 20,
  searchPerMinute: 20,
  githubPerMinute: 20,
};

export interface TokenRecord {
  id: string;
  userId: string;
  name: string;
  prefix: string;
  hash: string;
  scopes: ApiScope[];
  createdAt: string;
  expiresAt: string | null;
  revokedAt: string | null;
  lastUsedAt: string | null;
}

export interface UserRecord {
  id: string;
  displayName: string;
  createdAt: string;
}

export interface ProgressRecord {
  userId: string;
  lessonId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  updatedAt: string;
}

export interface NoteRecord {
  id: string;
  userId: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookmarkRecord {
  id: string;
  userId: string;
  targetType: 'lesson' | 'case' | 'project';
  targetId: string;
  createdAt: string;
}

export interface ProjectSubmissionRecord {
  id: string;
  userId: string;
  projectId: string;
  summary: string;
  createdAt: string;
}

export interface AssessmentRecord {
  id: string;
  userId: string;
  assessmentId: string;
  score: number;
  createdAt: string;
}

export interface WebhookEndpointRecord {
  id: string;
  userId: string;
  url: string;
  description: string;
  events: WebhookEventName[];
  secretHash: string;
  secretPrefix: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WebhookDeliveryRecord {
  id: string;
  endpointId: string;
  eventId: string;
  eventType: WebhookEventName;
  status: 'pending' | 'delivered' | 'failed' | 'dead_letter';
  attempts: number;
  lastStatusCode: number | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OutboxEvent {
  id: string;
  userId: string;
  type: WebhookEventName;
  createdAt: string;
  data: Record<string, string | number>;
  processed: boolean;
}

export interface PlatformMetrics {
  requestCount: number;
  errorCount: number;
  authFailureCount: number;
  rateLimitCount: number;
  webhookSuccessCount: number;
  webhookFailureCount: number;
  latencyMs: number[];
  byEndpoint: Record<string, number>;
}
