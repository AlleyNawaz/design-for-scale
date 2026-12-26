import type { KnowledgeNote, KnowledgeWorkspace } from '@/domain/knowledge/types';
import { emptyWorkspace } from '@/domain/knowledge/store';
import { searchWorkspace } from '@/domain/knowledge/search';

/**
 * Isolated ownership store for authorization tests.
 * The SPA does not present this as cross-device persistence.
 */
export class IsolatedMemoryKnowledgeRepository {
  private workspaces = new Map<string, KnowledgeWorkspace>();

  private assertOwner(actorUserId: string, targetUserId: string): void {
    if (!actorUserId) throw new Error('Authentication required.');
    if (actorUserId !== targetUserId) throw new Error('Forbidden: private workspace access denied.');
  }

  getWorkspace(actorUserId: string, targetUserId: string): KnowledgeWorkspace {
    this.assertOwner(actorUserId, targetUserId);
    return this.workspaces.get(targetUserId) ?? emptyWorkspace();
  }

  saveWorkspace(actorUserId: string, workspace: KnowledgeWorkspace): KnowledgeWorkspace {
    if (!actorUserId) throw new Error('Authentication required.');
    this.workspaces.set(actorUserId, workspace);
    return workspace;
  }

  saveNote(actorUserId: string, note: KnowledgeNote): KnowledgeNote {
    if (!actorUserId) throw new Error('Authentication required.');
    const current = this.workspaces.get(actorUserId) ?? emptyWorkspace();
    const notes = current.notes.some((item) => item.id === note.id)
      ? current.notes.map((item) => (item.id === note.id ? note : item))
      : [note, ...current.notes];
    this.workspaces.set(actorUserId, { ...current, notes });
    return note;
  }

  search(actorUserId: string, targetUserId: string, query: string): KnowledgeNote[] {
    this.assertOwner(actorUserId, targetUserId);
    const needle = query.trim().toLowerCase();
    return this.getWorkspace(actorUserId, targetUserId).notes.filter((note) =>
      `${note.title} ${note.content}`.toLowerCase().includes(needle),
    );
  }

  searchWorkspace(actorUserId: string, targetUserId: string, query: string) {
    this.assertOwner(actorUserId, targetUserId);
    return searchWorkspace(this.getWorkspace(actorUserId, targetUserId), query);
  }
}
