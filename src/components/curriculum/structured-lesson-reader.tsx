import clsx from 'clsx';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FlaskConical,
  Lightbulb,
  List,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { StructuredDiagram } from '@/components/curriculum/structured-diagram';
import { LessonCollaborationNote } from '@/components/collaboration/lesson-collaboration-note';
import { saveCodeExample } from '@/domain/knowledge/actions';
import { recordBookmarkSaved, removeBookmarkMeta } from '@/domain/knowledge/store';
import { LessonPracticeNext } from '@/components/practice/lesson-practice-next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CodeBlock } from '@/components/ui/code-block';
import { Textarea } from '@/components/ui/field';
import type { LabId } from '@/data/curriculum/types';
import {
  isPublishedStructuredLessonId,
  loadAllStructuredMeta,
  loadStructuredLessonById,
} from '@/data/lessons-v2';
import type { LessonV2, LessonV2Meta } from '@/domain/lesson-v2-schema';
import {
  answersFromChoiceIndexes,
  choiceIndexesFromSession,
  lessonCheckAssessmentId,
  structuredQuizQuestions,
} from '@/domain/assessment/lesson-bridge';
import { createQuizSession, setSessionAnswer } from '@/domain/assessment/quiz-session';
import { scoreAssessment } from '@/domain/assessment/evaluation';
import { useLearning } from '@/state/learning-store';

export function StructuredLessonReader({
  lessonId,
  onSelectLesson,
  onBackToCurriculum,
  backLabel = 'Back to curriculum',
  onOpenLab,
  onOpenPractice,
}: {
  lessonId: string;
  onSelectLesson: (id: string) => void;
  onBackToCurriculum: () => void;
  backLabel?: string;
  onOpenLab: (labId: LabId) => void;
  onOpenPractice?: (lessonId: string) => void;
}) {
  const {
    progress,
    bookmarks,
    notes,
    completedExercises,
    quizSessions,
    visitLesson,
    markLessonCompleted,
    recordQuizAttempt,
    recordAssessmentResult,
    saveQuizSession,
    toggleBookmark,
    toggleExerciseCompleted,
    saveNote,
  } = useLearning();

  const [lesson, setLesson] = useState<LessonV2 | null>(null);
  const [metas, setMetas] = useState<LessonV2Meta[]>([]);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    setAnswers({});
    setSubmitted(false);
    setRevealedHints({});
    setRevealedSolutions({});
    Promise.all([loadStructuredLessonById(lessonId), loadAllStructuredMeta()]).then(
      ([found, allMeta]) => {
        if (!active) return;
        const published = found && found.status === 'published' ? found : null;
        setLesson(published);
        setMetas(allMeta.filter((meta) => meta.status === 'published'));
        setLoading(false);
        if (published) {
          visitLesson(published.id);
          const saved = quizSessions[lessonCheckAssessmentId(published.id)];
          if (saved) {
            const questions = structuredQuizQuestions({
              lessonId: published.id,
              lessonTitle: published.title,
              difficulty: published.difficulty === 'Beginner' ? 'beginner' : published.difficulty === 'Intermediate' ? 'intermediate' : published.difficulty === 'Advanced' ? 'advanced' : 'expert',
              quiz: published.quiz,
            });
            setAnswers(choiceIndexesFromSession(questions, saved.answers, published.quiz.map((item) => item.id)));
            setSubmitted(Boolean(saved.submittedAt));
          }
        }
      },
    );
    return () => {
      active = false;
    };
    // Restore once per lesson from the current store snapshot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId, visitLesson]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center p-8 text-sm text-[var(--text-muted)]">
        Loading lesson content…
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
        <p className="text-sm text-[var(--text-secondary)]">
          Lesson <span className="font-mono-tabular">{lessonId}</span> is not part of the published curriculum.
        </p>
        <Button variant="secondary" size="sm" onClick={onBackToCurriculum}>
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </Button>
      </div>
    );
  }

  const prog = progress[lesson.id];
  const isBookmarked = bookmarks.includes(lesson.id);
  const noteValue = notes[lesson.id] ?? '';
  const prevMeta = lesson.prevLessonId ? metas.find((m) => m.id === lesson.prevLessonId) : undefined;
  const nextMeta = lesson.nextLessonId ? metas.find((m) => m.id === lesson.nextLessonId) : undefined;
  const relatedMetas = lesson.relatedLessonIds
    .filter((id) => isPublishedStructuredLessonId(id))
    .map((id) => metas.find((meta) => meta.id === id))
    .filter((meta): meta is LessonV2Meta => Boolean(meta));

  const persistLessonAnswers = (nextAnswers: Record<string, number>) => {
    if (!lesson) return;
    const questions = structuredQuizQuestions({
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      difficulty: lesson.difficulty === 'Beginner' ? 'beginner' : lesson.difficulty === 'Intermediate' ? 'intermediate' : lesson.difficulty === 'Advanced' ? 'advanced' : 'expert',
      quiz: lesson.quiz,
    });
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
    if (!lesson.quiz.length || submitted) return;
    const correct = lesson.quiz.reduce(
      (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
      0,
    );
    setSubmitted(true);
    recordQuizAttempt(lesson.id, (correct / lesson.quiz.length) * 100, {
      correctCount: correct,
      totalCount: lesson.quiz.length,
    });
    const questions = structuredQuizQuestions({
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      difficulty: lesson.difficulty === 'Beginner' ? 'beginner' : lesson.difficulty === 'Intermediate' ? 'intermediate' : lesson.difficulty === 'Advanced' ? 'advanced' : 'expert',
      quiz: lesson.quiz,
    });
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
      {/* Desktop lesson sidebar */}
      <aside
        aria-label="Published structured lessons"
        className="hidden lg:flex w-[272px] shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]"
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
          {metas.map((item) => {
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
                  className={clsx('mt-0.5 h-3.5 w-3.5 shrink-0', done ? 'text-[var(--status-ok)]' : 'opacity-30')}
                />
                <span className="text-xs leading-snug">
                  <span className="font-mono-tabular opacity-70 mr-1">{item.id}</span>
                  <span className="font-medium">{item.title}</span>
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main 16-section reading area */}
      <article className="scroll-pane flex-1 min-w-0">
        <div className="mx-auto flex max-w-[760px] flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
          {/* Mobile top controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 lg:hidden">
            <Button variant="secondary" size="sm" onClick={onBackToCurriculum}>
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{backLabel === 'Back to case study' ? 'Case study' : 'Curriculum'}</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setMobileMenuOpen((v) => !v)}>
              <List className="h-3.5 w-3.5" />
              <span>Lessons ({metas.length})</span>
            </Button>
          </div>

          {mobileMenuOpen ? (
            <div className="lg:hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 flex flex-col gap-0.5 max-h-[280px] overflow-y-auto">
              {metas.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectLesson(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={clsx(
                    'rounded-[var(--radius-sm)] px-2.5 py-2 text-left text-xs cursor-pointer',
                    item.id === lesson.id
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                      : 'text-[var(--text-secondary)]',
                  )}
                >
                  <span className="font-mono-tabular mr-1.5">{item.id}</span>
                  {item.title}
                </button>
              ))}
            </div>
          ) : null}

          {/* 1. Header / Introduction */}
          <header className="border-b border-[var(--border-subtle)] pb-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent" className="font-mono-tabular">{lesson.id}</Badge>
              <Badge tone="neutral" className="font-mono-tabular">{lesson.courseId}</Badge>
              <Badge tone="neutral">{lesson.difficulty}</Badge>
              <Badge tone="neutral" className="capitalize">{lesson.lessonType}</Badge>
              <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
                {lesson.estimatedMinutes} min · v{lesson.contentVersion}
              </span>
              {prog?.completed ? <Badge tone="ok">Completed</Badge> : null}
            </div>
            <h1 className="mt-3 text-[24px] md:text-[30px] font-semibold tracking-[-0.025em] leading-[1.2] text-[var(--text-primary)]">
              {lesson.title}
            </h1>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {lesson.summary}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
              {lesson.outcomePreview}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {lesson.labId ? (
                <Button variant="primary" size="sm" onClick={() => onOpenLab(lesson.labId as LabId)}>
                  <FlaskConical className="h-3.5 w-3.5" />
                  <span>Open lab</span>
                </Button>
              ) : null}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  if (isBookmarked) {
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
              <Button variant="secondary" size="sm" onClick={() => markLessonCompleted(lesson.id, lesson.estimatedMinutes)}>
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-ok)]" />
                <span>{prog?.completed ? 'Completed' : 'Mark complete'}</span>
              </Button>
            </div>
          </header>

          {/* 2. Why it matters */}
          <section id="v2-why" className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">Why this concept matters</h2>
            <p className="text-[14.5px] leading-[1.7] text-[var(--text-secondary)]">{lesson.whyItMatters}</p>
          </section>

          {/* 3. Learning objectives */}
          <section id="v2-obj" className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-xs font-semibold text-[var(--text-primary)]">Learning objectives</h2>
            <ul className="mt-2 flex flex-col gap-1.5 list-disc pl-5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              {lesson.learningObjectives.map((o, i) => <li key={i}>{o}</li>)}
            </ul>
          </section>

          {/* 4. Prerequisite review */}
          {lesson.prerequisiteReview.length > 0 ? (
            <section id="v2-prereq" className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Prerequisite review</h2>
              <div className="flex flex-col gap-2">
                {lesson.prerequisiteReview.map((p, i) => (
                  <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
                    <span className="text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">{p.concept}:</strong> {p.recap}
                    </span>
                    {p.lessonId && isPublishedStructuredLessonId(p.lessonId) ? (
                      <button
                        type="button"
                        onClick={() => onSelectLesson(p.lessonId!)}
                        className="font-mono-tabular text-[var(--accent)] hover:underline cursor-pointer shrink-0"
                      >
                        Review {p.lessonId}
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* 5. Core explanation */}
          <section id="v2-core" className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">Core explanation</h2>
            <div className="border-l-2 border-[var(--accent-secondary)] pl-4">
              <div className="text-xs font-semibold text-[var(--text-primary)]">Intuition first</div>
              <p className="mt-1 text-[14px] leading-[1.68] text-[var(--text-secondary)]">{lesson.coreExplanation.intuition}</p>
            </div>
            <p className="text-[14.5px] leading-[1.7] text-[var(--text-primary)] font-medium">{lesson.coreExplanation.definition}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {lesson.coreExplanation.keyTerms.map((kt) => (
                <div key={kt.term} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <div className="text-xs font-semibold text-[var(--accent)]">{kt.term}</div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{kt.meaning}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-2.5">
              {lesson.coreExplanation.mechanics.map((para, i) => (
                <p key={i} className="text-[14.5px] leading-[1.7] text-[var(--text-secondary)]">{para}</p>
              ))}
            </div>
            <ol className="flex flex-col gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 list-decimal pl-8 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              {lesson.coreExplanation.internalSteps.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
            {lesson.coreExplanation.formulasOrRules?.length ? (
              <div className="rounded-[var(--radius-sm)] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3 flex flex-col gap-1 font-mono-tabular text-xs text-[var(--text-primary)]">
                {lesson.coreExplanation.formulasOrRules.map((f, i) => <div key={i}>{f}</div>)}
              </div>
            ) : null}
          </section>

          {/* 6. Visual explanations */}
          <section id="v2-diagrams" className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">Visual explanation</h2>
            {lesson.diagrams.map((d) => <StructuredDiagram key={d.id} diagram={d} />)}
          </section>

          {/* 7. Worked examples */}
          <section id="v2-worked" className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">Worked example</h2>
            {lesson.workedExamples.map((we, idx) => (
              <div key={idx} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-2.5">
                <div className="text-sm font-semibold text-[var(--text-primary)]">{we.title}</div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{we.scenario}</p>
                <ol className="list-decimal pl-5 flex flex-col gap-1.5 text-xs leading-relaxed text-[var(--text-primary)]">
                  {we.steps.map((st, si) => <li key={si}>{st}</li>)}
                </ol>
                <p className="border-t border-[var(--border-subtle)] pt-2 text-xs font-medium text-[var(--status-ok)]">
                  Takeaway: {we.conclusion}
                </p>
              </div>
            ))}
          </section>

          {/* 8. Code examples */}
          {lesson.codeExamples.length > 0 ? (
            <section id="v2-code" className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">Code demonstration</h2>
              {lesson.codeExamples.map((ce, idx) => (
                <div key={idx} className="flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                    <Badge tone="neutral">{ce.runtimeVersion}</Badge>
                    <span>Deps: {ce.dependencies}</span>
                    {ce.complexity ? <span className="font-mono-tabular">Time: {ce.complexity.time} · Space: {ce.complexity.space}</span> : null}
                    {ce.executionVerified ? <Badge tone="ok">Output verified</Badge> : <Badge tone="warn">Illustrative</Badge>}
                  </div>
                  <CodeBlock title={ce.title} language={ce.language} code={ce.code} expectedOutput={ce.expectedOutput} />
                  <Button
                    variant="secondary"
                    size="sm"
                    className="self-start"
                    onClick={() =>
                      saveCodeExample({
                        title: ce.title,
                        language: ce.language,
                        code: ce.code,
                        explanation: ce.explanation.join(' '),
                        topic: lesson.title,
                        sourceKind: 'lesson',
                        sourceId: lesson.id,
                      })
                    }
                  >
                    Save code example
                  </Button>
                  <ul className="list-disc pl-5 flex flex-col gap-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {ce.explanation.map((line, li) => <li key={li}>{line}</li>)}
                  </ul>
                  {ce.commonWrongCode ? (
                    <div className="rounded-[var(--radius-sm)] border border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] p-3 flex flex-col gap-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--status-danger)]">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>Common broken pattern</span>
                      </div>
                      <pre className="overflow-x-auto font-mono-tabular text-[11.5px] text-[var(--text-primary)]"><code>{ce.commonWrongCode.code}</code></pre>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{ce.commonWrongCode.whyItFails}</p>
                    </div>
                  ) : null}
                </div>
              ))}
            </section>
          ) : null}

          {/* 9. Practical application */}
          <section id="v2-app" className="flex flex-col gap-2.5">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">Practical application</h2>
            <p className="text-[14px] leading-relaxed text-[var(--text-secondary)]">{lesson.practicalApplication.summary}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {lesson.practicalApplication.realSystems.map((rs) => (
                <div key={rs.system} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <div className="text-xs font-semibold text-[var(--text-primary)]">{rs.system}</div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{rs.howUsed}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 10. Trade-offs */}
          <section id="v2-tradeoffs" className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">Trade-offs and limitations</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-[var(--radius-sm)] border border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] p-3">
                <div className="font-semibold text-[var(--text-primary)] mb-1">When to use</div>
                <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)]">{lesson.tradeoffs.whenToUse.map((x, i) => <li key={i}>{x}</li>)}</ul>
              </div>
              <div className="rounded-[var(--radius-sm)] border border-[var(--status-warn-border)] bg-[var(--status-warn-soft)] p-3">
                <div className="font-semibold text-[var(--text-primary)] mb-1">When not to use</div>
                <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)]">{lesson.tradeoffs.whenNotToUse.map((x, i) => <li key={i}>{x}</li>)}</ul>
              </div>
            </div>
            <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <table className="w-full min-w-[460px] text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                    <th className="px-3 py-2 font-medium">Option</th>
                    <th className="px-3 py-2 font-medium">Strengths</th>
                    <th className="px-3 py-2 font-medium">Weaknesses</th>
                    <th className="px-3 py-2 font-medium">Best for</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {lesson.tradeoffs.alternatives.map((alt) => (
                    <tr key={alt.option}>
                      <td className="px-3 py-2 font-medium text-[var(--text-primary)] whitespace-nowrap">{alt.option}</td>
                      <td className="px-3 py-2 text-[var(--text-secondary)]">{alt.strengths}</td>
                      <td className="px-3 py-2 text-[var(--text-secondary)]">{alt.weaknesses}</td>
                      <td className="px-3 py-2 text-[var(--text-muted)]">{alt.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 11. Common mistakes */}
          <section id="v2-mistakes" className="flex flex-col gap-2.5">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">Common mistakes</h2>
            {lesson.commonMistakes.map((cm, i) => (
              <div key={i} className="rounded-[var(--radius-md)] border border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] p-3.5 text-xs leading-relaxed">
                <div className="font-semibold text-[var(--text-primary)]">{cm.mistake}</div>
                <p className="mt-1 text-[var(--text-secondary)]"><strong>Why it happens:</strong> {cm.whyItHappens}</p>
                <p className="mt-1 text-[var(--text-primary)]"><strong>How to avoid:</strong> {cm.howToAvoid}</p>
              </div>
            ))}
          </section>

          {/* 12. Knowledge check */}
          <section id="v2-quiz" className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">Knowledge check</h2>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-4">
              {lesson.quiz.map((q, qi) => {
                const picked = answers[q.id];
                const correct = picked === q.correctIndex;
                return (
                  <div key={q.id} className="flex flex-col gap-2">
                    <div className="text-[13.5px] font-medium text-[var(--text-primary)]">{qi + 1}. {q.question}</div>
                    <div className="flex flex-col gap-1.5">
                      {q.options.map((opt, oi) => (
                        <label
                          key={opt}
                          className={clsx(
                            'flex items-start gap-2.5 rounded-[var(--radius-sm)] border px-3 py-2 text-xs cursor-pointer',
                            submitted && oi === q.correctIndex
                              ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] text-[var(--text-primary)]'
                              : submitted && picked === oi && !correct
                                ? 'border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] text-[var(--text-primary)]'
                                : picked === oi
                                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]',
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
                            className="mt-0.5 accent-[var(--accent)]"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                    {submitted ? (
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        <strong className={correct ? 'text-[var(--status-ok)]' : 'text-[var(--status-danger)]'}>
                          {correct ? 'Correct.' : 'Review:'}
                        </strong>{' '}
                        {q.explanation}
                      </p>
                    ) : null}
                  </div>
                );
              })}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSubmitQuiz}
                  disabled={submitted || Object.keys(answers).length < lesson.quiz.length}
                >
                  {submitted ? 'Answers checked' : 'Check answers'}
                </Button>
                {prog?.bestQuizPct != null ? (
                  <span className="font-mono-tabular text-xs text-[var(--text-muted)]">Best score: {Math.round(prog.bestQuizPct)}%</span>
                ) : null}
              </div>
            </div>
          </section>

          {/* 13. Practical exercises */}
          <section id="v2-ex" className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">Practical exercise</h2>
            {lesson.exercises.map((ex) => {
              const done = completedExercises.includes(ex.id);
              const hintCount = revealedHints[ex.id] ?? 0;
              const showHint = hintCount > 0;
              const showSol = Boolean(revealedSolutions[ex.id]);
              return (
                <div key={ex.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-semibold text-[var(--text-primary)]">{ex.title}</div>
                    <Button variant={done ? 'primary' : 'secondary'} size="sm" onClick={() => toggleExerciseCompleted(ex.id)}>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{done ? 'Done' : 'Mark done'}</span>
                    </Button>
                  </div>
                  <p className="leading-relaxed text-[var(--text-secondary)]">{ex.prompt}</p>
                  <ul className="list-disc pl-5 space-y-1 text-[var(--text-muted)]">
                    {ex.requirements.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={hintCount >= ex.hints.length}
                      onClick={() => setRevealedHints((p) => ({ ...p, [ex.id]: Math.min(ex.hints.length, (p[ex.id] ?? 0) + 1) }))}
                    >
                      <Lightbulb className="h-3.5 w-3.5 text-[var(--status-warn)]" />
                      <span>{hintCount === 0 ? 'Show hint' : hintCount >= ex.hints.length ? 'All hints shown' : 'Next hint'}</span>
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => setRevealedSolutions((p) => ({ ...p, [ex.id]: !p[ex.id] }))}>
                      {showSol ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      <span>{showSol ? 'Hide solution' : 'Worked solution'}</span>
                    </Button>
                  </div>
                  {showHint ? (
                    <ol className="list-decimal rounded-[var(--radius-sm)] border border-[var(--status-warn-border)] bg-[var(--status-warn-soft)] p-3 pl-7 text-[var(--text-secondary)]">
                      {ex.hints.slice(0, hintCount).map((hint) => (
                        <li key={hint}>{hint}</li>
                      ))}
                    </ol>
                  ) : null}
                  {showSol ? (
                    <div className="rounded-[var(--radius-sm)] border border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] p-3 flex flex-col gap-2">
                      <pre className="whitespace-pre-wrap font-mono-tabular text-[11.5px] leading-relaxed text-[var(--text-primary)]">{ex.solution}</pre>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        <strong>Check against:</strong> {ex.evaluationCriteria.join(' · ')}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </section>

          <LessonPracticeNext
            lessonId={lesson.id}
            labId={lesson.labId}
            onOpenPractice={onOpenPractice}
            onOpenLab={onOpenLab}
          />

          <LessonCollaborationNote lessonId={lesson.id} />

          {/* 14. Interview connection */}
          <section id="v2-interview" className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-2 text-xs">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Interview connection</h2>
            <p className="leading-relaxed text-[var(--text-secondary)]">{lesson.interviewConnection.summary}</p>
            <ul className="list-disc pl-5 space-y-1 text-[var(--text-primary)]">
              {lesson.interviewConnection.commonPrompts.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
            <p className="text-[var(--text-muted)]">Follow-ups: {lesson.interviewConnection.followUps.join(' · ')}</p>
          </section>

          {/* 15. Related lessons, further learning & 16. References */}
          <section id="v2-refs" className="flex flex-col gap-4 border-t border-[var(--border-subtle)] pt-6">
            {relatedMetas.length > 0 ? (
              <div id="v2-related">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Related lessons</h2>
                <div className="mt-2 flex flex-col gap-1.5">
                  {relatedMetas.map((related) => (
                    <button
                      key={related.id}
                      type="button"
                      onClick={() => onSelectLesson(related.id)}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-left text-xs cursor-pointer hover-border"
                    >
                      <span className="text-[var(--text-secondary)]">
                        <strong className="font-mono-tabular text-[var(--text-primary)]">{related.id}</strong>
                        {' · '}
                        {related.title}
                      </span>
                      <span className="font-mono-tabular text-[var(--accent)]">Open {related.id}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Further learning</h2>
              <div className="mt-2 flex flex-col gap-1.5">
                {lesson.furtherLearning.map((fl, i) => (
                  <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
                    <span className="text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">{fl.title}:</strong> {fl.reason}
                    </span>
                    {fl.lessonId && metas.some((m) => m.id === fl.lessonId) ? (
                      <button
                        type="button"
                        onClick={() => onSelectLesson(fl.lessonId!)}
                        className="font-mono-tabular text-[var(--accent)] hover:underline cursor-pointer shrink-0"
                      >
                        Open {fl.lessonId}
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Supplementary references</h2>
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

            {/* Prev / Next lesson bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {prevMeta ? (
                <button
                  type="button"
                  onClick={() => onSelectLesson(prevMeta.id)}
                  className="pressable flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-left cursor-pointer hover-border"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                  <div className="min-w-0">
                    <div className="text-[10.5px] text-[var(--text-muted)]">Previous · {prevMeta.id}</div>
                    <div className="truncate text-xs font-semibold text-[var(--text-primary)]">{prevMeta.title}</div>
                  </div>
                </button>
              ) : <div />}
              {nextMeta ? (
                <button
                  type="button"
                  onClick={() => onSelectLesson(nextMeta.id)}
                  className="pressable flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-[10.5px] text-[var(--accent)]">Next · {nextMeta.id}</div>
                    <div className="truncate text-xs font-semibold text-[var(--text-primary)]">{nextMeta.title}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                </button>
              ) : null}
            </div>
          </section>
        </div>
      </article>

      {/* Right rail on wide desktop: ToC + personal notes */}
      <aside className="hidden xl:flex w-[264px] shrink-0 flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="scroll-pane flex-1 p-4 flex flex-col gap-5">
          <div>
            <div className="text-xs font-semibold text-[var(--text-primary)] mb-2">On this page</div>
            <nav className="flex flex-col gap-1 text-xs text-[var(--text-muted)]">
              {[
                ['#v2-why', 'Why it matters'],
                ['#v2-obj', 'Learning objectives'],
                ['#v2-core', 'Core explanation'],
                ['#v2-diagrams', 'Visual explanation'],
                ['#v2-worked', 'Worked example'],
                ['#v2-code', 'Code demo'],
                ['#v2-tradeoffs', 'Trade-offs'],
                ['#v2-mistakes', 'Common mistakes'],
                ['#v2-quiz', 'Knowledge check'],
                ['#v2-ex', 'Practical exercise'],
                ['#practice-next', 'Practice next'],
                ['#v2-related', 'Related lessons'],
                ['#v2-refs', 'References & next'],
              ].map(([href, label]) => (
                <a key={href} href={href} className="py-0.5 hover-text truncate">{label}</a>
              ))}
            </nav>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="v2-lesson-notes" className="text-xs font-semibold text-[var(--text-primary)]">Personal notes</label>
            <Textarea
              id="v2-lesson-notes"
              rows={5}
              value={noteValue}
              placeholder="Write your summary or questions (saved locally)…"
              onChange={(e) => saveNote(lesson.id, e.target.value)}
              className="text-xs"
            />
          </div>
        </div>
      </aside>
    </div>
  );
}
