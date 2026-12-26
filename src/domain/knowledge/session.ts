import type { KnowledgeWorkspace, RevisionSession } from './types';
import { isDue } from './schedule';

export interface SessionItem {
  id: string;
  kind: 'card' | 'note' | 'lesson';
  prompt: string;
  answer: string;
}

export function selectSessionItemIds(
  workspace: KnowledgeWorkspace,
  source: RevisionSession['source'],
  input: {
    nowIso: string;
    collectionId?: string;
    topic?: string;
    bookmarkedLessonIds?: string[];
    missedLessonIds?: string[];
    missedQuestionIds?: string[];
  },
): string[] {
  if (source === 'due') {
    return workspace.cards
      .filter((card) => {
        const schedule = workspace.schedules.find((item) => item.cardId === card.id);
        return !card.archived && schedule && isDue(schedule, input.nowIso);
      })
      .map((card) => `card:${card.id}`);
  }

  if (source === 'collection' && input.collectionId) {
    const collection = workspace.collections.find((item) => item.id === input.collectionId);
    return (collection?.itemIds ?? []).filter((itemId) => itemId.startsWith('card:') || itemId.startsWith('note:') || itemId.startsWith('lesson:'));
  }

  if (source === 'topic' && input.topic) {
    const topic = input.topic.trim().toLowerCase();
    return [
      ...workspace.cards.filter((card) => !card.archived && card.topic.toLowerCase() === topic).map((card) => `card:${card.id}`),
      ...workspace.notes.filter((note) => !note.archived && note.topic.toLowerCase() === topic).map((note) => `note:${note.id}`),
    ];
  }

  if (source === 'mistakes') {
    const lessonIds = new Set(input.missedLessonIds ?? []);
    const questionIds = new Set(input.missedQuestionIds ?? []);
    return [
      ...workspace.cards
        .filter(
          (card) =>
            !card.archived &&
            ((card.sourceKind === 'question' && questionIds.has(card.sourceId)) ||
              (card.sourceKind === 'lesson' && lessonIds.has(card.sourceId))),
        )
        .map((card) => `card:${card.id}`),
      ...workspace.notes
        .filter((note) => !note.archived && note.sourceKind === 'lesson' && lessonIds.has(note.sourceId))
        .map((note) => `note:${note.id}`),
    ];
  }

  if (source === 'bookmarks') {
    return (input.bookmarkedLessonIds ?? []).map((lessonId) => `lesson:${lessonId}`);
  }

  if (source === 'notes') {
    return workspace.notes.filter((note) => !note.archived).map((note) => `note:${note.id}`);
  }

  return [];
}

export function resolveSessionItem(workspace: KnowledgeWorkspace, itemId: string, lessonTitle?: (id: string) => string): SessionItem | null {
  const [kind, ...rest] = itemId.split(':');
  const id = rest.join(':');
  if (kind === 'card') {
    const card = workspace.cards.find((item) => item.id === id);
    if (!card) return null;
    return { id: itemId, kind: 'card', prompt: card.prompt, answer: card.answer };
  }
  if (kind === 'note') {
    const note = workspace.notes.find((item) => item.id === id);
    if (!note) return null;
    return { id: itemId, kind: 'note', prompt: note.title, answer: note.content };
  }
  if (kind === 'lesson') {
    return {
      id: itemId,
      kind: 'lesson',
      prompt: `Recall the main idea of ${lessonTitle?.(id) ?? id} before you reopen the official lesson.`,
      answer: 'Reopen the official lesson and compare your recall with the published explanation.',
    };
  }
  return null;
}
