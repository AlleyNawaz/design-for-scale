import { beforeEach, describe, expect, it } from 'vitest';
import { validateKnowledgeCatalog } from '@/domain/knowledge/validate';
import { emptySchedule, isDue, scheduleReview } from '@/domain/knowledge/schedule';
import { exportWorkspaceJson, importWorkspaceJson } from '@/domain/knowledge/export';
import { createNote, emptyWorkspace, sanitizePlainText } from '@/domain/knowledge/store';
import { searchWorkspace } from '@/domain/knowledge/search';
import { recommendRevision } from '@/domain/knowledge/recommend';
import { selectSessionItemIds } from '@/domain/knowledge/session';
import { searchPlatform } from '@/domain/search';
import { IsolatedMemoryKnowledgeRepository } from '@/services/knowledge-repository';

describe('knowledge workspace domain', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('validates official examples, scheduling, export, and owner search', () => {
    expect(validateKnowledgeCatalog()).toEqual([]);
  });

  it('schedules SM-2 intervals from real ratings and does not invent history', () => {
    const start = emptySchedule('card-1', '2026-01-01T00:00:00.000Z');
    expect(isDue(start, '2026-01-01T00:00:00.000Z')).toBe(true);
    const first = scheduleReview(start, 'good', new Date('2026-01-01T00:00:00.000Z'));
    expect(first.intervalDays).toBe(1);
    expect(first.dueAt).toBe('2026-01-02T00:00:00.000Z');
    const second = scheduleReview(first, 'good', new Date('2026-01-02T00:00:00.000Z'));
    expect(second.intervalDays).toBe(6);
    const failed = scheduleReview(second, 'again', new Date('2026-01-08T00:00:00.000Z'));
    expect(failed.repetitions).toBe(0);
    expect(failed.intervalDays).toBe(1);
    expect(failed.ease).toBeGreaterThanOrEqual(1.3);
  });

  it('keeps private notes out of public platform search', () => {
    const workspace = emptyWorkspace();
    workspace.notes.push(
      createNote({
        title: 'Private xylophone indexing note',
        content: 'This private explanation must stay out of public search.',
        topic: 'databases',
        sourceKind: 'lesson',
        sourceId: 'LES-059',
        tags: ['index'],
      }),
    );
    expect(searchWorkspace(workspace, 'xylophone')).toHaveLength(1);
    expect(searchPlatform('xylophone')).toEqual([]);
  });

  it('exports, sanitizes, and skips duplicate imports', () => {
    const workspace = emptyWorkspace();
    const note = createNote({
      title: '<b>Index note</b>',
      content: 'An index avoids a full scan.',
      topic: 'databases',
      sourceKind: 'free',
      sourceId: '',
      tags: [],
    });
    workspace.notes.push(note);
    const exported = exportWorkspaceJson(workspace);
    const first = importWorkspaceJson(exported, emptyWorkspace());
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.workspace.notes[0]?.title).toBe('Index note');
    const second = importWorkspaceJson(exported, first.workspace);
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.workspace.notes).toHaveLength(1);
    expect(second.imported).toBe(0);
    expect(sanitizePlainText('<script>alert(1)</script>Safe', 40)).toBe('alert(1)Safe');
  });

  it('builds recommendations only from real due cards and bookmarks', () => {
    const empty = recommendRevision(emptyWorkspace(), {
      nowIso: '2026-01-01T00:00:00.000Z',
      weakLessonIds: [],
      bookmarkedLessonIds: [],
    });
    expect(empty).toEqual([]);
    const withBookmark = recommendRevision(emptyWorkspace(), {
      nowIso: '2026-01-01T00:00:00.000Z',
      weakLessonIds: [],
      bookmarkedLessonIds: ['LES-001'],
    });
    expect(withBookmark[0]?.id).toBe('bookmarked-lessons');
  });

  it('selects due cards for a revision session without fabricating items', () => {
    const workspace = emptyWorkspace();
    workspace.cards.push({
      id: 'card-1',
      format: 'definition',
      prompt: 'What problem does database indexing solve?',
      answer: 'An index helps locate records without scanning every row.',
      explanation: '',
      topic: 'databases',
      difficulty: 'beginner',
      tags: [],
      sourceKind: 'free',
      sourceId: '',
      collectionIds: [],
      archived: false,
      visibility: 'private',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    });
    workspace.schedules.push(emptySchedule('card-1', '2026-01-01T00:00:00.000Z'));
    expect(selectSessionItemIds(workspace, 'due', { nowIso: '2026-01-01T00:00:00.000Z' })).toEqual(['card:card-1']);
  });

  it('denies another learner access to a private workspace', () => {
    const repo = new IsolatedMemoryKnowledgeRepository();
    repo.saveNote('learner-a', createNote({
      title: 'Private note',
      content: 'Only learner A should read this.',
      topic: 'security',
      sourceKind: 'free',
      sourceId: '',
      tags: [],
    }));
    expect(() => repo.getWorkspace('learner-b', 'learner-a')).toThrow(/Forbidden/);
    expect(() => repo.search('learner-b', 'learner-a', 'Private')).toThrow(/Forbidden/);
    expect(repo.search('learner-a', 'learner-a', 'Private')).toHaveLength(1);
  });
});
