import { emptyWorkspace, sanitizePlainText, validateReferenceUrl } from './store';
import type { KnowledgeNote, KnowledgeWorkspace, RevisionCard } from './types';

export interface WorkspaceExport {
  format: 'design-for-scale-knowledge';
  version: 1;
  exportedAt: string;
  workspace: KnowledgeWorkspace;
}

export function exportWorkspaceJson(workspace: KnowledgeWorkspace, exportedAt = new Date().toISOString()): string {
  const payload: WorkspaceExport = {
    format: 'design-for-scale-knowledge',
    version: 1,
    exportedAt,
    workspace,
  };
  return JSON.stringify(payload, null, 2);
}

export function exportNotesMarkdown(workspace: KnowledgeWorkspace): string {
  const lines = ['# Personal notes', ''];
  for (const note of workspace.notes.filter((item) => !item.archived)) {
    lines.push(`## ${note.title}`, '', note.content, '');
  }
  return lines.join('\n');
}

export function exportCardsCsv(workspace: KnowledgeWorkspace): string {
  const rows = ['id,prompt,answer,topic,format'];
  for (const card of workspace.cards.filter((item) => !item.archived)) {
    rows.push([card.id, card.prompt, card.answer, card.topic, card.format].map(csvCell).join(','));
  }
  return rows.join('\n');
}

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export function importWorkspaceJson(
  raw: string,
  current: KnowledgeWorkspace,
): { ok: true; workspace: KnowledgeWorkspace; imported: number } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'The file is not valid JSON.' };
  }
  if (!parsed || typeof parsed !== 'object') return { ok: false, error: 'The file is not a workspace export.' };
  const payload = parsed as Partial<WorkspaceExport>;
  if (payload.format !== 'design-for-scale-knowledge' || payload.version !== 1 || !payload.workspace) {
    return { ok: false, error: 'The file is not a Design for Scale knowledge export.' };
  }
  const incoming = payload.workspace;
  if (!Array.isArray(incoming.notes) || !Array.isArray(incoming.cards)) {
    return { ok: false, error: 'The export is missing notes or cards.' };
  }

  const next: KnowledgeWorkspace = {
    ...emptyWorkspace(),
    ...current,
    notes: mergeById(current.notes, incoming.notes).map(sanitizeNote),
    cards: mergeById(current.cards, incoming.cards).map(sanitizeCard),
    collections: mergeById(current.collections, incoming.collections ?? []),
    collectionItems: mergeById(current.collectionItems, incoming.collectionItems ?? []),
    schedules: mergeById(current.schedules, incoming.schedules ?? [], 'cardId'),
    reviewEvents: mergeById(current.reviewEvents, incoming.reviewEvents ?? []),
    sessions: mergeById(current.sessions, incoming.sessions ?? []),
    codeExamples: mergeById(current.codeExamples, incoming.codeExamples ?? []).map((example) => ({
      ...example,
      title: sanitizePlainText(String(example.title ?? ''), 120),
      explanation: sanitizePlainText(String(example.explanation ?? ''), 1200),
      personalNotes: sanitizePlainText(String(example.personalNotes ?? ''), 1200),
      code: String(example.code ?? ''),
    })),
    references: mergeById(current.references, incoming.references ?? []).map((reference) => ({
      ...reference,
      title: sanitizePlainText(String(reference.title ?? ''), 120),
      description: sanitizePlainText(String(reference.description ?? ''), 400),
      personalNotes: sanitizePlainText(String(reference.personalNotes ?? ''), 1200),
      official: false as const,
    })),
    connections: mergeById(current.connections, incoming.connections ?? []),
    bookmarkMeta: mergeById(current.bookmarkMeta, incoming.bookmarkMeta ?? [], 'lessonId'),
  };

  for (const reference of next.references) {
    const error = validateReferenceUrl(reference.url);
    if (error) return { ok: false, error: `Reference ${reference.title} has an invalid URL.` };
  }
  for (const card of next.cards) {
    if (!isSafeCard(card)) return { ok: false, error: `Card ${card.id} is missing a prompt or answer.` };
  }

  const existingIds = new Set([...current.notes.map((item) => item.id), ...current.cards.map((item) => item.id)]);
  const imported = incoming.notes.filter((item) => !existingIds.has(item.id)).length + incoming.cards.filter((item) => !existingIds.has(item.id)).length;
  return { ok: true, workspace: next, imported };
}

function sanitizeNote(note: KnowledgeNote): KnowledgeNote {
  return {
    ...note,
    title: sanitizePlainText(note.title ?? '', 120),
    content: sanitizePlainText(note.content ?? '', 4000),
    topic: sanitizePlainText(note.topic ?? '', 80),
    visibility: 'private',
  };
}

function sanitizeCard(card: RevisionCard): RevisionCard {
  return {
    ...card,
    prompt: sanitizePlainText(card.prompt ?? '', 400),
    answer: sanitizePlainText(card.answer ?? '', 1200),
    explanation: sanitizePlainText(card.explanation ?? '', 1200),
    visibility: 'private',
  };
}

function mergeById<T>(current: T[], incoming: T[], key = 'id'): T[] {
  const map = new Map<string, T>();
  const readKey = (item: T) => String((item as Record<string, unknown>)[key] ?? '');
  for (const item of current) map.set(readKey(item), item);
  for (const item of incoming) {
    const id = readKey(item);
    if (!id) continue;
    if (!map.has(id)) map.set(id, item);
  }
  return [...map.values()];
}

function isSafeCard(card: RevisionCard): boolean {
  return Boolean(card.prompt?.trim() && card.answer?.trim());
}
