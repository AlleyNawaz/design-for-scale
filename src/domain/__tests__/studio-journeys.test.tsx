import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';
import { StudioLibraryView } from '@/components/studio/studio-library-view';
import { StudioProjectReader } from '@/components/studio/studio-project-reader';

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

async function openStudio(user: ReturnType<typeof userEvent.setup>) {
  render(<App />);
  const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
  await user.click(within(nav).getByRole('button', { name: 'Studio' }));
  await user.click(within(nav).getByRole('menuitem', { name: /Project Studio/ }));
  expect(await screen.findByRole('heading', { name: 'Project Studio' })).toBeInTheDocument();
}

describe('project studio journeys', () => {
  it('Journey A: browse, open a project, review prerequisites, and start the first phase', async () => {
    const user = userEvent.setup();
    await openStudio(user);
    await user.type(screen.getByLabelText('Search studio projects'), 'URL shortener');
    const shortenerHeading = await screen.findByRole('heading', { name: 'URL shortener with safe redirects' });
    const shortenerCard = shortenerHeading.closest('article');
    expect(shortenerCard).not.toBeNull();
    await user.click(within(shortenerCard as HTMLElement).getByRole('button', { name: 'Open project' }));
    expect(await screen.findByRole('heading', { name: 'URL shortener with safe redirects' })).toBeInTheDocument();
    expect(screen.getByText('Prerequisites and skills')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start project' }));
    expect(screen.getByRole('tab', { name: /1\. Requirements/ })).toBeInTheDocument();
  }, 15000);

  it('Journey B: record a phase, check acceptance, and keep completion gated', async () => {
    const user = userEvent.setup();
    render(
      <StudioProjectReader
        projectId="stu-url-shortener"
        onBack={() => undefined}
        onOpenLesson={() => undefined}
        onOpenCase={() => undefined}
      />,
    );
    await user.click(screen.getByRole('tab', { name: /1\. Requirements/ }));
    await user.click(screen.getByLabelText('Record this phase as done in this browser'));
    await user.click(screen.getByRole('checkbox', { name: /A created https link resolves/i }));
    await user.click(screen.getByRole('button', { name: 'Mark project complete' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/every phase and every acceptance check/i);
  });

  it('Journey C: review architecture, alternatives, trade-offs, and a related lesson', async () => {
    const user = userEvent.setup();
    const opened: string[] = [];
    render(
      <StudioProjectReader
        projectId="stu-url-shortener"
        onBack={() => undefined}
        onOpenLesson={(id) => opened.push(id)}
        onOpenCase={() => undefined}
      />,
    );
    expect(screen.getByText('Specification')).toBeInTheDocument();
    expect(screen.getByText('Architecture')).toBeInTheDocument();
    expect(screen.getByText('Alternatives')).toBeInTheDocument();
    expect(screen.getByText('Trade-offs')).toBeInTheDocument();
    expect(screen.getByText('Related exercises')).toBeInTheDocument();
    expect(screen.getByText('Create and Document REST APIs')).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /Application Server Request Lifecycle/i })[0]);
    expect(opened).toContain('LES-079');
  });

  it('Journey D: save portfolio notes and a repository link without verifying ownership', async () => {
    const user = userEvent.setup();
    render(
      <StudioProjectReader
        projectId="stu-url-shortener"
        onBack={() => undefined}
        onOpenLesson={() => undefined}
        onOpenCase={() => undefined}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Start project' }));
    await user.type(screen.getByLabelText('Technical decisions'), 'Used an in-memory map for the first version.');
    await user.type(screen.getByLabelText('Repository link'), 'https://github.com/example/shortener');
    await user.click(screen.getByRole('button', { name: 'Save portfolio notes' }));
    expect(screen.getByText(/Ownership is not verified/i)).toBeInTheDocument();
  });

  it('Journey E: anonymous learners can read a published specification', () => {
    render(<StudioLibraryView onOpenProject={() => undefined} />);
    expect(screen.getByRole('heading', { name: 'Project Studio' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'URL shortener with safe redirects' })).toBeInTheDocument();
    expect(screen.queryByText('Draft video processing pipeline')).not.toBeInTheDocument();
  });

  it('Journey F: library and reader remain usable with narrow-screen matchMedia', () => {
    render(
      <StudioProjectReader
        projectId="stu-task-store"
        onBack={() => undefined}
        onOpenLesson={() => undefined}
        onOpenCase={() => undefined}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Constraint-backed task store' })).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: 'Project phases' })).toBeInTheDocument();
    expect(screen.getByText('Evaluation rubric')).toBeInTheDocument();
  });

  it('refuses a draft project id', () => {
    render(
      <StudioProjectReader
        projectId="stu-draft-video-pipeline"
        onBack={() => undefined}
        onOpenLesson={() => undefined}
        onOpenCase={() => undefined}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Project unavailable' })).toBeInTheDocument();
  });
});
