import { createNote, ensureSchedule, loadWorkspace, newId, nowIso, saveWorkspace, sanitizePlainText, upsertNote } from './store';
import type { NoteSourceKind, SavedCodeExample } from './types';

export function saveWorkspaceNote(input: {
  title: string;
  content: string;
  topic: string;
  sourceKind: NoteSourceKind;
  sourceId: string;
}): { ok: true } | { ok: false; error: string } {
  const title = sanitizePlainText(input.title, 120);
  const content = sanitizePlainText(input.content, 4000);
  if (title.length < 2 || content.length < 2) return { ok: false, error: 'A note needs a title and content.' };
  const workspace = loadWorkspace();
  const result = saveWorkspace(
    upsertNote(
      workspace,
      createNote({
        title,
        content,
        topic: sanitizePlainText(input.topic, 80),
        sourceKind: input.sourceKind,
        sourceId: sanitizePlainText(input.sourceId, 80),
        tags: input.topic ? [sanitizePlainText(input.topic, 80)] : [],
      }),
    ),
  );
  return result.ok ? { ok: true } : result;
}

export function saveCodeExample(input: {
  title: string;
  language: string;
  code: string;
  explanation: string;
  topic: string;
  sourceKind: NoteSourceKind;
  sourceId: string;
}): { ok: true } | { ok: false; error: string } {
  const title = sanitizePlainText(input.title, 120);
  const code = input.code.trim();
  if (title.length < 2 || code.length < 2) return { ok: false, error: 'A saved example needs a title and code.' };
  const stamp = nowIso();
  const example: SavedCodeExample = {
    id: newId('code'),
    title,
    language: sanitizePlainText(input.language, 40) || 'text',
    code,
    explanation: sanitizePlainText(input.explanation, 1200),
    topic: sanitizePlainText(input.topic, 80),
    sourceKind: input.sourceKind,
    sourceId: sanitizePlainText(input.sourceId, 80),
    personalNotes: '',
    collectionIds: [],
    createdAt: stamp,
    updatedAt: stamp,
  };
  const workspace = loadWorkspace();
  if (
    workspace.codeExamples.some(
      (item) => item.sourceKind === example.sourceKind && item.sourceId === example.sourceId && item.title === example.title && item.code === example.code,
    )
  ) {
    return { ok: false, error: 'That example is already saved.' };
  }
  const result = saveWorkspace({ ...workspace, codeExamples: [example, ...workspace.codeExamples] });
  return result.ok ? { ok: true } : result;
}

export function saveQuestionCard(input: {
  questionId: string;
  prompt: string;
  answer: string;
  topic: string;
}): { ok: true } | { ok: false; error: string } {
  const prompt = sanitizePlainText(input.prompt, 400);
  const answer = sanitizePlainText(input.answer, 1200);
  if (prompt.length < 8 || answer.length < 8) return { ok: false, error: 'A card needs a prompt and an answer.' };
  const workspace = loadWorkspace();
  if (workspace.cards.some((card) => card.sourceKind === 'question' && card.sourceId === input.questionId)) {
    return { ok: false, error: 'A revision card already exists for that question.' };
  }
  const stamp = nowIso();
  const created = {
    id: newId('card'),
    format: 'concept' as const,
    prompt,
    answer,
    explanation: 'Self-assessed recall card created from a missed assessment question. This is not a graded score.',
    topic: sanitizePlainText(input.topic, 80),
    difficulty: 'intermediate' as const,
    tags: input.topic ? [sanitizePlainText(input.topic, 80)] : [],
    sourceKind: 'question' as const,
    sourceId: input.questionId,
    collectionIds: [],
    archived: false,
    visibility: 'private' as const,
    createdAt: stamp,
    updatedAt: stamp,
  };
  const next = ensureSchedule({ ...workspace, cards: [created, ...workspace.cards] }, created.id);
  const result = saveWorkspace(next);
  return result.ok ? { ok: true } : result;
}
