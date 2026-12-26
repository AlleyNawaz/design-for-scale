import { z } from 'zod';

export const LessonStatusSchema = z.enum(['not_started', 'in_progress', 'completed']);
export type LessonStatus = z.infer<typeof LessonStatusSchema>;

export const SyncStateSchema = z.enum(['local_only', 'pending_sync', 'synced', 'sync_failed']);
export type SyncState = z.infer<typeof SyncStateSchema>;

export const ProgressRecordSchema = z.object({
  userId: z.string().min(1).max(128),
  lessonId: z.string().min(1).max(80),
  status: LessonStatusSchema,
  updatedAt: z.string().min(1),
  completedAt: z.string().nullable().default(null),
  syncState: SyncStateSchema.default('local_only'),
});
export type ProgressRecord = z.infer<typeof ProgressRecordSchema>;

export const QuizAttemptInputSchema = z.object({
  quizId: z.string().min(1).max(80),
  lessonId: z.string().min(1).max(80).nullable().default(null),
  selectedAnswers: z.record(z.string(), z.string()),
});
export type QuizAttemptInput = z.infer<typeof QuizAttemptInputSchema>;

export const QuizAttemptRecordSchema = QuizAttemptInputSchema.extend({
  id: z.string().min(1),
  userId: z.string().min(1),
  serverScore: z.number().min(0).max(100),
  submittedAt: z.string().min(1),
});
export type QuizAttemptRecord = z.infer<typeof QuizAttemptRecordSchema>;

/**
 * Deterministic conflict resolution:
 * - A completed status is never downgraded by an older/stale non-completed write.
 * - On equal status, the newer ISO updatedAt timestamp wins.
 */
export function resolveProgressConflict(
  existing: ProgressRecord,
  incoming: ProgressRecord,
): ProgressRecord {
  if (existing.userId !== incoming.userId || existing.lessonId !== incoming.lessonId) {
    throw new Error('Cannot merge progress records for different users or lessons.');
  }
  if (existing.status === 'completed' && incoming.status !== 'completed') {
    return existing;
  }
  if (incoming.status === 'completed' && existing.status !== 'completed') {
    return incoming;
  }
  return Date.parse(incoming.updatedAt) >= Date.parse(existing.updatedAt) ? incoming : existing;
}

/**
 * Pure server-side quiz scorer. Never trust a client-submitted score.
 */
export function scoreQuizAnswers(
  answerKey: Record<string, string>,
  selectedAnswers: Record<string, string>,
): number {
  const keys = Object.keys(answerKey);
  if (keys.length === 0) return 0;
  let correct = 0;
  for (const qId of keys) {
    if (selectedAnswers[qId] === answerKey[qId]) correct += 1;
  }
  return Math.round((correct / keys.length) * 10000) / 100;
}

export interface LearningRepository {
  getProgress(actorUserId: string, targetUserId: string): Promise<ProgressRecord[]>;
  upsertProgress(
    actorUserId: string,
    record: Omit<ProgressRecord, 'userId' | 'syncState'>,
  ): Promise<ProgressRecord>;
  submitQuizAttempt(
    actorUserId: string,
    input: QuizAttemptInput,
    answerKey: Record<string, string>,
  ): Promise<QuizAttemptRecord>;
  listQuizAttempts(actorUserId: string, targetUserId: string): Promise<QuizAttemptRecord[]>;
}

/**
 * Local in-memory reference repository enforcing strict actorUserId isolation.
 * Used for offline/anonymous mode and automated authorization tests.
 */
export class IsolatedMemoryRepository implements LearningRepository {
  private progress = new Map<string, ProgressRecord>();
  private quizAttempts: QuizAttemptRecord[] = [];

  private assertOwner(actorUserId: string, targetUserId: string): void {
    if (!actorUserId) throw new Error('Authentication required.');
    if (actorUserId !== targetUserId) throw new Error('Forbidden: cross-user access denied.');
  }

  async getProgress(actorUserId: string, targetUserId: string): Promise<ProgressRecord[]> {
    this.assertOwner(actorUserId, targetUserId);
    return [...this.progress.values()].filter((r) => r.userId === targetUserId);
  }

  async upsertProgress(
    actorUserId: string,
    record: Omit<ProgressRecord, 'userId' | 'syncState'>,
  ): Promise<ProgressRecord> {
    if (!actorUserId) throw new Error('Authentication required.');
    const incoming = ProgressRecordSchema.parse({
      ...record,
      userId: actorUserId,
      syncState: 'synced',
    });
    const key = `${actorUserId}::${incoming.lessonId}`;
    const existing = this.progress.get(key);
    const merged = existing ? resolveProgressConflict(existing, incoming) : incoming;
    this.progress.set(key, merged);
    return merged;
  }

  async submitQuizAttempt(
    actorUserId: string,
    input: QuizAttemptInput,
    answerKey: Record<string, string>,
  ): Promise<QuizAttemptRecord> {
    if (!actorUserId) throw new Error('Authentication required.');
    const valid = QuizAttemptInputSchema.parse(input);
    const serverScore = scoreQuizAnswers(answerKey, valid.selectedAnswers);
    const attempt: QuizAttemptRecord = {
      id: `qa-${this.quizAttempts.length + 1}`,
      userId: actorUserId,
      ...valid,
      serverScore,
      submittedAt: new Date().toISOString(),
    };
    this.quizAttempts.push(attempt);
    return attempt;
  }

  async listQuizAttempts(actorUserId: string, targetUserId: string): Promise<QuizAttemptRecord[]> {
    this.assertOwner(actorUserId, targetUserId);
    return this.quizAttempts.filter((a) => a.userId === targetUserId);
  }
}
