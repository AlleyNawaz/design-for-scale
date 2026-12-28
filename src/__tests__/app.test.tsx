import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';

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
      matches: false,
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

const NAV_MENU_MAP: Record<string, { group: string; item: RegExp }> = {
  Dashboard: { group: 'Learn', item: /^Dashboard/i },
  Curriculum: { group: 'Learn', item: /^Curriculum/i },
  Notes: { group: 'Learn', item: /^Knowledge Workspace/i },
  Interviews: { group: 'Practice', item: /^Interview Prep/i },
  Labs: { group: 'Explore', item: /^Interactive Labs/i },
  Playground: { group: 'Studio', item: /^Architecture Workbench/i },
};

async function openNavItem(user: ReturnType<typeof userEvent.setup>, label: string) {
  const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
  const target = NAV_MENU_MAP[label];
  if (!target) {
    await user.click(within(nav).getByRole('button', { name: label }));
    return;
  }
  await user.click(within(nav).getByRole('button', { name: target.group }));
  await user.click(within(nav).getByRole('menuitem', { name: target.item }));
}

describe('Design for Scale platform integration', () => {
  it('renders homepage with official brand name and interactive request lifecycle map', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText('Design for Scale')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /Understand how software systems actually work/i,
      }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Cache\s*1–2 ms/i }));
    expect(screen.getByText(/Cache stampede when a popular key expires/i)).toBeInTheDocument();
  });

  it('opens roadmap, switches to Deep Lessons, and reads a 13-part lesson', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openNavItem(user, 'Curriculum');
    expect(
      await screen.findByRole('heading', { name: 'System Design & Engineering Roadmap' }),
    ).toBeInTheDocument();

    // Switch to Master Tracker tab and verify exact 47-item count
    await user.click(screen.getByRole('tab', { name: /Master Tracker/i }));
    expect(screen.getByText(/0 of 47 master roadmap topics completed/i)).toBeInTheDocument();

    // Switch to Deep Lessons and open the first 13-part lesson
    await user.click(screen.getByRole('tab', { name: /Deep Lessons/i }));
    const readButtons = screen.getAllByRole('button', { name: 'Read' });
    await user.click(readButtons[0]);

    expect(await screen.findByRole('heading', { name: '11. Knowledge check' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '1. Introduction' })).toBeInTheDocument();
  });

  it('switches into interactive labs and triggers a load balancing burst', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openNavItem(user, 'Labs');
    expect(await screen.findByRole('heading', { name: 'Interactive visual learning labs' }, { timeout: 5000 })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Load Balancing Simulator' }));
    await user.click(screen.getByRole('button', { name: '+20 burst' }));
    expect(screen.getAllByText(/Served:/i).length).toBeGreaterThanOrEqual(3);
  });

  it('opens Playground and exposes Topology Canvas and Capacity Estimator', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openNavItem(user, 'Playground');
    expect(await screen.findByRole('region', { name: 'Architecture topology canvas' }, { timeout: 5000 })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Capacity' }));
    expect(await screen.findByRole('heading', { name: 'Capacity estimator' }, { timeout: 5000 })).toBeInTheDocument();
  });

  it('supports global search palette with Ctrl+K and closes on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.keyboard('{Control>}k{/Control}');
    expect(screen.getByRole('dialog', { name: 'Global search' })).toBeInTheDocument();

    const input = screen.getByPlaceholderText(/Search Redis/i);
    await user.type(input, 'Redis');
    expect(screen.getByText(/Caching Strategies, Eviction & Stampedes/i)).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Global search' })).not.toBeInTheDocument();
  });

  it('opens interviews Question Bank, reads a complete answer, views 27 companies, and tests Mock/Timed Studio', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openNavItem(user, 'Interviews');
    expect(await screen.findByRole('heading', { name: 'Interview preparation' })).toBeInTheDocument();

    // Default tab: Question Bank lazy loads all 19 shards
    expect(await screen.findByText(/991 \/ 10,200/i, {}, { timeout: 10000 })).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: /Search question bank/i }), 'Why RAM');
    await user.click(screen.getByRole('button', { name: /Why RAM Is Much Faster Than SSD Storage/i }));
    expect(await screen.findByRole('heading', { name: 'Detailed technical explanation' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Follow-up questions and answers' })).toBeInTheDocument();

    // Companies (27) hub
    await user.click(screen.getByRole('tab', { name: 'Companies (27)' }));
    expect(await screen.findByText('Google')).toBeInTheDocument();
    expect(screen.getByText('Yahoo')).toBeInTheDocument();

    // Switch to Mock & Timed Studio tab
    await user.click(screen.getByRole('tab', { name: 'Mock & Timed Studio' }));
    await user.click(screen.getByRole('button', { name: /Show hint/i }));
    expect(screen.getByText('Hints')).toBeInTheDocument();

    // Verify Timed mode and Self-Assessment Revision workflow
    await user.click(screen.getByRole('button', { name: 'Timed' }));
    expect(screen.getByText('20:00')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Needs review \(add to Revision\)/i }));
    expect(screen.getByRole('button', { name: /Revision \(1\)/i })).toBeInTheDocument();
  }, 15000);

  it('opens the learner dashboard with honest empty states and a published-lesson recommendation', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openNavItem(user, 'Dashboard');
    expect(await screen.findByRole('heading', { name: 'Learning dashboard' })).toBeInTheDocument();
    expect(screen.getByText(/0\/135 published lessons/i)).toBeInTheDocument();
    expect(screen.getByText(/No lesson has been opened in this browser yet/i)).toBeInTheDocument();
    expect(screen.getByText(/No weak topics are flagged/i)).toBeInTheDocument();
    expect(screen.queryByText(/87\.43%/)).not.toBeInTheDocument();

    const start = await screen.findByRole('button', { name: /Start lesson|Continue path|Continue lesson/i });
    await user.click(start);
    expect(await screen.findByRole('heading', { name: /Knowledge check|1\. /i })).toBeInTheDocument();
  });

  it('shows a weak topic from stored quiz evidence and can open that lesson', async () => {
    localStorage.setItem(
      'dfs-learning-v2',
      JSON.stringify({
        progress: {
          'LES-001': {
            lessonId: 'LES-001',
            completed: false,
            bestQuizPct: 50,
            attempts: 1,
            lastViewedAt: '2026-12-20T10:00:00.000Z',
            completedAt: null,
          },
        },
        activePathId: 'cs-foundations',
        dailyGoalMinutes: 25,
        studyMinutesToday: 0,
        studyDays: [],
        bookmarks: [],
        savedResources: [],
        notes: {},
        practicedInterviews: [],
        quizAttemptLog: [
          {
            id: 'quiz-1',
            lessonId: 'LES-001',
            scorePct: 50,
            correctCount: 1,
            totalCount: 2,
            submittedAt: '2026-12-20T10:05:00.000Z',
            reconstructed: false,
          },
        ],
      }),
    );

    const user = userEvent.setup();
    render(<App />);
    await openNavItem(user, 'Dashboard');
    expect(await screen.findByRole('heading', { name: 'Learning dashboard' })).toBeInTheDocument();
    expect(await screen.findByText(/This topic may need another review/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Continue lesson/i }));
    expect(await screen.findByRole('heading', { name: /Knowledge check/i })).toBeInTheDocument();
  });

  it('opens Notes & Bookmarks manager cleanly', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openNavItem(user, 'Notes');
    expect(await screen.findByRole('heading', { name: /Engineering knowledge workspace/i })).toBeInTheDocument();
    expect(screen.getByText(/No personal notes yet/i)).toBeInTheDocument();
  });

  it('runs the new Number Systems & CPU Cycle lab and converts negative two’s complement', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openNavItem(user, 'Labs');
    await user.click(await screen.findByRole('tab', { name: /Number Systems & CPU Cycle Lab/i }));
    const input = await screen.findByLabelText('Decimal:');
    await user.clear(input);
    await user.type(input, '-1');
    expect(screen.getByText('0xFF')).toBeInTheDocument();
  });

  it('injects and restores a failure scenario inside the Playground canvas', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openNavItem(user, 'Playground');
    await user.click(await screen.findByRole('button', { name: 'Degrade Primary DB' }));
    expect(screen.getByText('Primary DB degraded')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Restore' }));
    expect(screen.queryByText('Primary DB degraded')).not.toBeInTheDocument();
  });

  it('opens a deep case study guide from the 40-case catalog', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openNavItem(user, 'Playground');
    await user.click(await screen.findByRole('tab', { name: /40 Cases/i }));
    const guides = await screen.findAllByRole('button', { name: /Deep guide/i });
    expect(guides.length).toBe(8);
    await user.click(guides[0]);
    expect(await screen.findByRole('heading', { name: /Capacity estimation math/i })).toBeInTheDocument();
  });
});
