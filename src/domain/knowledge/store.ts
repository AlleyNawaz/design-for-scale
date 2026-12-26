import { isSafeHttpUrl } from '@/domain/projects-portfolio';
import {
  KNOWLEDGE_STORAGE_KEY,
  type BookmarkMeta,
  type CardSchedule,
  type CollectionItem,
  type KnowledgeCollection,
  type KnowledgeConnection,
  type KnowledgeNote,
  type KnowledgeWorkspace,
  type LearningReference,
  type ReviewEvent,
  type RevisionCard,
  type RevisionSession,
  type SavedCodeExample,
} from './types';
import { emptySchedule } from './schedule';

export function emptyWorkspace(): KnowledgeWorkspace {
  return {
    version: 1,
    notes: [],
    bookmarkMeta: [],
    collections: [],
    collectionItems: [],
    cards: [],
    schedules: [],
    reviewEvents: [],
    sessions: [],
    codeExamples: [],
    references: [],
    connections: [],
  };
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export function loadWorkspace(): KnowledgeWorkspace {
  try {
    const raw = localStorage.getItem(KNOWLEDGE_STORAGE_KEY);
    if (!raw) return emptyWorkspace();
    const parsed = JSON.parse(raw) as Partial<KnowledgeWorkspace>;
    return {
      version: 1,
      notes: asArray<KnowledgeNote>(parsed.notes),
      bookmarkMeta: asArray<BookmarkMeta>(parsed.bookmarkMeta),
      collections: asArray<KnowledgeCollection>(parsed.collections),
      collectionItems: asArray<CollectionItem>(parsed.collectionItems),
      cards: asArray<RevisionCard>(parsed.cards),
      schedules: asArray<CardSchedule>(parsed.schedules),
      reviewEvents: asArray<ReviewEvent>(parsed.reviewEvents),
      sessions: asArray<RevisionSession>(parsed.sessions),
      codeExamples: asArray<SavedCodeExample>(parsed.codeExamples),
      references: asArray<LearningReference>(parsed.references),
      connections: asArray<KnowledgeConnection>(parsed.connections),
    };
  } catch {
    return emptyWorkspace();
  }
}

export function saveWorkspace(workspace: KnowledgeWorkspace): { ok: true } | { ok: false; error: string } {
  try {
    localStorage.setItem(KNOWLEDGE_STORAGE_KEY, JSON.stringify(workspace));
    return { ok: true };
  } catch {
    return { ok: false, error: 'The workspace could not be saved in this browser.' };
  }
}

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function upsertNote(workspace: KnowledgeWorkspace, note: KnowledgeNote): KnowledgeWorkspace {
  const exists = workspace.notes.some((item) => item.id === note.id);
  return {
    ...workspace,
    notes: exists ? workspace.notes.map((item) => (item.id === note.id ? note : item)) : [note, ...workspace.notes],
  };
}

export function createNote(
  input: Pick<KnowledgeNote, 'title' | 'content' | 'topic' | 'sourceKind' | 'sourceId' | 'tags'>,
): KnowledgeNote {
  const stamp = nowIso();
  return {
    id: newId('note'),
    title: input.title.trim(),
    content: input.content.trim(),
    topic: input.topic.trim(),
    sourceKind: input.sourceKind,
    sourceId: input.sourceId.trim(),
    tags: input.tags.map((tag) => tag.trim()).filter(Boolean).slice(0, 12),
    collectionIds: [],
    pinned: false,
    archived: false,
    visibility: 'private',
    createdAt: stamp,
    updatedAt: stamp,
  };
}

export function ensureSchedule(workspace: KnowledgeWorkspace, cardId: string): KnowledgeWorkspace {
  if (workspace.schedules.some((item) => item.cardId === cardId)) return workspace;
  return { ...workspace, schedules: [...workspace.schedules, emptySchedule(cardId, nowIso())] };
}

export function validateReferenceUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return 'A URL is required.';
  if (!isSafeHttpUrl(trimmed) || trimmed.length > 500) return 'Only http:// or https:// URLs are allowed.';
  return null;
}

export function sanitizePlainText(value: string, max: number): string {
  return value.replace(/<[^>]*>/g, '').trim().slice(0, max);
}

export function deleteNote(workspace: KnowledgeWorkspace, noteId: string): KnowledgeWorkspace {
  return {
    ...workspace,
    notes: workspace.notes.filter((item) => item.id !== noteId),
    connections: workspace.connections.filter((item) => item.fromId !== noteId && item.toId !== noteId),
    collections: workspace.collections.map((collection) => ({
      ...collection,
      itemIds: collection.itemIds.filter((itemId) => itemId !== `note:${noteId}`),
    })),
  };
}

export function recordBookmarkSaved(lessonId: string, savedAt = nowIso()): void {
  const workspace = loadWorkspace();
  if (workspace.bookmarkMeta.some((item) => item.lessonId === lessonId)) return;
  saveWorkspace({
    ...workspace,
    bookmarkMeta: [{ lessonId, note: '', collectionId: null, savedAt }, ...workspace.bookmarkMeta],
  });
}

export function removeBookmarkMeta(lessonId: string): void {
  const workspace = loadWorkspace();
  saveWorkspace({
    ...workspace,
    bookmarkMeta: workspace.bookmarkMeta.filter((item) => item.lessonId !== lessonId),
  });
}

export function upsertBookmarkMeta(workspace: KnowledgeWorkspace, meta: BookmarkMeta): KnowledgeWorkspace {
  const exists = workspace.bookmarkMeta.some((item) => item.lessonId === meta.lessonId);
  return {
    ...workspace,
    bookmarkMeta: exists
      ? workspace.bookmarkMeta.map((item) => (item.lessonId === meta.lessonId ? meta : item))
      : [meta, ...workspace.bookmarkMeta],
  };
}

export function paginate<T>(items: T[], page: number, pageSize: number): { items: T[]; page: number; pages: number } {
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), pages);
  const start = (safePage - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), page: safePage, pages };
}

export function moveCollectionItem(itemIds: string[], itemId: string, direction: -1 | 1): string[] {
  const index = itemIds.indexOf(itemId);
  const nextIndex = index + direction;
  if (index < 0 || nextIndex < 0 || nextIndex >= itemIds.length) return itemIds;
  const next = [...itemIds];
  const [item] = next.splice(index, 1);
  next.splice(nextIndex, 0, item);
  return next;
}
