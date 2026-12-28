import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';
import { KnowledgeWorkspaceView } from '@/components/workspace/knowledge-workspace-view';
import { LearningProvider } from '@/state/learning-store';
import { exportWorkspaceJson, importWorkspaceJson } from '@/domain/knowledge/export';
import { emptyWorkspace, loadWorkspace } from '@/domain/knowledge/store';
import { IsolatedMemoryKnowledgeRepository } from '@/services/knowledge-repository';
import { createNote } from '@/domain/knowledge/store';

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, '', '/');
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: query.includes('max-width'),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
  Object.defineProperty(globalThis, 'ResizeObserver', {
    writable: true,
    value: ResizeObserverMock,
  });
});

function renderWorkspace() {
  return render(
    <LearningProvider>
      <KnowledgeWorkspaceView onOpenLesson={() => undefined} onOpenTopic={() => undefined} />
    </LearningProvider>,
  );
}

describe('knowledge workspace journeys', () => {
  it('Journey A: create, associate, edit, search, archive, and restore a note', async () => {
    const user = userEvent.setup();
    renderWorkspace();
    await user.type(screen.getByLabelText('Title'), 'Index note');
    await user.type(screen.getByLabelText('Topic'), 'databases');
    await user.type(screen.getByLabelText(/Optional source/i), 'LES-059');
    await user.selectOptions(screen.getByLabelText('Source type'), 'lesson');
    await user.type(screen.getByLabelText(/Note\. Plain text only/i), 'An index avoids scanning every row.');
    await user.click(screen.getByRole('button', { name: 'Create note' }));
    expect(screen.getByRole('heading', { name: 'Index note' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Edit' }));
    const editor = screen.getByLabelText('Edit note Index note');
    await user.clear(editor);
    await user.type(editor, 'An index locates rows and adds write cost.');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await user.clear(screen.getByLabelText('Search notes'));
    await user.type(screen.getByLabelText('Search notes'), 'write cost');
    expect(screen.getByText(/adds write cost/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Archive' }));
    expect(screen.getByRole('heading', { name: 'Archived notes' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Restore' }));
    expect(screen.getByRole('heading', { name: 'Index note' })).toBeInTheDocument();
  });

  it('Journey B: bookmark a lesson, open the workspace, and remove the bookmark', async () => {
    const user = userEvent.setup();
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
    await user.click(within(nav).getByRole('button', { name: 'Learn' }));
    await user.click(within(nav).getByRole('menuitem', { name: /Curriculum/ }));
    expect(await screen.findByRole('heading', { name: 'System Design & Engineering Roadmap' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Deep Lessons/i }));
    await user.click(screen.getAllByRole('button', { name: 'Read' })[0]);
    expect(await screen.findByRole('heading', { name: '11. Knowledge check' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Bookmark/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Bookmark/i }));
    await user.click(within(nav).getByRole('button', { name: 'Learn' }));
    await user.click(within(nav).getByRole('menuitem', { name: /Knowledge Workspace/ }));
    expect(await screen.findByRole('heading', { name: 'Engineering knowledge workspace' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Saved Lessons' }));
    expect(screen.getByRole('button', { name: 'Open lesson' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open lesson' }));
    expect(await screen.findByRole('button', { name: /Bookmarked/i })).toBeInTheDocument();
    await user.click(within(nav).getByRole('button', { name: 'Learn' }));
    await user.click(within(nav).getByRole('menuitem', { name: /Knowledge Workspace/ }));
    await user.click(await screen.findByRole('tab', { name: 'Bookmarks' }));
    await user.click(screen.getByRole('button', { name: 'Remove bookmark' }));
    expect(screen.getByText(/No bookmarks yet/i)).toBeInTheDocument();
  });

  it('Journey C: create a card, review it, and record the next due date', async () => {
    const user = userEvent.setup();
    renderWorkspace();
    await user.click(screen.getByRole('tab', { name: 'Revision Cards' }));
    await user.type(screen.getByLabelText('Prompt'), 'What problem does database indexing solve?');
    await user.type(screen.getByLabelText('Answer'), 'An index helps a database locate records without scanning every row.');
    await user.type(screen.getByLabelText('Topic'), 'databases');
    await user.click(screen.getByRole('button', { name: 'Create card' }));
    expect(screen.getByRole('heading', { name: 'What problem does database indexing solve?' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Revision Session' }));
    await user.click(screen.getByRole('button', { name: 'Start revision session' }));
    expect(screen.getByText(/answer stays hidden/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reveal answer' }));
    await user.click(screen.getByRole('button', { name: 'good' }));
    await user.click(screen.getByRole('tab', { name: 'Revision History' }));
    expect(screen.getByText(/good\. Next review/i)).toBeInTheDocument();
    const stored = loadWorkspace();
    expect(stored.reviewEvents).toHaveLength(1);
    expect(Date.parse(stored.schedules[0].dueAt)).toBeGreaterThan(Date.parse(stored.reviewEvents[0].reviewedAt));
  });

  it('Journey D: save, annotate, filter, copy, and edit a code example', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async () => undefined },
    });
    renderWorkspace();
    await user.click(screen.getByRole('tab', { name: 'Saved Code' }));
    await user.type(screen.getByLabelText('Title'), 'Retry helper');
    await user.clear(screen.getByLabelText('Language'));
    await user.type(screen.getByLabelText('Language'), 'javascript');
    await user.click(screen.getByLabelText('Code'));
    await user.paste('retry = True');
    await user.click(screen.getByRole('button', { name: 'Save code example' }));
    await user.type(screen.getByLabelText('Personal notes'), 'Study copy only.');
    await user.type(screen.getByLabelText(/Filter by language/i), 'javascript');
    expect(screen.getByRole('heading', { name: 'Retry helper' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Copy/i }));
    await user.click(screen.getByRole('button', { name: 'Edit example' }));
    const editor = screen.getByLabelText('Edit code for Retry helper');
    await user.clear(editor);
    await user.click(editor);
    await user.paste('retry = False');
    await user.click(screen.getByRole('button', { name: 'Save example' }));
    expect(loadWorkspace().codeExamples[0]?.code).toMatch(/False/);
  });

  it('Journey E: connect two notes, open the related note, and remove the connection', async () => {
    const user = userEvent.setup();
    renderWorkspace();
    await user.type(screen.getByLabelText('Title'), 'Indexing');
    await user.type(screen.getByLabelText(/Note\. Plain text only/i), 'Indexes speed lookups.');
    await user.click(screen.getByRole('button', { name: 'Create note' }));
    await user.type(screen.getByLabelText('Title'), 'Query plans');
    await user.type(screen.getByLabelText(/Note\. Plain text only/i), 'Plans show how a query runs.');
    await user.click(screen.getByRole('button', { name: 'Create note' }));
    await user.click(screen.getByRole('tab', { name: 'Connections' }));
    const fromSelect = screen.getByLabelText('From note') as HTMLSelectElement;
    const toSelect = screen.getByLabelText(/To note/i) as HTMLSelectElement;
    const indexingId = [...fromSelect.options].find((option) => option.text === 'Indexing')?.value ?? '';
    const plansId = [...toSelect.options].find((option) => option.text === 'Query plans')?.value ?? '';
    await user.selectOptions(fromSelect, indexingId);
    await user.selectOptions(toSelect, plansId);
    await user.click(screen.getByRole('button', { name: 'Connect notes' }));
    expect(screen.getByText(/Indexing related to Query plans/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open related note' }));
    expect(screen.getByRole('heading', { name: 'Query plans' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Connections' }));
    await user.click(screen.getByRole('button', { name: 'Remove connection' }));
    expect(screen.queryByText(/Indexing related to Query plans/i)).not.toBeInTheDocument();
  });

  it('Journey F: deny another learner access and keep private notes out of public search', async () => {
    const repo = new IsolatedMemoryKnowledgeRepository();
    repo.saveNote(
      'learner-a',
      createNote({
        title: 'Private xylophone workspace note',
        content: 'Learner B must not read this.',
        topic: 'privacy',
        sourceKind: 'free',
        sourceId: '',
        tags: [],
      }),
    );
    expect(() => repo.getWorkspace('learner-b', 'learner-a')).toThrow(/Forbidden/);
    expect(repo.searchWorkspace('learner-a', 'learner-a', 'xylophone')).toHaveLength(1);
    const { searchPlatform } = await import('@/domain/search');
    expect(searchPlatform('xylophone')).toEqual([]);
  });

  it('Journey G: export notes and cards, then import them into an empty workspace', async () => {
    const user = userEvent.setup();
    renderWorkspace();
    await user.type(screen.getByLabelText('Title'), 'Export note');
    await user.type(screen.getByLabelText(/Note\. Plain text only/i), 'Keep this explanation.');
    await user.click(screen.getByRole('button', { name: 'Create note' }));
    await user.click(screen.getByRole('tab', { name: 'Revision Cards' }));
    await user.type(screen.getByLabelText('Prompt'), 'What is vertical scaling?');
    await user.type(screen.getByLabelText('Answer'), 'Vertical scaling increases the resources of one machine.');
    await user.click(screen.getByRole('button', { name: 'Create card' }));
    const exported = exportWorkspaceJson(loadWorkspace());
    expect(exported).toMatch(/design-for-scale-knowledge/);
    const imported = importWorkspaceJson(exported, emptyWorkspace());
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;
    expect(imported.workspace.notes[0]?.title).toBe('Export note');
    expect(imported.workspace.cards[0]?.prompt).toBe('What is vertical scaling?');
    await user.click(screen.getByRole('tab', { name: 'Import and export' }));
    await user.click(screen.getByRole('button', { name: 'Export notes Markdown' }));
    expect((screen.getByLabelText(/Import JSON/i) as HTMLTextAreaElement).value).toContain('Export note');
  });
});
