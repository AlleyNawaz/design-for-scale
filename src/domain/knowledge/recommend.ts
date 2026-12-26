import type { KnowledgeWorkspace } from './types';
import { isDue } from './schedule';

export interface WorkspaceRecommendation {
  id: string;
  title: string;
  reason: string;
}

export function recommendRevision(
  workspace: KnowledgeWorkspace,
  input: {
    nowIso: string;
    weakLessonIds: string[];
    bookmarkedLessonIds: string[];
  },
): WorkspaceRecommendation[] {
  const items: WorkspaceRecommendation[] = [];
  const due = workspace.schedules.filter((schedule) => {
    const card = workspace.cards.find((item) => item.id === schedule.cardId);
    return Boolean(card && !card.archived && isDue(schedule, input.nowIso));
  });
  if (due.length > 0) {
    items.push({
      id: 'due-today',
      title: 'Review cards due today',
      reason: `${due.length} card${due.length === 1 ? '' : 's'} reached the scheduled review date from your own ratings.`,
    });
  }

  const difficult = workspace.reviewEvents.filter((event) => event.rating === 'again' || event.rating === 'difficult');
  const difficultCards = new Set(difficult.map((event) => event.cardId));
  if (difficultCards.size > 0) {
    items.push({
      id: 'difficult-cards',
      title: 'Revisit cards you marked difficult',
      reason: `${difficultCards.size} card${difficultCards.size === 1 ? '' : 's'} received Again or Difficult in your revision history.`,
    });
  }

  const weakNotes = workspace.notes.filter(
    (note) => !note.archived && note.sourceKind === 'lesson' && input.weakLessonIds.includes(note.sourceId),
  );
  if (weakNotes.length > 0) {
    items.push({
      id: 'weak-notes',
      title: 'Revise notes tied to weak assessment topics',
      reason: `${weakNotes.length} note${weakNotes.length === 1 ? '' : 's'} point at lessons whose latest quiz score is below 80.`,
    });
  }

  if (input.bookmarkedLessonIds.length > 0) {
    items.push({
      id: 'bookmarked-lessons',
      title: 'Revisit saved lessons',
      reason: `${input.bookmarkedLessonIds.length} lesson bookmark${input.bookmarkedLessonIds.length === 1 ? '' : 's'} are stored for later review.`,
    });
  }

  const staleCutoff = Date.parse(input.nowIso) - 21 * 24 * 60 * 60 * 1000;
  const stale = workspace.schedules.filter((schedule) => {
    if (!schedule.lastReviewedAt) return false;
    return Date.parse(schedule.lastReviewedAt) < staleCutoff;
  });
  if (stale.length > 0) {
    items.push({
      id: 'stale-cards',
      title: 'Review cards that have not been seen recently',
      reason: `${stale.length} card${stale.length === 1 ? '' : 's'} were last reviewed more than 21 days ago.`,
    });
  }

  return items;
}
