import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/App';
import { StructuredLessonReader } from '@/components/curriculum/structured-lesson-reader';
import { CachingLab } from '@/components/labs/caching-lab';
import { PracticeView } from '@/components/practice/practice-view';
import { LearningProvider } from '@/state/learning-store';

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  localStorage.clear();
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

describe('assessment journeys', () => {
  it('Journey A: completes a lesson quiz, reads explanations, and offers practice next', async () => {
    const user = userEvent.setup();
    const onPractice = vi.fn();
    render(
      <LearningProvider>
        <StructuredLessonReader
          lessonId="LES-002"
          onSelectLesson={() => undefined}
          onBackToCurriculum={() => undefined}
          onOpenLab={() => undefined}
          onOpenPractice={onPractice}
        />
      </LearningProvider>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Binary, Hexadecimal/i })).toBeInTheDocument();
    });
    await user.click(screen.getByRole('radio', { name: '0xF5' }));
    await user.click(screen.getByRole('radio', { name: '256' }));
    await user.click(screen.getByRole('radio', { name: '50 MB/s' }));
    await user.click(screen.getByRole('button', { name: /Check answers/i }));
    expect(screen.getAllByText(/Correct\./i)).toHaveLength(3);
    await user.click(screen.getByRole('button', { name: /Practice this lesson/i }));
    expect(onPractice).toHaveBeenCalledWith('LES-002');
    await user.click(screen.getByRole('button', { name: /Back to curriculum/i }));
  }, 15000);

  it('Journey B: records a mistake and retries it from review', async () => {
    const user = userEvent.setup();
    render(
      <LearningProvider>
        <PracticeView
          lessonId="LES-088"
          onOpenLesson={() => undefined}
          onOpenLab={() => undefined}
          onSelectPracticeLesson={() => undefined}
          onClearLesson={() => undefined}
        />
      </LearningProvider>,
    );

    expect(await screen.findByRole('heading', { name: 'Practice' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Lesson practice' }));
    expect(await screen.findByText(/A user updates their profile on the primary/i)).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: /The write never committed on the primary/i }));
    const unanswered = screen.getByRole('button', { name: /Check answers/i });
    await user.click(unanswered);
    const submitAnyway = screen.queryByRole('button', { name: /Submit with unanswered questions/i });
    if (submitAnyway) await user.click(submitAnyway);
    expect(await screen.findByText(/Results/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Mistakes' }));
    expect(await screen.findByText(/A user updates their profile on the primary/i)).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: /The replica served a stale read/i }));
    await user.click(screen.getByRole('button', { name: /Check answers/i }));
    const submitReview = screen.queryByRole('button', { name: /Submit with unanswered questions/i });
    if (submitReview) await user.click(submitReview);
    expect(await screen.findByText(/Correct\./i)).toBeInTheDocument();
    expect(screen.getByText(/1 later solved/i)).toBeInTheDocument();
    const stored = JSON.parse(localStorage.getItem('dfs-learning-v2') ?? '{}') as {
      questionOutcomes?: Array<{ questionId: string; correct: boolean }>;
    };
    const latest = (stored.questionOutcomes ?? []).find((item) => item.questionId === 'ap-repl-lag-1');
    expect(latest?.correct).toBe(true);
  });

  it('Journey C: coding traces stay honest about non-execution', async () => {
    const user = userEvent.setup();
    render(
      <LearningProvider>
        <PracticeView
          lessonId={null}
          onOpenLesson={() => undefined}
          onOpenLab={() => undefined}
          onSelectPracticeLesson={() => undefined}
          onClearLesson={() => undefined}
        />
      </LearningProvider>,
    );
    await user.click(await screen.findByRole('tab', { name: 'Coding traces' }));
    expect(await screen.findByText(/not a compiler, sandbox, or hidden-test judge/i)).toBeInTheDocument();
    await user.click(screen.getByLabelText(/Predicted sample output/i));
    await user.paste('[0,1]');
    await user.type(screen.getByLabelText(/^Approach$/i), 'Store seen values in a map and return complementary indexes.');
    await user.type(screen.getByLabelText(/Expected complexity/i), 'O(N) time and O(N) space');
    await user.click(screen.getByRole('button', { name: /Check sample trace/i }));
    expect(await screen.findByText(/does not compile or run your code/i)).toBeInTheDocument();
    expect(screen.getByText(/matches the published example/i)).toBeInTheDocument();
  });

  it('Journey D: design labs require a written response and show the rubric', async () => {
    const user = userEvent.setup();
    render(
      <LearningProvider>
        <PracticeView
          lessonId={null}
          onOpenLesson={() => undefined}
          onOpenLab={() => undefined}
          onSelectPracticeLesson={() => undefined}
          onClearLesson={() => undefined}
        />
      </LearningProvider>,
    );
    await user.click(await screen.findByRole('tab', { name: 'Design labs' }));
    expect(await screen.findByRole('heading', { name: 'URL shortener' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Save design and compare/i }));
    expect(await screen.findByText(/Open-ended design is not scored from empty fields/i)).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Requirement notes/i), 'Create short codes and redirect readers with uniqueness.');
    await user.type(screen.getByLabelText(/^Architecture$/i), 'API servers write mappings to a durable store and cache hot redirects.');
    await user.type(screen.getByLabelText('Trade-off reasoning'), 'Random codes avoid a single counter bottleneck at the cost of collision retries.');
    await user.click(screen.getByRole('button', { name: /Save design and compare/i }));
    expect(await screen.findByText(/Reference discussion/i)).toBeInTheDocument();
    expect(screen.getByText(/Requirement understanding/i)).toBeInTheDocument();
  });

  it('Journey E: adaptive practice explains selection from real evidence', async () => {
    localStorage.setItem(
      'dfs-learning-v2',
      JSON.stringify({
        progress: {},
        activePathId: 'cs-foundations',
        dailyGoalMinutes: 25,
        studyMinutesToday: 0,
        studyDays: [],
        bookmarks: [],
        savedResources: [],
        notes: {},
        practicedInterviews: [],
        questionOutcomes: [
          {
            questionId: 'ap-repl-lag-1',
            lessonId: 'LES-088',
            topic: 'Replication',
            difficulty: 'intermediate',
            correct: false,
            unanswered: false,
            credit: 0,
            assessmentId: 'lesson-practice:LES-088',
            submittedAt: '2026-12-18T10:00:00.000Z',
          },
          {
            questionId: 'ap-repl-lag-1',
            lessonId: 'LES-088',
            topic: 'Replication',
            difficulty: 'intermediate',
            correct: false,
            unanswered: false,
            credit: 0,
            assessmentId: 'lesson-practice:LES-088',
            submittedAt: '2026-12-19T10:00:00.000Z',
          },
        ],
      }),
    );
    const user = userEvent.setup();
    render(
      <LearningProvider>
        <PracticeView
          lessonId={null}
          onOpenLesson={() => undefined}
          onOpenLab={() => undefined}
          onSelectPracticeLesson={() => undefined}
          onClearLesson={() => undefined}
        />
      </LearningProvider>,
    );
    await user.click(await screen.findByRole('tab', { name: 'Adaptive' }));
    expect(await screen.findByText(/missed it 2 times/i)).toBeInTheDocument();
  });

  it('Journey F: anonymous learners can open practice without signing in', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(within(screen.getByRole('navigation', { name: 'Primary navigation' })).getByRole('button', { name: 'Practice' }));
    await user.click(within(screen.getByRole('navigation', { name: 'Primary navigation' })).getByRole('menuitem', { name: /Practice Hub/ }));
    expect(await screen.findByRole('heading', { name: 'Practice' })).toBeInTheDocument();
    expect(screen.queryByText(/sign in|log in|create an account/i)).not.toBeInTheDocument();
  });

  it('Journey G: practice controls remain available on a narrow viewport', async () => {
    const user = userEvent.setup();
    render(
      <LearningProvider>
        <PracticeView
          lessonId="LES-088"
          onOpenLesson={() => undefined}
          onOpenLab={() => undefined}
          onSelectPracticeLesson={() => undefined}
          onClearLesson={() => undefined}
        />
      </LearningProvider>,
    );
    await user.click(await screen.findByRole('tab', { name: 'Adaptive' }));
    expect(await screen.findByRole('navigation', { name: 'Question navigator' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Check answers/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mark for review/i })).toBeInTheDocument();
  });
});

describe('caching lab', () => {
  it('expires keys after time advances and restores the starting cache on reset', async () => {
    const user = userEvent.setup();
    render(<CachingLab />);
    expect(screen.getByText('home')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Advance time' }));
    await user.click(screen.getByRole('button', { name: 'Advance time' }));
    expect(screen.getByText(/expired/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset cache lab' }));
    expect(screen.getByText('home')).toBeInTheDocument();
    expect(screen.getByText(/Lab reset to the starting cache/i)).toBeInTheDocument();
  });
});
