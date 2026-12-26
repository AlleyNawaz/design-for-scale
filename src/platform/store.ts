import type {
  AssessmentRecord,
  BookmarkRecord,
  NoteRecord,
  OutboxEvent,
  PlatformMetrics,
  ProgressRecord,
  ProjectSubmissionRecord,
  TokenRecord,
  UserRecord,
  WebhookDeliveryRecord,
  WebhookEndpointRecord,
} from './types';

export class PlatformStore {
  users = new Map<string, UserRecord>();
  tokens = new Map<string, TokenRecord>();
  tokenHashes = new Map<string, string>();
  progress = new Map<string, ProgressRecord>();
  notes = new Map<string, NoteRecord>();
  bookmarks = new Map<string, BookmarkRecord>();
  submissions = new Map<string, ProjectSubmissionRecord>();
  assessments = new Map<string, AssessmentRecord>();
  webhooks = new Map<string, WebhookEndpointRecord>();
  webhookSecrets = new Map<string, string>();
  deliveries = new Map<string, WebhookDeliveryRecord>();
  outbox: OutboxEvent[] = [];
  metrics: PlatformMetrics = {
    requestCount: 0,
    errorCount: 0,
    authFailureCount: 0,
    rateLimitCount: 0,
    webhookSuccessCount: 0,
    webhookFailureCount: 0,
    latencyMs: [],
    byEndpoint: {},
  };
}

export function progressKey(userId: string, lessonId: string): string {
  return `${userId}:${lessonId}`;
}
