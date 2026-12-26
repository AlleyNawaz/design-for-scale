import { OFFICIAL_EXAMPLE_CARDS } from '@/data/knowledge/examples';
import { scheduleReview, emptySchedule } from './schedule';
import { exportWorkspaceJson, importWorkspaceJson } from './export';
import { emptyWorkspace } from './store';
import { searchWorkspace } from './search';

export function validateKnowledgeCatalog(): string[] {
  const errors: string[] = [];
  for (const card of OFFICIAL_EXAMPLE_CARDS) {
    if (card.prompt.trim().length < 8 || card.answer.trim().length < 8) {
      errors.push(`Example card ${card.id} is missing a prompt or answer.`);
    }
  }

  const start = emptySchedule('card-1', '2026-01-01T00:00:00.000Z');
  const first = scheduleReview(start, 'good', new Date('2026-01-01T00:00:00.000Z'));
  if (first.intervalDays !== 1) errors.push('First Good review should schedule 1 day.');
  const second = scheduleReview(first, 'good', new Date('2026-01-02T00:00:00.000Z'));
  if (second.intervalDays !== 6) errors.push('Second Good review should schedule 6 days.');
  const failed = scheduleReview(second, 'again', new Date('2026-01-08T00:00:00.000Z'));
  if (failed.intervalDays !== 1 || failed.repetitions !== 0) errors.push('Again should reset the interval to 1 day.');

  const workspace = emptyWorkspace();
  workspace.notes.push({
    id: 'note-secret',
    title: 'Private indexing note',
    content: 'Do not leak this private explanation.',
    topic: 'databases',
    sourceKind: 'lesson',
    sourceId: 'LES-059',
    tags: ['index'],
    collectionIds: [],
    pinned: false,
    archived: false,
    visibility: 'private',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  });
  const hits = searchWorkspace(workspace, 'indexing');
  if (hits.length !== 1) errors.push('Workspace search should find the private note for its owner.');

  const exported = exportWorkspaceJson(workspace, '2026-01-01T00:00:00.000Z');
  const imported = importWorkspaceJson(exported, emptyWorkspace());
  if (!imported.ok || imported.workspace.notes[0]?.id !== 'note-secret') {
    errors.push('JSON export and import should round-trip a note.');
  }

  return errors;
}
