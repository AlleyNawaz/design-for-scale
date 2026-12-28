import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';
import { PracticesView } from '@/components/practices/practices-view';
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

describe('professional practices journeys', () => {
  it('Journey A: open Git practices, study branching, complete an exercise, resolve a conflict, and assess', async () => {
    const user = userEvent.setup();
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
    await user.click(within(nav).getByRole('button', { name: 'Learn' }));
    await user.click(within(nav).getByRole('menuitem', { name: /Dashboard/ }));
    await user.click(await screen.findByRole('tab', { name: 'Paths and goals' }));
    expect(await screen.findByText('Professional engineering practices')).toBeInTheDocument();
    await user.click(within(nav).getByRole('button', { name: 'Practice' }));
    await user.click(within(nav).getByRole('menuitem', { name: /Engineering Practices/ }));
    expect(await screen.findByRole('heading', { name: 'Professional practices' }, { timeout: 5000 })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Git and version control' }));
    expect(screen.getByRole('button', { name: 'Study LES-052' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Branching and collaboration' }));
    await user.click(screen.getByLabelText(/Trunk-based development with short-lived branches/i));
    await user.click(screen.getAllByRole('button', { name: 'Check exercise' })[0]);
    expect(screen.getByText(/^Passed\./)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Create feature-timeout' }));
    await user.click(screen.getByRole('button', { name: 'Commit timeout edit' }));
    await user.click(screen.getByRole('button', { name: 'Switch to main' }));
    await user.click(screen.getByRole('button', { name: 'Commit timeout edit' }));
    await user.click(screen.getByRole('button', { name: 'Merge feature-timeout' }));
    expect(screen.getByRole('heading', { name: /Conflict in src\/config.ts/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Resolve with export const timeoutMs = 1800/i }));
    await user.click(screen.getByRole('tab', { name: 'Git and version control' }));
    await user.click(screen.getByLabelText('git fetch'));
    await user.click(screen.getByLabelText(/git revert the commit/i));
    await user.click(screen.getByLabelText(/git restore is the clearer file-recovery command/i));
    await user.click(screen.getByRole('button', { name: 'Submit assessment' }));
    expect(screen.getByText(/Score 100 percent/i)).toBeInTheDocument();
  }, 20000);

  it('Journey B: inspect a review fixture, mark blocking defects, and compare with the rubric', async () => {
    const user = userEvent.setup();
    render(<PracticesView onOpenLesson={() => undefined} onOpenStudioProject={() => undefined} initialTopicId="review" />);
    expect(screen.getByRole('heading', { name: 'Code review' })).toBeInTheDocument();
    await user.click(screen.getByLabelText(/concatenated into SQL/i));
    await user.click(screen.getByLabelText(/HTTP 200 with an error field/i));
    await user.click(screen.getByLabelText(/session token is written to logs/i));
    await user.click(screen.getByLabelText(/second complete call/i));
    await user.type(
      screen.getByLabelText(/Review comment for Review a pull request/i),
      'Block merge because the SQL is concatenated and a missing task returns HTTP 200.',
    );
    await user.click(screen.getByRole('button', { name: 'Check exercise' }));
    expect(screen.getByText(/^Passed\./)).toBeInTheDocument();
    expect(screen.getByText(/Blocking defects are correctness/i)).toBeInTheDocument();
  });

  it('Journey C: study API design, review a specification, and validate the exercise', async () => {
    const user = userEvent.setup();
    const opened: string[] = [];
    render(<PracticesView onOpenLesson={(id) => opened.push(id)} onOpenStudioProject={() => undefined} initialTopicId="api" />);
    await user.click(screen.getByRole('button', { name: 'Study LES-084' }));
    expect(opened).toContain('LES-084');
    await user.click(screen.getByLabelText(/verb path and offset pagination/i));
    await user.click(screen.getByLabelText(/POST create returns 200/i));
    await user.click(screen.getByLabelText(/error: true/i));
    await user.click(screen.getByLabelText(/idempotency key/i));
    await user.type(
      screen.getByLabelText(/Review comment for Review a task API specification/i),
      'Block the spec because create retries can insert duplicates and errors have no stable code.',
    );
    const checks = screen.getAllByRole('button', { name: 'Check exercise' });
    await user.click(checks[0]);
    expect(screen.getByText(/^Passed\./)).toBeInTheDocument();
    const designSteps = [
      'Name the resource and the create, read, and complete operations.',
      'Choose status codes, a stable error body, and an idempotency rule for create retries.',
      'Add bounded pagination for the list endpoint.',
      'Write the OpenAPI contract and a compatibility note for the optional dueAt field.',
    ];
    const sequenceList = screen.getByRole('heading', { name: 'Design a consistent create and list contract' }).closest('section')?.querySelector('ol');
    expect(sequenceList).toBeTruthy();
    for (let target = 0; target < designSteps.length; target += 1) {
      const items = Array.from(sequenceList!.querySelectorAll('li')).map((item) => item.textContent ?? '');
      let index = items.findIndex((text) => text.includes(designSteps[target]));
      while (index > target) {
        await user.click(within(sequenceList as HTMLElement).getByRole('button', { name: `Move up: ${designSteps[target]}` }));
        index -= 1;
      }
    }
    await user.click(screen.getAllByRole('button', { name: 'Check exercise' })[1]);
    expect(screen.getAllByText(/^Passed\./).length).toBeGreaterThan(1);
  });

  it('Journey D: study release workflow, inspect a deployment scenario, and complete the release exercise', async () => {
    const user = userEvent.setup();
    render(<PracticesView onOpenLesson={() => undefined} onOpenStudioProject={() => undefined} initialTopicId="release" />);
    expect(screen.getByRole('button', { name: 'Study LES-109' })).toBeInTheDocument();
    await user.click(screen.getByLabelText(/Promote one built artifact with a canary/i));
    await user.click(screen.getByRole('button', { name: 'Check exercise' }));
    expect(screen.getByText(/^Passed\./)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start canary' }));
    await user.click(screen.getByRole('button', { name: 'Inject canary errors' }));
    await user.click(screen.getByRole('button', { name: 'Roll back previous artifact' }));
    expect(screen.getByText(/No live service changed/i)).toBeInTheDocument();
  });

  it('Journey E: open a studio project, record professional workflow steps, and review the quality checklist', async () => {
    const user = userEvent.setup();
    render(
      <StudioProjectReader
        projectId="stu-url-shortener"
        onBack={() => undefined}
        onOpenLesson={() => undefined}
        onOpenCase={() => undefined}
      />,
    );
    expect(screen.getByRole('heading', { name: 'URL shortener with safe redirects' })).toBeInTheDocument();
    expect(screen.getByText('Professional workflow')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Document the technical decision and rejected alternative.'));
    await user.click(screen.getByLabelText('Add or run tests for the changed behavior.'));
    await user.click(screen.getByLabelText('Prepare a release note and rollback note.'));
    await user.click(screen.getByLabelText('Review the project quality checklist.'));
    expect(screen.getByText('Quality checklist')).toBeInTheDocument();
    expect(screen.getByText(/URL validation happens before a code is allocated/i)).toBeInTheDocument();
  });
});
