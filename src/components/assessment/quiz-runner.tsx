import clsx from 'clsx';
import { useEffect, useMemo, useState } from 'react';
import { isAnswerComplete, isUnanswered } from '@/domain/assessment/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/field';
import {
  evaluateQuestion,
  nextHint,
  scoreAssessment,
  type AssessmentQuestion,
  type AssessmentScore,
  type LearnerAnswer,
  type QuizSessionState,
} from '@/domain/assessment';
import {
  createQuizSession,
  goToQuestion,
  recordHintUse,
  restoreQuizSession,
  setSessionAnswer,
  submitQuizSession,
  toggleReviewMark,
  unansweredQuestionIds,
} from '@/domain/assessment/quiz-session';
import { useLearning } from '@/state/learning-store';
import { saveQuestionCard } from '@/domain/knowledge/actions';

function choiceAnswer(ids: string[]): LearnerAnswer {
  return { kind: 'choice', choiceIds: ids };
}

export function QuizRunner({
  assessmentId,
  title,
  kind,
  questions,
  paginated = false,
  onSubmitted,
  onOpenLesson,
}: {
  assessmentId: string;
  title: string;
  kind: QuizSessionState['kind'];
  questions: AssessmentQuestion[];
  paginated?: boolean;
  onSubmitted?: (score: AssessmentScore, session: QuizSessionState) => void;
  onOpenLesson?: (lessonId: string) => void;
}) {
  const { quizSessions, saveQuizSession, recordAssessmentResult } = useLearning();
  const questionKey = questions.map((question) => question.id).join('|');
  const questionIds = useMemo(() => (questionKey ? questionKey.split('|') : []), [questionKey]);
  const fallback = useMemo(
    () => createQuizSession({ assessmentId, kind, title, questionIds }),
    [assessmentId, kind, title, questionIds],
  );
  const restoredOnMount = restoreQuizSession(quizSessions[assessmentId], fallback);
  const [session, setSession] = useState<QuizSessionState>(restoredOnMount);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [score, setScore] = useState<AssessmentScore | null>(() =>
    restoredOnMount.submittedAt ? scoreAssessment(questions, restoredOnMount.answers) : null,
  );
  const [recordedKey, setRecordedKey] = useState<string | null>(
    restoredOnMount.submittedAt ? restoredOnMount.startedAt : null,
  );
  const [submittedQuestions, setSubmittedQuestions] = useState<AssessmentQuestion[] | null>(
    restoredOnMount.submittedAt ? questions : null,
  );
  const [elapsedSeconds, setElapsedSeconds] = useState<number | null>(() => {
    if (!restoredOnMount.submittedAt) return null;
    const started = Date.parse(restoredOnMount.startedAt);
    const ended = Date.parse(restoredOnMount.submittedAt);
    return Number.isFinite(started) && Number.isFinite(ended) ? Math.max(1, Math.round((ended - started) / 1000)) : null;
  });
  const renderedQuestions = submittedQuestions ?? questions;

  useEffect(() => {
    const restored = restoreQuizSession(quizSessions[assessmentId], fallback);
    setSession(restored);
    setConfirmOpen(false);
    setRevealedHints({});
    if (restored.submittedAt) {
      setScore(scoreAssessment(questions, restored.answers));
      setSubmittedQuestions(questions);
      setRecordedKey(restored.startedAt);
      const started = Date.parse(restored.startedAt);
      const ended = Date.parse(restored.submittedAt);
      setElapsedSeconds(
        Number.isFinite(started) && Number.isFinite(ended) ? Math.max(1, Math.round((ended - started) / 1000)) : null,
      );
    } else {
      setScore(null);
      setSubmittedQuestions(null);
      setRecordedKey(null);
      setElapsedSeconds(null);
    }
    // Restore only when the assessment identity or question set changes.
    // Depending on quizSessions would overwrite in-progress answers after every save.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assessmentId, fallback]);

  useEffect(() => {
    saveQuizSession(session);
  }, [session, saveQuizSession]);

  useEffect(() => {
    const dirty =
      !session.submittedAt && Object.values(session.answers).some((answer) => !isUnanswered(answer));
    const onLeave = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onLeave);
    return () => window.removeEventListener('beforeunload', onLeave);
  }, [session]);

  const current = renderedQuestions[session.currentIndex] ?? renderedQuestions[0];
  const unanswered = unansweredQuestionIds(session, renderedQuestions);
  const visibleQuestions = paginated && current ? [current] : renderedQuestions;

  const updateAnswer = (questionId: string, answer: LearnerAnswer) => {
    setSession((prev) => setSessionAnswer(prev.submittedAt ? { ...prev, submittedAt: null } : prev, questionId, answer));
    setScore(null);
    setSubmittedQuestions(null);
    setRecordedKey(null);
    setElapsedSeconds(null);
  };

  const submit = () => {
    if (session.submittedAt && recordedKey === session.startedAt) return;
    const submitted = submitQuizSession(session);
    const result = scoreAssessment(questions, submitted.answers);
    const hintCount = Object.values(submitted.hintCounts).reduce((sum, count) => sum + count, 0);
    setSession(submitted);
    setScore(result);
    setSubmittedQuestions(questions);
    setConfirmOpen(false);
    setRecordedKey(submitted.startedAt);
    const started = Date.parse(submitted.startedAt);
    setElapsedSeconds(Number.isFinite(started) ? Math.max(1, Math.round((Date.now() - started) / 1000)) : null);
    recordAssessmentResult({
      assessmentId,
      kind,
      title,
      score: result,
      questions,
      startedAt: submitted.startedAt,
      hintCount,
    });
    saveQuizSession(submitted);
    onSubmitted?.(result, submitted);
  };

  const retry = () => {
    const next = createQuizSession({ assessmentId, kind, title, questionIds });
    setSession(next);
    setScore(null);
    setSubmittedQuestions(null);
    setConfirmOpen(false);
    setRecordedKey(null);
    setRevealedHints({});
    setElapsedSeconds(null);
    saveQuizSession(next);
  };

  if (renderedQuestions.length === 0) {
    return (
      <p className="text-sm text-[var(--text-secondary)]">No published questions are available for this practice set.</p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Practice quiz. This is not a proctored exam. Answers are scored in this browser.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge tone="neutral">{renderedQuestions.length} questions</Badge>
          <Badge tone={unanswered.length ? 'warn' : 'ok'}>{unanswered.length} unanswered</Badge>
        </div>
      </div>

      {paginated ? (
        <div className="flex flex-wrap gap-1.5" role="navigation" aria-label="Question navigator">
          {renderedQuestions.map((question, index) => {
            const answered = !unanswered.includes(question.id);
            const marked = session.markedForReview.includes(question.id);
            return (
              <button
                key={question.id}
                type="button"
                aria-current={index === session.currentIndex ? 'step' : undefined}
                aria-label={`Question ${index + 1}${answered ? ', answered' : ', unanswered'}${marked ? ', marked for review' : ''}`}
                onClick={() => setSession((prev) => goToQuestion(prev, index))}
                className={clsx(
                  'pressable h-8 min-w-8 rounded-[var(--radius-sm)] border px-2 text-xs font-mono-tabular cursor-pointer',
                  index === session.currentIndex
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : marked
                      ? 'border-[var(--status-warn-border)] bg-[var(--status-warn-soft)]'
                      : answered
                        ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]',
                )}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      ) : null}

      {visibleQuestions.map((question, visibleIndex) => {
        const index = paginated ? session.currentIndex : visibleIndex;
        const answer = session.answers[question.id];
        const evaluation = score ? evaluateQuestion(question, answer) : null;
        const hintCount = revealedHints[question.id] ?? 0;
        const hintState = nextHint(question.hints, hintCount);
        const selectedWrongId =
          answer?.kind === 'choice' ? answer.choiceIds.find((id) => !question.correctChoiceIds.includes(id)) : undefined;
        return (
          <section
            key={question.id}
            className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3"
            aria-labelledby={`${question.id}-prompt`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 id={`${question.id}-prompt`} className="text-[13.5px] font-medium text-[var(--text-primary)] whitespace-pre-wrap">
                {index + 1}. {question.prompt}
              </h3>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSession((prev) => toggleReviewMark(prev, question.id))}
              >
                {session.markedForReview.includes(question.id) ? 'Marked' : 'Mark for review'}
              </Button>
            </div>

            {(question.type === 'single_choice' ||
              question.type === 'true_false' ||
              question.type === 'architecture' ||
              question.type === 'scenario' ||
              question.type === 'code_interpretation' ||
              question.type === 'output_prediction') && (
              <div className="flex flex-col gap-1.5" role="radiogroup" aria-label={question.prompt}>
                {question.choices.map((choice) => {
                  const picked = answer?.kind === 'choice' && answer.choiceIds.includes(choice.id);
                  return (
                    <label
                      key={choice.id}
                      className={clsx(
                        'flex items-start gap-2.5 rounded-[var(--radius-sm)] border px-3 py-2 text-xs cursor-pointer',
                        evaluation && question.correctChoiceIds.includes(choice.id)
                          ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-soft)]'
                          : evaluation && picked && !evaluation.correct
                            ? 'border-[var(--status-danger-border)] bg-[var(--status-danger-soft)]'
                            : picked
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]',
                      )}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        checked={Boolean(picked)}
                        onChange={() => updateAnswer(question.id, choiceAnswer([choice.id]))}
                        className="mt-0.5 accent-[var(--accent)]"
                      />
                      <span>{choice.text}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {question.type === 'multiple_select' ? (
              <div className="flex flex-col gap-1.5">
                {question.choices.map((choice) => {
                  const selected = answer?.kind === 'choice' ? answer.choiceIds : [];
                  const picked = selected.includes(choice.id);
                  return (
                    <label key={choice.id} className="flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={picked}
                        onChange={() => {
                          const next = picked ? selected.filter((id) => id !== choice.id) : [...selected, choice.id];
                          updateAnswer(question.id, choiceAnswer(next));
                        }}
                      />
                      <span>{choice.text}</span>
                    </label>
                  );
                })}
              </div>
            ) : null}

            {question.type === 'ordering' ? (
              <div className="flex flex-col gap-2">
                <p className="text-[11px] text-[var(--text-muted)]">
                  {isAnswerComplete(question, answer)
                    ? 'This order is recorded.'
                    : 'The list below is only a starting order. Move an item or confirm the order before it counts as an answer.'}
                </p>
              <ol className="flex flex-col gap-1.5">
                {(answer?.kind === 'order' && answer.order.length > 0 ? answer.order : question.choices.map((choice) => choice.id)).map(
                  (choiceId, orderIndex, order) => {
                    const choice = question.choices.find((item) => item.id === choiceId);
                    return (
                      <li key={choiceId} className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-2 text-xs">
                        <span>{choice?.text ?? choiceId}</span>
                        <span className="flex gap-1">
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={orderIndex === 0}
                            aria-label={`Move ${choice?.text ?? choiceId} up`}
                            onClick={() => {
                              const next = [...order];
                              [next[orderIndex - 1], next[orderIndex]] = [next[orderIndex], next[orderIndex - 1]];
                              updateAnswer(question.id, { kind: 'order', order: next });
                            }}
                          >
                            Up
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={orderIndex === order.length - 1}
                            aria-label={`Move ${choice?.text ?? choiceId} down`}
                            onClick={() => {
                              const next = [...order];
                              [next[orderIndex + 1], next[orderIndex]] = [next[orderIndex], next[orderIndex + 1]];
                              updateAnswer(question.id, { kind: 'order', order: next });
                            }}
                          >
                            Down
                          </Button>
                        </span>
                      </li>
                    );
                  },
                )}
              </ol>
                {!score && !isAnswerComplete(question, answer) ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      updateAnswer(question.id, {
                        kind: 'order',
                        order:
                          answer?.kind === 'order' && answer.order.length > 0
                            ? answer.order
                            : question.choices.map((choice) => choice.id),
                      })
                    }
                  >
                    Confirm this order
                  </Button>
                ) : null}
              </div>
            ) : null}

            {question.type === 'matching' ? (
              <div className="flex flex-col gap-2">
                <p className="text-[11px] text-[var(--text-muted)]">
                  {isAnswerComplete(question, answer)
                    ? 'Every prompt has a match.'
                    : 'Match every prompt before this question counts as answered.'}
                </p>
                {question.matchingPrompts.map((prompt) => (
                  <label key={prompt.id} className="flex flex-col gap-1 text-xs">
                    <span>{prompt.text}</span>
                    <select
                      className="h-8 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2"
                      value={answer?.kind === 'match' ? answer.pairs[prompt.id] ?? '' : ''}
                      onChange={(event) => {
                        const pairs = answer?.kind === 'match' ? { ...answer.pairs } : {};
                        pairs[prompt.id] = event.target.value;
                        updateAnswer(question.id, { kind: 'match', pairs });
                      }}
                    >
                      <option value="">Select a match</option>
                      {question.matchingTargets.map((target) => (
                        <option key={target.id} value={target.id}>
                          {target.text}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            ) : null}

            {question.type === 'short_answer' ? (
              <Textarea
                aria-label={`Answer for ${question.title}`}
                rows={3}
                value={answer?.kind === 'text' ? answer.text : ''}
                onChange={(event) => updateAnswer(question.id, { kind: 'text', text: event.target.value })}
              />
            ) : null}

            {question.type === 'numerical' ? (
              <Input
                aria-label={`Numeric answer for ${question.title}`}
                inputMode="decimal"
                value={answer?.kind === 'number' && answer.value !== null ? String(answer.value) : ''}
                onChange={(event) => {
                  const raw = event.target.value.trim();
                  updateAnswer(question.id, { kind: 'number', value: raw === '' ? null : Number(raw) });
                }}
              />
            ) : null}

            {question.hints.length > 0 && !score ? (
              <div className="flex flex-col gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={hintCount >= question.hints.length}
                  onClick={() => {
                    setRevealedHints((prev) => ({
                      ...prev,
                      [question.id]: nextHint(question.hints, prev[question.id] ?? 0).nextCount,
                    }));
                    setSession((prev) => recordHintUse(prev, question.id));
                  }}
                >
                  {hintCount === 0 ? 'Show hint' : 'Next hint'}
                </Button>
                {hintCount > 0 ? (
                  <ol className="list-decimal pl-4 text-xs text-[var(--text-secondary)]">
                    {question.hints.slice(0, hintCount).map((hint) => (
                      <li key={hint}>{hint}</li>
                    ))}
                  </ol>
                ) : null}
                {hintState.exhausted && hintCount > 0 ? (
                  <p className="text-[11px] text-[var(--text-muted)]">Hints do not reduce your score.</p>
                ) : null}
              </div>
            ) : null}

            {evaluation ? (
              <div className="text-xs leading-relaxed text-[var(--text-secondary)]">
                <strong className={evaluation.correct ? 'text-[var(--status-ok)]' : 'text-[var(--status-danger)]'}>
                  {evaluation.unanswered ? 'Unanswered.' : evaluation.correct ? 'Correct.' : 'Review:'}
                </strong>{' '}
                {evaluation.explanation}
                {selectedWrongId && question.whyIncorrect[selectedWrongId] ? (
                  <span className="block mt-1">{question.whyIncorrect[selectedWrongId]}</span>
                ) : null}
                {question.lessonId && onOpenLesson ? (
                  <button
                    type="button"
                    className="mt-1 block text-[var(--accent)] cursor-pointer hover:underline"
                    onClick={() => onOpenLesson(question.lessonId!)}
                  >
                    Review {question.lessonId}
                  </button>
                ) : question.lessonId ? (
                  <span className="block mt-1 text-[var(--text-muted)]">Review {question.lessonId} for the related lesson.</span>
                ) : null}
              </div>
            ) : null}
          </section>
        );
      })}

      {paginated ? (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" disabled={session.currentIndex === 0} onClick={() => setSession((prev) => goToQuestion(prev, prev.currentIndex - 1))}>
            Previous
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={session.currentIndex >= renderedQuestions.length - 1}
            onClick={() => setSession((prev) => goToQuestion(prev, prev.currentIndex + 1))}
          >
            Next
          </Button>
        </div>
      ) : null}

      {score ? (
        <Button variant="secondary" size="sm" onClick={retry}>
          Try again
        </Button>
      ) : confirmOpen ? (
        <div className="rounded-[var(--radius-md)] border border-[var(--status-warn-border)] bg-[var(--status-warn-soft)] p-3 text-xs">
          <p>{unanswered.length} question{unanswered.length === 1 ? '' : 's'} still unanswered. Submit anyway?</p>
          <div className="mt-2 flex gap-2">
            <Button variant="primary" size="sm" onClick={submit}>
              Submit with unanswered questions
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setConfirmOpen(false)}>
              Keep working
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            if (unanswered.length > 0) setConfirmOpen(true);
            else submit();
          }}
        >
          Check answers
        </Button>
      )}

      {score ? (
        <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-xs">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Results</h3>
          <p className="mt-1 text-[var(--text-secondary)]">
            {score.correctCount} correct, {score.incorrectCount} incorrect, {score.unansweredCount} unanswered.
          </p>
          <p className="mt-1 font-mono-tabular text-[var(--text-primary)]">
            Score: {score.scorePct}%{score.smallSample ? ' (small set: treat the percentage as a rough signal)' : ''}
          </p>
          <p className="mt-1 text-[var(--text-secondary)]">
            Practice threshold: 80%. {score.scorePct >= 80 ? 'This attempt met the practice threshold.' : 'This attempt is below the practice threshold.'}{' '}
            Meeting the threshold is not mastery.
          </p>
          {score.incorrectCount + score.unansweredCount > 0 ? (
            <div className="mt-1 flex flex-col gap-2">
              <p className="text-[var(--text-secondary)]">
                Review the explanations, then retry missed or unanswered questions from the Mistakes tab.
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="self-start"
                onClick={() => {
                  for (const evaluation of score.evaluations) {
                    if (evaluation.correct) continue;
                    const question = questions.find((item) => item.id === evaluation.questionId);
                    if (!question) continue;
                    saveQuestionCard({
                      questionId: question.id,
                      prompt: question.prompt,
                      answer: question.explanation,
                      topic: question.topic,
                    });
                  }
                }}
              >
                Save missed questions as revision cards
              </Button>
            </div>
          ) : (
            <p className="mt-1 text-[var(--text-secondary)]">
              Next: try a related applied question, coding trace, or design lab from Practice.
            </p>
          )}
          {elapsedSeconds !== null ? (
            <p className="mt-1 text-[var(--text-muted)]">Time on this attempt: {elapsedSeconds} seconds.</p>
          ) : null}
          <ul className="mt-2 list-disc pl-4 text-[var(--text-secondary)]">
            {score.byTopic.map((topic) => (
              <li key={topic.topic}>
                {topic.topic}: {topic.correct}/{topic.total}
              </li>
            ))}
            {score.byDifficulty.map((item) => (
              <li key={item.difficulty}>
                {item.difficulty}: {item.correct}/{item.total}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
