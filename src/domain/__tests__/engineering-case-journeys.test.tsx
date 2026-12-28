import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';
import { CaseLibraryView } from '@/components/cases/case-library-view';
import { CaseReader } from '@/components/cases/case-reader';
import { LearningProvider } from '@/state/learning-store';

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

async function openCases(user: ReturnType<typeof userEvent.setup>) {
  render(<App />);
  const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
  await user.click(within(nav).getByRole('button', { name: 'Explore' }));
  await user.click(within(nav).getByRole('menuitem', { name: /Case Studies/ }));
  expect(await screen.findByRole('heading', { name: 'Engineering case studies' })).toBeInTheDocument();
}

describe('engineering case study journeys', () => {
  it('Journey A: reads a case, explores a diagram, opens a related lesson, and returns', async () => {
    const user = userEvent.setup();
    await openCases(user);

    await user.type(screen.getByLabelText('Search engineering case studies'), 'GitLab');
    expect(screen.getByRole('heading', { name: /GitLab.com database deletion/i })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Open case study' })[0]);

    expect(await screen.findByRole('heading', { name: /GitLab.com database deletion/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Architecture' })).toBeInTheDocument();
    expect(screen.getByText('GitLab.com 2017 recovery boundaries')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Open LES-063:/i }));
    expect(await screen.findByRole('heading', { name: /Connection Pooling, Read Replicas/i }, { timeout: 5000 })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /Back to case study/i })[0]);
    expect(await screen.findByRole('heading', { name: /GitLab.com database deletion/i })).toBeInTheDocument();
  }, 15000);

  it('Journey B: submits an architecture decision and reviews criteria and the reference discussion', async () => {
    const user = userEvent.setup();
    await openCases(user);
    await user.type(screen.getByLabelText('Search engineering case studies'), 'URL shortener');
    await user.click(screen.getAllByRole('button', { name: 'Open case study' })[0]);
    expect(await screen.findByRole('heading', { name: /Hypothetical URL shortener/i })).toBeInTheDocument();

    expect(screen.getByText('Evaluation criteria')).toBeInTheDocument();
    await user.type(
      screen.getByLabelText(/requirements$/i),
      'Redirects must stay fast and each short code must map to one destination.',
    );
    await user.type(
      screen.getByLabelText(/approach$/i),
      'Cache hot codes, keep the durable mapping unique, and queue analytics after the redirect.',
    );
    await user.type(
      screen.getByLabelText(/trade-offs$/i),
      'A cache miss costs latency. A stale cache entry needs invalidation after a destination change.',
    );
    await user.click(screen.getByRole('button', { name: 'Submit decision' }));
    expect(await screen.findByText('Reference discussion')).toBeInTheDocument();
  });

  it('Journey C: analyzes a documented incident from trigger through prevention', async () => {
    const user = userEvent.setup();
    await openCases(user);
    await user.type(screen.getByLabelText('Search engineering case studies'), 'Cloudflare');
    await user.click(screen.getAllByRole('button', { name: 'Open case study' })[0]);

    expect(await screen.findByRole('heading', { name: /Cloudflare WAF regex outage/i })).toBeInTheDocument();
    expect(screen.getByText('Documented incident. Details come from the cited public report.')).toBeInTheDocument();
    expect(screen.getByText(/Triggering event/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Contributing factors' })).toBeInTheDocument();
    expect(screen.getByText(/Detection\./)).toBeInTheDocument();
    expect(screen.getByText(/Recovery\./)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Prevention' })).toBeInTheDocument();
  });

  it('Journey D: lets an anonymous learner read a published case and attempt an exercise', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.queryByRole('button', { name: /sign in|log in|create account/i })).not.toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
    await user.click(within(nav).getByRole('button', { name: 'Explore' }));
  await user.click(within(nav).getByRole('menuitem', { name: /Case Studies/ }));
    expect(await screen.findByRole('heading', { name: 'Engineering case studies' })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Open case study' })[0]);
    expect(await screen.findByRole('heading', { name: 'Practical challenges' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit decision' })).toBeInTheDocument();
  });

  it('Journey E: keeps case reading, diagrams, filters, and exercises usable on a narrow layout', async () => {
    const user = userEvent.setup();
    render(
      <LearningProvider>
        <CaseLibraryView onOpenCase={() => undefined} />
      </LearningProvider>,
    );
    expect(screen.getByLabelText('Domain')).toBeInTheDocument();
    expect(screen.getByLabelText('Search engineering case studies')).toBeInTheDocument();

    render(
      <LearningProvider>
        <CaseReader
          caseId="ecs-url-shortener"
          onBack={() => undefined}
          onOpenLesson={() => undefined}
          onOpenCase={() => undefined}
          onOpenPracticeLab={() => undefined}
        />
      </LearningProvider>,
    );
    expect(screen.getByRole('heading', { level: 1, name: /Hypothetical URL shortener/i })).toBeInTheDocument();
    expect(screen.getByText('Hypothetical redirect path')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit decision' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Back to case library' }));
  });

  it('hides unpublished cases from the public reader', () => {
    render(
      <LearningProvider>
        <CaseReader
          caseId="ecs-draft-video-pipeline"
          onBack={() => undefined}
          onOpenLesson={() => undefined}
          onOpenCase={() => undefined}
          onOpenPracticeLab={() => undefined}
        />
      </LearningProvider>,
    );
    expect(screen.getByRole('heading', { name: 'Case study unavailable' })).toBeInTheDocument();
    expect(screen.queryByText('Draft video pipeline case')).not.toBeInTheDocument();
  });

  it('shows a useful empty state when filters match nothing', async () => {
    const user = userEvent.setup();
    render(
      <LearningProvider>
        <CaseLibraryView onOpenCase={() => undefined} />
      </LearningProvider>,
    );
    await user.type(screen.getByLabelText('Search engineering case studies'), 'zzzz-no-match');
    expect(screen.getByRole('heading', { name: 'No cases match these filters' })).toBeInTheDocument();
  });
});
