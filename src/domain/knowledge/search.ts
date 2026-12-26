import type { KnowledgeWorkspace } from './types';

export interface WorkspaceSearchHit {
  id: string;
  kind: 'note' | 'bookmark' | 'collection' | 'card' | 'code' | 'reference';
  title: string;
  subtitle: string;
}

export function searchWorkspace(
  workspace: KnowledgeWorkspace,
  query: string,
  filters: { topic?: string; kind?: WorkspaceSearchHit['kind'] | 'all'; tag?: string; collectionId?: string } = {},
): WorkspaceSearchHit[] {
  const needle = query.trim().toLowerCase();
  const topic = filters.topic?.trim().toLowerCase() ?? '';
  const tag = filters.tag?.trim().toLowerCase() ?? '';
  const hits: WorkspaceSearchHit[] = [];

  const matches = (...parts: string[]) => !needle || parts.join(' ').toLowerCase().includes(needle);
  const topicOk = (value: string) => !topic || value.toLowerCase().includes(topic);
  const tagOk = (tags: string[]) => !tag || tags.some((item) => item.toLowerCase() === tag);

  if (!filters.kind || filters.kind === 'all' || filters.kind === 'note') {
    for (const note of workspace.notes) {
      if (note.archived) continue;
      if (filters.collectionId && !note.collectionIds.includes(filters.collectionId)) continue;
      if (!topicOk(note.topic) || !tagOk(note.tags)) continue;
      if (!matches(note.title, note.content, note.topic, note.tags.join(' '))) continue;
      hits.push({ id: note.id, kind: 'note', title: note.title, subtitle: note.topic || 'Personal note' });
    }
  }

  if (!filters.kind || filters.kind === 'all' || filters.kind === 'bookmark') {
    for (const bookmark of workspace.bookmarkMeta) {
      if (filters.collectionId && bookmark.collectionId !== filters.collectionId) continue;
      if (!matches(bookmark.lessonId, bookmark.note)) continue;
      hits.push({ id: bookmark.lessonId, kind: 'bookmark', title: bookmark.lessonId, subtitle: 'Saved lesson' });
    }
  }

  if (!filters.kind || filters.kind === 'all' || filters.kind === 'collection') {
    for (const collection of workspace.collections) {
      if (collection.archived) continue;
      if (!matches(collection.title, collection.description)) continue;
      hits.push({ id: collection.id, kind: 'collection', title: collection.title, subtitle: 'Collection' });
    }
  }

  if (!filters.kind || filters.kind === 'all' || filters.kind === 'card') {
    for (const card of workspace.cards) {
      if (card.archived) continue;
      if (filters.collectionId && !card.collectionIds.includes(filters.collectionId)) continue;
      if (!topicOk(card.topic) || !tagOk(card.tags)) continue;
      if (!matches(card.prompt, card.answer, card.topic, card.tags.join(' '))) continue;
      hits.push({ id: card.id, kind: 'card', title: card.prompt, subtitle: card.topic || 'Revision card' });
    }
  }

  if (!filters.kind || filters.kind === 'all' || filters.kind === 'code') {
    for (const example of workspace.codeExamples) {
      if (filters.collectionId && !example.collectionIds.includes(filters.collectionId)) continue;
      if (!topicOk(example.topic)) continue;
      if (!matches(example.title, example.language, example.code, example.topic)) continue;
      hits.push({ id: example.id, kind: 'code', title: example.title, subtitle: example.language });
    }
  }

  if (!filters.kind || filters.kind === 'all' || filters.kind === 'reference') {
    for (const reference of workspace.references) {
      if (!topicOk(reference.topic)) continue;
      if (!matches(reference.title, reference.url, reference.description, reference.topic)) continue;
      hits.push({ id: reference.id, kind: 'reference', title: reference.title, subtitle: 'Personal reference' });
    }
  }

  return hits;
}
