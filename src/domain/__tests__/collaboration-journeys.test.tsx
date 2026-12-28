import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';
import { CollaborationView } from '@/components/collaboration/collaboration-view';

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

describe('collaborative learning journeys', () => {
  it('opens the collaboration hub and keeps live join unavailable', async () => {
    const user = userEvent.setup();
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
    await user.click(within(nav).getByRole('button', { name: 'Explore' }));
    await user.click(within(nav).getByRole('menuitem', { name: /Collaboration/ }));
    expect(await screen.findByRole('heading', { name: 'Collaborative engineering learning' })).toBeInTheDocument();
    expect(screen.getByText(/not a community/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Study groups' }));
    expect(screen.getAllByRole('button', { name: 'Join unavailable' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Database Engineering' })).toBeInTheDocument();
  });

  it('saves a local activity and a private lesson reflection', async () => {
    const user = userEvent.setup();
    render(
      <CollaborationView
        onOpenLesson={() => undefined}
        onOpenStudioProject={() => undefined}
        initialTab="activities"
      />,
    );
    await user.type(
      screen.getByLabelText('Your written response'),
      'A modular monolith fits one team and a modest write rate because the deployment cost of services is not justified yet.',
    );
    await user.click(screen.getByRole('button', { name: 'Save activity' }));
    expect(screen.getByText(/local study, not a community post/i)).toBeInTheDocument();
    expect(localStorage.getItem('dfs-collaboration-v1')).toMatch(/col-act-architecture/);
  });

  it('records peer review practice without claiming execution', async () => {
    const user = userEvent.setup();
    render(
      <CollaborationView
        onOpenLesson={() => undefined}
        onOpenStudioProject={() => undefined}
        initialTab="review"
      />,
    );
    expect(screen.getByText(/does not execute code or run a security test/i)).toBeInTheDocument();
    await user.type(
      screen.getByLabelText('Strengths, issues, suggestions, and overall assessment'),
      'The stale price is a correctness risk. Invalidate or version the cache after the write. This review did not execute the change.',
    );
    await user.click(screen.getByRole('button', { name: 'Save review practice' }));
    expect(screen.getByText(/No other learner received this note/i)).toBeInTheDocument();
  });

  it('keeps moderation controls unavailable to an anonymous learner', async () => {
    const user = userEvent.setup();
    render(
      <CollaborationView
        onOpenLesson={() => undefined}
        onOpenStudioProject={() => undefined}
        initialTab="safety"
      />,
    );
    expect(screen.getByRole('button', { name: 'Report unavailable' })).toBeDisabled();
    await user.click(screen.getByRole('tab', { name: 'Overview' }));
    expect(screen.getByText(/No other learner is simulated/i)).toBeInTheDocument();
  });
});
