import { describe, expect, it } from 'vitest';
import {
  IsolatedMemoryRepository,
  resolveProgressConflict,
  scoreQuizAnswers,
} from '../learning-repository';

describe('Step 28 multi-user learning repository & isolation', () => {
  it('blocks anonymous and cross-user access to private progress and quiz history', async () => {
    const repo = new IsolatedMemoryRepository();
    await repo.upsertProgress('user-a', {
      lessonId: 'LES-001',
      status: 'completed',
      updatedAt: '2026-12-26T10:00:00Z',
      completedAt: '2026-12-26T10:00:00Z',
    });

    await expect(repo.getProgress('', 'user-a')).rejects.toThrow(/Authentication required/i);
    await expect(repo.getProgress('user-b', 'user-a')).rejects.toThrow(/Forbidden/i);
    await expect(repo.listQuizAttempts('user-b', 'user-a')).rejects.toThrow(/Forbidden/i);

    const own = await repo.getProgress('user-a', 'user-a');
    expect(own).toHaveLength(1);
    expect(own[0].status).toBe('completed');
  });

  it('prevents duplicate lesson records and never downgrades completed progress', async () => {
    const repo = new IsolatedMemoryRepository();
    await repo.upsertProgress('user-a', {
      lessonId: 'LES-040',
      status: 'completed',
      updatedAt: '2026-12-26T10:00:00Z',
      completedAt: '2026-12-26T10:00:00Z',
    });
    await repo.upsertProgress('user-a', {
      lessonId: 'LES-040',
      status: 'in_progress',
      updatedAt: '2026-12-26T11:00:00Z',
      completedAt: null,
    });

    const records = await repo.getProgress('user-a', 'user-a');
    expect(records).toHaveLength(1);
    expect(records[0].status).toBe('completed');

    const resolved = resolveProgressConflict(
      { userId: 'u', lessonId: 'l', status: 'in_progress', updatedAt: '2026-12-26T09:00:00Z', completedAt: null, syncState: 'synced' },
      { userId: 'u', lessonId: 'l', status: 'in_progress', updatedAt: '2026-12-26T10:00:00Z', completedAt: null, syncState: 'synced' },
    );
    expect(resolved.updatedAt).toBe('2026-12-26T10:00:00Z');
  });

  it('computes quiz scores strictly on the server-side logic boundary', async () => {
    const repo = new IsolatedMemoryRepository();
    const key = { q1: 'a', q2: 'b', q3: 'c', q4: 'd' };
    expect(scoreQuizAnswers(key, { q1: 'a', q2: 'b', q3: 'x', q4: 'd' })).toBe(75);

    const attempt = await repo.submitQuizAttempt(
      'user-a',
      { quizId: 'qz-01', lessonId: 'LES-001', selectedAnswers: { q1: 'a', q2: 'b', q3: 'c', q4: 'x' } },
      key,
    );
    expect(attempt.serverScore).toBe(75);
    expect(attempt.userId).toBe('user-a');
  });
});
