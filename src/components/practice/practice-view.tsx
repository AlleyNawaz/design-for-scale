import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { QuizRunner } from '@/components/assessment/quiz-runner';
import { CodingChallengePanel } from '@/components/practice/coding-challenge-panel';
import { DesignLabPanel } from '@/components/practice/design-lab-panel';
import { loadPublishedAssessmentQuestions, questionsForLesson } from '@/data/assessment/catalog';
import { PRACTICE_CODING_CHALLENGES } from '@/data/assessment/coding-challenges';
import { SYSTEM_DESIGN_PRACTICE_LABS } from '@/data/assessment/system-design-labs';
import type { LabId } from '@/data/curriculum/types';
import { loadAllStructuredMeta } from '@/data/lessons-v2';
import type { LessonV2Meta } from '@/domain/lesson-v2-schema';
import {
  calculateAssessmentAnalytics,
  selectAdaptiveQuestions,
  type AssessmentQuestion,
} from '@/domain/assessment';
import { buildReviewBuckets } from '@/domain/assessment/review';
import { useLearning } from '@/state/learning-store';

type PracticeTab = 'overview' | 'lesson' | 'adaptive' | 'review' | 'coding' | 'design';

export function PracticeView({
  lessonId,
  designLabId = null,
  onOpenLesson,
  onOpenLab,
  onSelectPracticeLesson,
  onClearLesson,
}: {
  lessonId: string | null;
  designLabId?: string | null;
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: LabId) => void;
  onSelectPracticeLesson: (lessonId: string) => void;
  onClearLesson: () => void;
}) {
  const learning = useLearning();
  const [tab, setTab] = useState<PracticeTab>(lessonId ? 'lesson' : 'overview');
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [metas, setMetas] = useState<LessonV2Meta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (designLabId) setTab('design');
    else setTab(lessonId ? 'lesson' : 'overview');
  }, [lessonId, designLabId]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([loadPublishedAssessmentQuestions(), loadAllStructuredMeta()])
      .then(([loaded, loadedMeta]) => {
        if (!active) return;
        setQuestions(loaded);
        setMetas(loadedMeta);
        setError(null);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('Practice questions could not be loaded. Refresh and try again.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const lessonQuestions = useMemo(
    () => (lessonId ? questionsForLesson(questions, lessonId) : []),
    [lessonId, questions],
  );
  const analytics = calculateAssessmentAnalytics(learning.assessmentAttempts, learning.questionOutcomes);
  const review = useMemo(() => buildReviewBuckets(learning.questionOutcomes), [learning.questionOutcomes]);
  const adaptive = useMemo(
    () =>
      selectAdaptiveQuestions(questions, {
        outcomes: learning.questionOutcomes,
        recentLessonIds: learning.recentLessonIds,
      }),
    [questions, learning.questionOutcomes, learning.recentLessonIds],
  );
  const liveReviewIds = useMemo(
    () => [...new Set([...review.incorrect, ...review.unanswered, ...review.repeatedMistakes, ...learning.markedQuestionIds])],
    [review, learning.markedQuestionIds],
  );
  const [frozenReviewIds, setFrozenReviewIds] = useState<string[] | null>(null);
  const [frozenAdaptive, setFrozenAdaptive] = useState<typeof adaptive | null>(null);
  const [includeSolved, setIncludeSolved] = useState(false);

  useEffect(() => {
    if (tab === 'review') {
      setFrozenReviewIds((current) => current ?? liveReviewIds);
    } else {
      setFrozenReviewIds(null);
      setIncludeSolved(false);
    }
  }, [tab, liveReviewIds]);

  useEffect(() => {
    if (tab === 'adaptive' && questions.length > 0) {
      setFrozenAdaptive((current) => current ?? adaptive);
    } else if (tab !== 'adaptive') {
      setFrozenAdaptive(null);
    }
  }, [tab, adaptive, questions.length]);

  const activeAdaptive = frozenAdaptive ?? adaptive;
  const adaptiveQuestions = activeAdaptive.questionIds
    .map((id) => questions.find((question) => question.id === id))
    .filter((question): question is AssessmentQuestion => Boolean(question));
  const reviewIds = [
    ...new Set([...(frozenReviewIds ?? liveReviewIds), ...(includeSolved ? review.solved : [])]),
  ];
  const reviewQuestions = reviewIds
    .map((id) => questions.find((question) => question.id === id))
    .filter((question): question is AssessmentQuestion => Boolean(question));
  const activeMeta = lessonId ? metas.find((item) => item.id === lessonId) : undefined;

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center p-8 text-sm text-[var(--text-muted)]" aria-busy="true">
        Loading practice…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 p-6">
        <p className="text-sm text-[var(--status-danger)]">{error}</p>
      </div>
    );
  }

  return (
    <div className="scroll-pane flex-1 p-4 md:p-6">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-4">
        <header className="flex flex-col gap-2">
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">Practice</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Apply a lesson, review mistakes, and try coding or design challenges. Scores are practice evidence, not mastery.
            Anonymous practice stays in this browser.
          </p>
        </header>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Practice sections">
          {(
            [
              ['overview', 'Overview'],
              ['lesson', 'Lesson practice'],
              ['adaptive', 'Adaptive'],
              ['review', 'Mistakes'],
              ['coding', 'Coding traces'],
              ['design', 'Design labs'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`pressable h-8 rounded-[var(--radius-sm)] border px-2.5 text-xs cursor-pointer ${
                tab === id
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'overview' ? (
          <div className="grid gap-3 md:grid-cols-2">
            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Assessment activity</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{analytics.note}</p>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-[var(--text-muted)]">Scored attempts</dt>
                  <dd className="font-mono-tabular text-sm font-semibold">{analytics.attemptCount}</dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Question accuracy</dt>
                  <dd className="font-mono-tabular text-sm font-semibold">
                    {analytics.accuracy === null ? 'None yet' : `${analytics.accuracy}%`}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Repeated mistakes</dt>
                  <dd className="font-mono-tabular text-sm font-semibold">{analytics.repeatedMistakeCount}</dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Hints used</dt>
                  <dd className="font-mono-tabular text-sm font-semibold">{analytics.hintUsageCount}</dd>
                </div>
              </dl>
            </section>
            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Start from a lesson</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Lesson practice uses that lesson's knowledge check and any applied questions linked to it.
              </p>
              <label className="mt-3 flex flex-col gap-1 text-xs">
                <span>Published lesson</span>
                <select
                  aria-label="Choose a lesson to practice"
                  className="h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2"
                  value={lessonId ?? ''}
                  onChange={(event) => {
                    const next = event.target.value;
                    if (!next) onClearLesson();
                    else onSelectPracticeLesson(next);
                  }}
                >
                  <option value="">Select a lesson</option>
                  {metas.map((meta) => (
                    <option key={meta.id} value={meta.id}>
                      {meta.id} · {meta.title}
                    </option>
                  ))}
                </select>
              </label>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => setTab('adaptive')}>
                  Adaptive practice
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setTab('review')}>
                  Review mistakes
                </Button>
              </div>
            </section>
          </div>
        ) : null}

        {tab === 'lesson' ? (
          lessonId ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    {activeMeta ? `${activeMeta.id}: ${activeMeta.title}` : lessonId}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    These questions stay on this lesson. Unrelated topics are not mixed in.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" onClick={() => onOpenLesson(lessonId)}>
                    Open lesson
                  </Button>
                  <Button variant="ghost" size="sm" onClick={onClearLesson}>
                    Clear lesson filter
                  </Button>
                </div>
              </div>
              {lessonQuestions.length === 0 ? (
                <p className="text-sm text-[var(--text-secondary)]">
                  This lesson has no published scored questions yet. Use the lesson exercise, then return here after another lesson.
                </p>
              ) : (
                <QuizRunner
                  assessmentId={`lesson-practice:${lessonId}`}
                  title={`${activeMeta?.title ?? lessonId} practice`}
                  kind="practice"
                  questions={lessonQuestions}
                  paginated={lessonQuestions.length > 8}
                  onOpenLesson={onOpenLesson}
                />
              )}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-secondary)]">Choose a lesson from Overview to start contextual practice.</p>
          )
        ) : null}

        {tab === 'adaptive' ? (
          <div className="flex flex-col gap-3">
            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Why these questions</h2>
              <ul className="mt-2 list-disc pl-4 text-xs text-[var(--text-secondary)]">
                {activeAdaptive.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
              {activeAdaptive.missingHistory ? (
                <p className="mt-2 text-xs text-[var(--text-muted)]">Missing history is not treated as weak performance.</p>
              ) : null}
            </section>
            <QuizRunner
              assessmentId="adaptive-practice"
              title="Adaptive practice"
              kind="adaptive"
              questions={adaptiveQuestions}
              paginated
              onOpenLesson={onOpenLesson}
            />
          </div>
        ) : null}

        {tab === 'review' ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              <Badge tone="danger">{review.incorrect.length} incorrect</Badge>
              <Badge tone="warn">{review.unanswered.length} unanswered</Badge>
              <Badge tone="warn">{review.repeatedMistakes.length} repeated</Badge>
              <Badge tone="neutral">{learning.markedQuestionIds.length} marked</Badge>
              <Badge tone="ok">{review.solved.length} later solved</Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setFrozenReviewIds(liveReviewIds);
                  setIncludeSolved(false);
                }}
              >
                Refresh review set
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setIncludeSolved((value) => !value)}>
                {includeSolved ? 'Hide previously solved' : 'Include previously solved'}
              </Button>
            </div>
            {reviewQuestions.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">
                No scored mistakes yet. Complete a practice quiz, then return here to retry missed questions.
              </p>
            ) : (
              <QuizRunner
                assessmentId="mistake-review"
                title="Mistake review"
                kind="practice"
                questions={reviewQuestions}
                paginated
                onOpenLesson={onOpenLesson}
              />
            )}
          </div>
        ) : null}

        {tab === 'coding' ? <CodingChallengePanel lessonId={lessonId} onOpenLesson={onOpenLesson} /> : null}
        {tab === 'design' ? (
          <DesignLabPanel
            lessonId={designLabId ? null : lessonId}
            preferredLabId={designLabId}
            onOpenLesson={onOpenLesson}
            onOpenLab={onOpenLab}
          />
        ) : null}

        {tab === 'overview' ? (
          <p className="text-xs text-[var(--text-muted)]">
            {questions.length} scored questions loaded from published lesson checks, legacy lesson checks, and applied practice.
            Coding traces: {PRACTICE_CODING_CHALLENGES.length}. Design labs: {SYSTEM_DESIGN_PRACTICE_LABS.length}.
          </p>
        ) : null}
      </div>
    </div>
  );
}
