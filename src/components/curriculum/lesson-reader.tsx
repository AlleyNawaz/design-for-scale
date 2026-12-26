import clsx from 'clsx';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  List,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Callout } from '@/components/edu/callout';
import { ExerciseCard } from '@/components/edu/exercise-card';
import { TechnicalDiagram } from '@/components/edu/technical-diagram';
import { LessonCollaborationNote } from '@/components/collaboration/lesson-collaboration-note';
import { recordBookmarkSaved, removeBookmarkMeta } from '@/domain/knowledge/store';
import { LessonPracticeNext } from '@/components/practice/lesson-practice-next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CodeBlock } from '@/components/ui/code-block';
import { Textarea } from '@/components/ui/field';
import { ALL_LESSONS, getLessonById } from '@/data/curriculum/lessons';
import type { LabId } from '@/data/curriculum/types';
import { lessonQuizToQuestion, scoreAssessment } from '@/domain/assessment';
import {
  answersFromChoiceIndexes,
  choiceIndexesFromSession,
  lessonCheckAssessmentId,
} from '@/domain/assessment/lesson-bridge';
import { createQuizSession, setSessionAnswer } from '@/domain/assessment/quiz-session';
import { useLearning } from '@/state/learning-store';

export function LessonReader({
  lessonId,
  onSelectLesson,
  onBackToCurriculum,
  backLabel = 'Back to curriculum',
  onOpenLab,
  onOpenAssistant,
  onOpenPractice,
}: {
  lessonId: string;
  onSelectLesson: (id: string) => void;
  onBackToCurriculum: () => void;
  backLabel?: string;
  onOpenLab: (labId: LabId) => void;
  onOpenAssistant: () => void;
  onOpenPractice?: (lessonId: string) => void;
}) {
  const lesson = getLessonById(lessonId) ?? ALL_LESSONS[0];
  const {
    progress,
    bookmarks,
    notes,
    completedExercises,
    visitLesson,
    markLessonCompleted,
    recordQuizAttempt,
    recordAssessmentResult,
    saveQuizSession,
    quizSessions,
    toggleBookmark,
    toggleExerciseCompleted,
    saveNote,
  } = useLearning();

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    visitLesson(lesson.id);
    setSubmitted(false);
    const saved = quizSessions[lessonCheckAssessmentId(lesson.id)];
    if (saved) {
      const questions = lesson.quiz.map((item) =>
        lessonQuizToQuestion({
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          topic: lesson.title,
          difficulty: lesson.difficulty === 'beginner' ? 'beginner' : lesson.difficulty === 'advanced' ? 'advanced' : 'intermediate',
          item,
          source: 'legacy_quiz',
        }),
      );
      setAnswers(choiceIndexesFromSession(questions, saved.answers, lesson.quiz.map((item) => item.id)));
      setSubmitted(Boolean(saved.submittedAt));
    } else {
      setAnswers({});
    }
    // Restore once per lesson. quizSessions is read from the current store snapshot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id, visitLesson]);

  const lessonProg = progress[lesson.id];
  const isBookmarked = bookmarks.includes(lesson.id);
  const noteValue = notes[lesson.id] ?? '';
  const nextLesson = getLessonById(lesson.nextLessonId);

  const persistLessonAnswers = (nextAnswers: Record<string, number>) => {
    const questions = lesson.quiz.map((item) =>
      lessonQuizToQuestion({
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        topic: lesson.title,
        difficulty: lesson.difficulty === 'beginner' ? 'beginner' : lesson.difficulty === 'advanced' ? 'advanced' : 'intermediate',
        item,
        source: 'legacy_quiz',
      }),
    );
    let session = createQuizSession({
      assessmentId: lessonCheckAssessmentId(lesson.id),
      kind: 'lesson_check',
      title: `${lesson.title} knowledge check`,
      questionIds: questions.map((question) => question.id),
      startedAt: quizSessions[lessonCheckAssessmentId(lesson.id)]?.startedAt,
    });
    const mapped = answersFromChoiceIndexes(questions, nextAnswers, lesson.quiz.map((item) => item.id));
    for (const question of questions) {
      session = setSessionAnswer(session, question.id, mapped[question.id] ?? { kind: 'empty' });
    }
    saveQuizSession(session);
  };

  const handleSubmitQuiz = () => {
    if (lesson.quiz.length === 0 || submitted) return;
    const correct = lesson.quiz.reduce(
      (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
      0,
    );
    const pct = (correct / lesson.quiz.length) * 100;
    setSubmitted(true);
    recordQuizAttempt(lesson.id, pct, {
      correctCount: correct,
      totalCount: lesson.quiz.length,
    });
    const questions = lesson.quiz.map((item) =>
      lessonQuizToQuestion({
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        topic: lesson.title,
        difficulty: lesson.difficulty === 'beginner' ? 'beginner' : lesson.difficulty === 'advanced' ? 'advanced' : 'intermediate',
        item,
        source: 'legacy_quiz',
      }),
    );
    const mapped = answersFromChoiceIndexes(questions, answers, lesson.quiz.map((item) => item.id));
    const startedAt = quizSessions[lessonCheckAssessmentId(lesson.id)]?.startedAt ?? new Date().toISOString();
    recordAssessmentResult({
      assessmentId: lessonCheckAssessmentId(lesson.id),
      kind: 'lesson_check',
      title: `${lesson.title} knowledge check`,
      score: scoreAssessment(questions, mapped),
      questions,
      startedAt,
    });
    let session = createQuizSession({
      assessmentId: lessonCheckAssessmentId(lesson.id),
      kind: 'lesson_check',
      title: `${lesson.title} knowledge check`,
      questionIds: questions.map((question) => question.id),
      startedAt,
    });
    for (const question of questions) {
      session = setSessionAnswer(session, question.id, mapped[question.id] ?? { kind: 'empty' });
    }
    saveQuizSession({ ...session, submittedAt: new Date().toISOString() });
  };

  return (
    <div className="relative flex min-h-0 flex-1 overflow-hidden">
      {/* Left sidebar: curriculum list */}
      <aside
        aria-label="Lesson navigation"
        className="hidden lg:flex w-[264px] shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]"
      >
        <div className="border-b border-[var(--border-subtle)] p-3">
          <button
            type="button"
            onClick={onBackToCurriculum}
            className="pressable inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] cursor-pointer hover-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{backLabel}</span>
          </button>
        </div>
        <div className="scroll-pane flex-1 p-2 flex flex-col gap-0.5">
          {ALL_LESSONS.map((item) => {
            const active = item.id === lesson.id;
            const done = progress[item.id]?.completed;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectLesson(item.id)}
                className={clsx(
                  'pressable flex w-full items-start gap-2 rounded-[var(--radius-sm)] px-2.5 py-2 text-left cursor-pointer',
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover-surface hover-text',
                )}
              >
                <CheckCircle2
                  className={clsx(
                    'mt-0.5 h-3.5 w-3.5 shrink-0',
                    done ? 'text-[var(--status-ok)]' : 'opacity-30',
                  )}
                />
                <span className="text-xs font-medium leading-snug">{item.title}</span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main 13-part reading column */}
      <article className="scroll-pane flex-1">
        <div className="mx-auto flex max-w-[740px] flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
          {/* Mobile top controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 lg:hidden">
            <Button variant="secondary" size="sm" onClick={() => setMobileNavOpen((v) => !v)}>
              <List className="h-3.5 w-3.5" />
              <span>Lessons</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={onOpenAssistant}>
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Study tutor</span>
            </Button>
          </div>

          {mobileNavOpen ? (
            <div className="lg:hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 flex flex-col gap-0.5">
              {ALL_LESSONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectLesson(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={clsx(
                    'rounded-[var(--radius-sm)] px-2.5 py-2 text-left text-xs cursor-pointer',
                    item.id === lesson.id
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                      : 'text-[var(--text-secondary)]',
                  )}
                >
                  {item.title}
                </button>
              ))}
            </div>
          ) : null}

          {/* Lesson Header */}
          <header className="border-b border-[var(--border-subtle)] pb-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral" className="capitalize">{lesson.difficulty}</Badge>
              <Badge tone={lesson.status === 'published' || lesson.status === 'verified' ? 'accent' : 'warn'} className="capitalize">
                {(lesson.status ?? 'draft').replace('_', ' ')}
              </Badge>
              <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
                {lesson.estimatedMinutes} min read
              </span>
              {lessonProg?.completed ? <Badge tone="ok">Completed</Badge> : null}
            </div>
            <h1 className="mt-3 text-[26px] md:text-[32px] font-semibold tracking-[-0.025em] leading-[1.18] text-[var(--text-primary)]">
              {lesson.title}
            </h1>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {lesson.summary}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {lesson.labId ? (
                <Button variant="primary" size="sm" onClick={() => onOpenLab(lesson.labId!)}>
                  <FlaskConical className="h-3.5 w-3.5" />
                  <span>Open interactive lab</span>
                </Button>
              ) : null}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  const bookmarked = bookmarks.includes(lesson.id);
                  if (bookmarked) {
                    toggleBookmark(lesson.id);
                    removeBookmarkMeta(lesson.id);
                    return;
                  }
                  toggleBookmark(lesson.id);
                  recordBookmarkSaved(lesson.id);
                }}
              >
                <Bookmark className={clsx('h-3.5 w-3.5', isBookmarked && 'fill-current text-[var(--accent)]')} />
                <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => markLessonCompleted(lesson.id, lesson.estimatedMinutes)}
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-ok)]" />
                <span>{lessonProg?.completed ? 'Completed' : 'Mark complete'}</span>
              </Button>
            </div>
          </header>

          {/* Learning objectives */}
          <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-xs font-semibold text-[var(--text-primary)]">Learning objectives</h2>
            <ul className="mt-2 flex flex-col gap-1.5 text-[13px] leading-relaxed text-[var(--text-secondary)] list-disc pl-5">
              {lesson.learningObjectives.map((obj, i) => (
                <li key={i}>{obj}</li>
              ))}
            </ul>
          </section>

          {/* 1. Introduction */}
          <section id="sec-intro" className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">1. Introduction</h2>
            <p className="text-[14.5px] leading-[1.7] text-[var(--text-secondary)]">{lesson.introduction}</p>
          </section>

          {/* 2. Why it matters */}
          <section id="sec-why" className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">2. Why it matters</h2>
            <p className="text-[14.5px] leading-[1.7] text-[var(--text-secondary)]">{lesson.whyItMatters}</p>
          </section>

          {/* 3. Real-world analogy */}
          <section id="sec-analogy" className="border-l-2 border-[var(--accent-secondary)] pl-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">3. Mental model & analogy</h2>
            <p className="mt-1 text-[14px] leading-[1.68] text-[var(--text-secondary)]">{lesson.analogy}</p>
          </section>

          {/* 4. Technical explanation */}
          <section id="sec-tech" className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">4. Technical explanation</h2>
            {lesson.technicalExplanation.map((para, i) => (
              <p key={i} className="text-[14.5px] leading-[1.7] text-[var(--text-secondary)]">{para}</p>
            ))}
          </section>

          {/* 5. Internal working */}
          <section id="sec-internal" className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">5. How it works internally</h2>
            <ol className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-[13.5px] leading-relaxed text-[var(--text-secondary)] list-decimal pl-9">
              {lesson.internalWorking.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </section>

          {/* 6. Visual walkthrough */}
          <section id="sec-visual" className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">6. Visual walkthrough</h2>
            {lesson.diagramId ? (
              <TechnicalDiagram id={lesson.diagramId} caption={lesson.visualHint.caption} />
            ) : null}
            <div className="canvas-grid rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
              {!lesson.diagramId ? (
                <div className="text-xs font-medium text-[var(--text-primary)] mb-3">
                  {lesson.visualHint.caption}
                </div>
              ) : (
                <div className="text-xs font-medium text-[var(--text-secondary)] mb-2.5">
                  Step-by-step trace
                </div>
              )}
              <div className="flex flex-col gap-2">
                {lesson.visualHint.steps.map((s, i) => (
                  <div
                    key={i}
                    className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-xs text-[var(--text-primary)]"
                  >
                    {s}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 7. Practical example & worked walkthrough */}
          <section id="sec-example" className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">7. Practical example</h2>
            {lesson.workedExample ? (
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-2.5">
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  Worked example: {lesson.workedExample.title}
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {lesson.workedExample.scenario}
                </p>
                <ol className="list-decimal pl-5 flex flex-col gap-1 font-mono-tabular text-xs leading-relaxed text-[var(--text-primary)]">
                  {lesson.workedExample.steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
                <p className="border-t border-[var(--border-subtle)] pt-2 text-xs text-[var(--status-ok)] font-medium">
                  Takeaway: {lesson.workedExample.conclusion}
                </p>
              </div>
            ) : null}
            <p className="text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              {lesson.practicalExample.description}
            </p>
            <CodeBlock
              title={lesson.practicalExample.title}
              language={lesson.practicalExample.language}
              code={lesson.practicalExample.code}
              expectedOutput={lesson.practicalExample.expectedOutput}
            />
            {lesson.exercises && lesson.exercises.length > 0 ? (
              <div className="flex flex-col gap-3 pt-1">
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  Hands-on exercise{lesson.exercises.length > 1 ? 's' : ''}
                </div>
                {lesson.exercises.map((ex) => (
                  <ExerciseCard
                    key={ex.id}
                    exercise={ex}
                    completed={completedExercises.includes(ex.id)}
                    onToggleComplete={toggleExerciseCompleted}
                  />
                ))}
              </div>
            ) : null}
          </section>

          {/* 8. Failure scenarios, misconceptions & common mistakes */}
          <section id="sec-failures" className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">8. Failure scenarios &amp; misconceptions</h2>
            <div className="flex flex-col gap-2.5">
              {lesson.failureScenarios.map((f, i) => (
                <div
                  key={i}
                  className="rounded-[var(--radius-md)] border border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] p-3.5"
                >
                  <div className="text-[13px] font-semibold text-[var(--text-primary)]">{f.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    <strong>Cause:</strong> {f.cause}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-primary)]">
                    <strong>Mitigation:</strong> {f.mitigation}
                  </p>
                </div>
              ))}
            </div>
            {lesson.misconceptions && lesson.misconceptions.length > 0 ? (
              <div className="flex flex-col gap-2 pt-1">
                {lesson.misconceptions.map((m, i) => (
                  <Callout key={i} tone="misconception" title={`Myth: ${m.myth}`}>
                    <p className="text-xs leading-relaxed"><strong>Reality:</strong> {m.reality}</p>
                  </Callout>
                ))}
              </div>
            ) : null}
            {lesson.commonMistakes && lesson.commonMistakes.length > 0 ? (
              <Callout tone="warning" title="Common engineering mistakes">
                <ul className="list-disc pl-4 flex flex-col gap-1 text-xs leading-relaxed">
                  {lesson.commonMistakes.map((mistake, i) => (
                    <li key={i}>{mistake}</li>
                  ))}
                </ul>
              </Callout>
            ) : null}
          </section>

          {/* 9. Alternatives & trade-offs */}
          <section id="sec-tradeoffs" className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">9. Alternatives & trade-offs</h2>
            <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                    <th className="py-2.5 px-3 font-medium">Approach</th>
                    <th className="py-2.5 px-3 font-medium">Strengths</th>
                    <th className="py-2.5 px-3 font-medium">Trade-offs</th>
                    <th className="py-2.5 px-3 font-medium">Best for</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {lesson.alternatives.map((alt) => (
                    <tr key={alt.option}>
                      <td className="py-2.5 px-3 font-medium text-[var(--text-primary)]">{alt.option}</td>
                      <td className="py-2.5 px-3 text-[var(--text-secondary)]">{alt.strengths}</td>
                      <td className="py-2.5 px-3 text-[var(--text-secondary)]">{alt.weaknesses}</td>
                      <td className="py-2.5 px-3 text-[var(--text-muted)]">{alt.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 10. Interview questions */}
          <section id="sec-interviews" className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">10. Interview questions</h2>
            <div className="flex flex-col gap-2.5">
              {lesson.interviewQuestions.map((iq, i) => (
                <details
                  key={i}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
                >
                  <summary className="cursor-pointer text-[13px] font-medium text-[var(--text-primary)]">
                    <span className="capitalize text-[11px] font-mono-tabular text-[var(--accent)] mr-2">
                      [{iq.level}]
                    </span>
                    {iq.question}
                  </summary>
                  <p className="mt-2 pt-2 border-t border-[var(--border-subtle)] text-xs leading-relaxed text-[var(--text-secondary)]">
                    {iq.guidance}
                  </p>
                </details>
              ))}
            </div>
          </section>

          {/* 11. Interactive knowledge check */}
          <section id="sec-quiz" className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">11. Knowledge check</h2>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-4">
              {lesson.quiz.map((q, qi) => {
                const picked = answers[q.id];
                const isRight = picked === q.correctIndex;
                return (
                  <div key={q.id} className="flex flex-col gap-2">
                    <div className="text-[13.5px] font-medium text-[var(--text-primary)]">
                      {qi + 1}. {q.question}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {q.options.map((opt, oi) => (
                        <label
                          key={opt}
                          className={clsx(
                            'flex items-center gap-2.5 rounded-[var(--radius-sm)] border px-3 py-2 text-xs cursor-pointer',
                            submitted && oi === q.correctIndex
                              ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] text-[var(--text-primary)]'
                              : submitted && picked === oi && !isRight
                                ? 'border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] text-[var(--text-primary)]'
                                : picked === oi
                                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover-border',
                          )}
                        >
                          <input
                            type="radio"
                            name={`${lesson.id}-${q.id}`}
                            checked={picked === oi}
                            onChange={() => {
                              const next = { ...answers, [q.id]: oi };
                              setAnswers(next);
                              persistLessonAnswers(next);
                              if (submitted) setSubmitted(false);
                            }}
                            className="accent-[var(--accent)]"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                    {submitted ? (
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        <strong className={isRight ? 'text-[var(--status-ok)]' : 'text-[var(--status-danger)]'}>
                          {isRight ? 'Correct.' : 'Review:'}
                        </strong>{' '}
                        {q.explanation}
                      </p>
                    ) : null}
                  </div>
                );
              })}

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSubmitQuiz}
                  disabled={submitted || Object.keys(answers).length < lesson.quiz.length}
                >
                  {submitted ? 'Answers checked' : 'Check answers'}
                </Button>
                {lessonProg?.bestQuizPct !== null && lessonProg?.bestQuizPct !== undefined ? (
                  <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
                    Best score: {Math.round(lessonProg.bestQuizPct)}%
                  </span>
                ) : null}
              </div>
            </div>
          </section>

          <LessonPracticeNext
            lessonId={lesson.id}
            labId={lesson.labId}
            onOpenPractice={onOpenPractice}
            onOpenLab={onOpenLab}
          />

          <LessonCollaborationNote lessonId={lesson.id} />

          {/* 12. Summary */}
          <section id="sec-summary" className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">12. Summary</h2>
            <ul className="flex flex-col gap-1.5 text-[14px] leading-relaxed text-[var(--text-secondary)] list-disc pl-5">
              {lesson.summaryPoints.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </section>

          {/* 13. References & Next lesson */}
          <section id="sec-refs" className="flex flex-col gap-4 border-t border-[var(--border-subtle)] pt-6">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Verified references (external)
              </h2>
              <div className="mt-2 flex flex-col gap-1.5">
                {lesson.references.map((ref) => (
                  <a
                    key={ref.url}
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex items-start justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs hover-border"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[var(--accent)] truncate">{ref.title}</div>
                      <div className="text-[var(--text-muted)] mt-0.5">{ref.note}</div>
                    </div>
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                  </a>
                ))}
              </div>
            </div>

            {nextLesson ? (
              <div className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4">
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-[var(--accent)]">13. Next lesson</div>
                  <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {nextLesson.title}
                  </div>
                </div>
                <Button variant="primary" size="sm" onClick={() => onSelectLesson(nextLesson.id)}>
                  <span>Continue</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : null}
          </section>
        </div>
      </article>

      {/* Right rail: ToC, personal notes & Study Tutor */}
      <aside className="hidden xl:flex w-[276px] shrink-0 flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="scroll-pane flex-1 p-4 flex flex-col gap-5">
          <div>
            <div className="text-xs font-semibold text-[var(--text-primary)] mb-2">On this page</div>
            <nav className="flex flex-col gap-1 text-xs text-[var(--text-muted)]">
              {[
                ['#sec-intro', '1. Introduction'],
                ['#sec-why', '2. Why it matters'],
                ['#sec-analogy', '3. Analogy'],
                ['#sec-tech', '4. Technical explanation'],
                ['#sec-internal', '5. Internal working'],
                ['#sec-visual', '6. Visual walkthrough'],
                ['#sec-example', '7. Practical example'],
                ['#sec-failures', '8. Failure scenarios'],
                ['#sec-tradeoffs', '9. Alternatives & trade-offs'],
                ['#sec-interviews', '10. Interview questions'],
                ['#sec-quiz', '11. Knowledge check'],
                ['#sec-summary', '12. Summary'],
                ['#sec-refs', '13. References & next'],
              ].map(([href, label]) => (
                <a key={href} href={href} className="py-0.5 hover-text truncate">
                  {label}
                </a>
              ))}
            </nav>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="lesson-notes" className="text-xs font-semibold text-[var(--text-primary)]">
              Personal notes
            </label>
            <Textarea
              id="lesson-notes"
              rows={5}
              value={noteValue}
              placeholder="Write your own summary, questions, or mental models (saved locally)…"
              onChange={(e) => saveNote(lesson.id, e.target.value)}
              className="text-xs"
            />
          </div>

          <Button variant="secondary" size="sm" onClick={onOpenAssistant} className="w-full">
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Ask study tutor</span>
          </Button>
        </div>
      </aside>
    </div>
  );
}
