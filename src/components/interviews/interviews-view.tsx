import clsx from 'clsx';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { QBankBrowser } from '@/components/qbank/qbank-browser';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { INTERVIEW_QUESTIONS } from '@/data/curriculum/interviews';
import type { InterviewQuestion } from '@/data/curriculum/types';
import { ALL_ROADMAP_SECTIONS } from '@/data/roadmap';
import {
  EIGHT_STEP_FRAMEWORK,
  SENIOR_ARCHITECT_QUESTIONS,
} from '@/data/roadmap/sections-part3';
import { useLearning } from '@/state/learning-store';

const CareerPrepView = lazy(() =>
  import('@/components/interviews/career-prep-view').then((m) => ({
    default: m.CareerPrepView,
  })),
);

const EngineeringLeadershipView = lazy(() =>
  import('@/components/interviews/engineering-leadership-view').then((m) => ({
    default: m.EngineeringLeadershipView,
  })),
);

type PrepTab = 'qbank' | 'companies' | 'mock' | 'behavioral' | 'sections' | 'framework' | 'career' | 'leadership';
type PracticeMode = 'study' | 'practice' | 'mock' | 'timed' | 'revision';

const CATEGORIES = [
  'All',
  'System Design',
  'Distributed Systems',
  'Database',
  'Backend',
  'OS',
  'Networking',
  'DSA',
  'AI Systems',
] as const;

const RUBRIC_DIMS = [
  { id: 'req', label: 'Requirements & scope' },
  { id: 'math', label: 'Capacity math' },
  { id: 'arch', label: 'Architecture & data' },
  { id: 'fail', label: 'Failure handling' },
  { id: 'trade', label: 'Trade-offs & ADRs' },
] as const;

export function InterviewsView({
  onOpenLesson,
}: {
  onOpenLesson: (lessonId: string) => void;
}) {
  const {
    practicedInterviews,
    missedInterviewIds,
    interviewHistory,
    markInterviewPracticed,
    logInterviewSession,
  } = useLearning();

  const [prepTab, setPrepTab] = useState<PrepTab>('qbank');
  const [mode, setMode] = useState<PracticeMode>('mock');
  const [category, setCategory] = useState<string>('All');
  const [activeId, setActiveId] = useState<string>(INTERVIEW_QUESTIONS[0].id);
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [showFollowUps, setShowFollowUps] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [responseDraft, setResponseDraft] = useState('');
  const [rubric, setRubric] = useState<Record<string, number>>({
    req: 1,
    math: 1,
    arch: 1,
    fail: 1,
    trade: 1,
  });

  // Real countdown timer for Timed mode
  const [timerPresetMin, setTimerPresetMin] = useState(20);
  const [secondsLeft, setSecondsLeft] = useState(20 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning || mode !== 'timed') return;
    const handle = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(handle);
  }, [timerRunning, mode]);

  const baseList =
    mode === 'revision'
      ? INTERVIEW_QUESTIONS.filter((q) => missedInterviewIds.includes(q.id))
      : INTERVIEW_QUESTIONS;

  const filtered = baseList.filter((q) => category === 'All' || q.category === category);
  const active: InterviewQuestion | null =
    filtered.find((q) => q.id === activeId) ?? filtered[0] ?? null;

  const selectQuestion = (id: string) => {
    setActiveId(id);
    setRevealedHints(0);
    setShowFollowUps(mode === 'study');
    setShowAnswer(mode === 'study');
    setResponseDraft('');
  };

  const switchMode = (nextMode: PracticeMode) => {
    setMode(nextMode);
    setTimerRunning(false);
    if (nextMode === 'study') {
      setShowAnswer(true);
      setShowFollowUps(true);
      if (active) setRevealedHints(active.hints.length);
    } else {
      setShowAnswer(false);
      setShowFollowUps(false);
      setRevealedHints(0);
    }
    if (nextMode === 'timed') {
      setSecondsLeft(timerPresetMin * 60);
    }
  };

  const totalRubricScore = RUBRIC_DIMS.reduce((sum, d) => sum + (rubric[d.id] ?? 0), 0);

  const submitSelfAssessment = (missed: boolean) => {
    if (!active) return;
    logInterviewSession({
      id: `ses-${Date.now()}`,
      questionId: active.id,
      mode,
      selfScore: totalRubricScore,
      missed,
      completedAt: new Date().toISOString(),
    });
    setTimerRunning(false);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const behavioralSection = ALL_ROADMAP_SECTIONS.find((s) => s.number === 27);
  const sectionsWithQuestions = ALL_ROADMAP_SECTIONS.filter(
    (s) => s.number !== 27 && s.interviewQuestions.length > 0,
  );

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 p-4 md:p-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
              Interview preparation
            </h1>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)] max-w-[68ch]">
              {INTERVIEW_QUESTIONS.length} detailed scenarios with Study, Practice, Mock, Timed, and Revision modes, self-assessment rubrics, roadmap questions, and STAR behavioral prep.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {missedInterviewIds.length > 0 ? (
              <Badge tone="warn" className="font-mono-tabular">
                {missedInterviewIds.length} in revision queue
              </Badge>
            ) : null}
            <Badge tone="accent" className="font-mono-tabular">
              {practicedInterviews.length} practiced · {interviewHistory.length} scored
            </Badge>
          </div>
        </header>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Interview preparation tabs">
          {([
            ['qbank', 'Question Bank'],
            ['companies', 'Companies (27)'],
            ['mock', 'Mock & Timed Studio'],
            ['sections', 'Roadmap Questions'],
            ['behavioral', 'Behavioral & Senior (STAR)'],
            ['framework', '8-Step HLD Framework'],
            ['career', 'Career & Prep (Step 23)'],
            ['leadership', 'Leadership & Growth (Step 24)'],
          ] as Array<[PrepTab, string]>).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={prepTab === id}
              onClick={() => setPrepTab(id)}
              className={clsx(
                'pressable h-8 rounded-[var(--radius-sm)] border px-3 text-xs font-medium cursor-pointer',
                prepTab === id
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Scalable Answer-Complete Question Bank & 27 Company Tracks */}
        {prepTab === 'qbank' ? <QBankBrowser mode="questions" onOpenLesson={onOpenLesson} /> : null}
        {prepTab === 'companies' ? <QBankBrowser mode="companies" onOpenLesson={onOpenLesson} /> : null}
        {prepTab === 'career' ? (
          <Suspense
            fallback={
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-[13px] text-[var(--text-secondary)]">
                Loading Career &amp; Interview Prep Hub...
              </div>
            }
          >
            <CareerPrepView onOpenLesson={onOpenLesson} />
          </Suspense>
        ) : null}
        {prepTab === 'leadership' ? (
          <Suspense
            fallback={
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-[13px] text-[var(--text-secondary)]">
                Loading Engineering Leadership &amp; Professional Growth...
              </div>
            }
          >
            <EngineeringLeadershipView onOpenLesson={onOpenLesson} />
          </Suspense>
        ) : null}

        {/* Mock / Study / Practice / Timed / Revision Studio */}
        {prepTab === 'mock' ? (
          <div className="flex flex-col gap-4">
            {/* Mode bar + Timed controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Practice mode">
                {([
                  ['study', 'Study'],
                  ['practice', 'Practice'],
                  ['mock', 'Mock'],
                  ['timed', 'Timed'],
                  ['revision', `Revision (${missedInterviewIds.length})`],
                ] as Array<[PracticeMode, string]>).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => switchMode(m)}
                    className={clsx(
                      'pressable h-7 rounded-[var(--radius-sm)] border px-2.5 text-xs font-medium cursor-pointer',
                      mode === m
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {mode === 'timed' ? (
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Timer duration"
                    value={timerPresetMin}
                    onChange={(e) => {
                      const mins = Number(e.target.value);
                      setTimerPresetMin(mins);
                      setTimerRunning(false);
                      setSecondsLeft(mins * 60);
                    }}
                    className="h-7 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]"
                  >
                    <option value={10}>10 min</option>
                    <option value={20}>20 min</option>
                    <option value={35}>35 min</option>
                    <option value={45}>45 min</option>
                  </select>
                  <Badge tone={secondsLeft === 0 ? 'danger' : 'accent'} className="font-mono-tabular">
                    <Clock className="h-3 w-3" />
                    {mm}:{ss}
                  </Badge>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="h-7 px-2.5"
                    onClick={() => setTimerRunning((r) => !r)}
                    disabled={secondsLeft === 0}
                  >
                    {timerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    <span>{timerRunning ? 'Pause' : 'Start'}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    aria-label="Reset timer"
                    onClick={() => {
                      setTimerRunning(false);
                      setSecondsLeft(timerPresetMin * 60);
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    const first = baseList.find((q) => cat === 'All' || q.category === cat);
                    if (first) selectQuestion(first.id);
                  }}
                  className={clsx(
                    'pressable h-7 rounded-[var(--radius-sm)] border px-2.5 text-xs cursor-pointer',
                    category === cat
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            {!active ? (
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-sm text-[var(--text-secondary)]">
                {mode === 'revision'
                  ? 'Your Revision queue is clear! Score any question as "Needs review" below to practice weak areas here.'
                  : 'No interview scenarios match this category filter.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-6 items-start">
                <aside className="flex flex-col gap-2">
                  {filtered.map((q) => {
                    const selected = q.id === active.id;
                    const practiced = practicedInterviews.includes(q.id);
                    const missed = missedInterviewIds.includes(q.id);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => selectQuestion(q.id)}
                        className={clsx(
                          'pressable flex flex-col gap-1.5 rounded-[var(--radius-md)] border p-3 text-left cursor-pointer',
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover-border',
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-[var(--text-muted)]">{q.category}</span>
                          <div className="flex items-center gap-1.5">
                            {missed ? <Badge tone="warn">Revise</Badge> : practiced ? <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-ok)]" /> : null}
                            <Badge tone="neutral" className="capitalize">{q.difficulty}</Badge>
                          </div>
                        </div>
                        <p className="text-xs leading-snug font-medium text-[var(--text-primary)] line-clamp-2">
                          {q.prompt}
                        </p>
                      </button>
                    );
                  })}
                </aside>

                <section className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 md:p-6 flex flex-col gap-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="accent">{active.category}</Badge>
                      <Badge tone="neutral" className="capitalize">{active.difficulty}</Badge>
                      <Badge tone="neutral" className="capitalize">{mode} mode</Badge>
                    </div>
                    <h2 className="mt-3 text-lg font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)]">
                      {active.prompt}
                    </h2>
                  </div>

                  {active.testingSignal && mode === 'study' ? (
                    <div className="rounded-[var(--radius-sm)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
                      <strong className="text-[var(--accent)]">What interviewer is testing:</strong>{' '}
                      {active.testingSignal}
                    </div>
                  ) : null}

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="mock-draft" className="text-xs font-medium text-[var(--text-secondary)]">
                      Your structured approach (scratchpad)
                    </label>
                    <textarea
                      id="mock-draft"
                      rows={4}
                      value={responseDraft}
                      onChange={(e) => setResponseDraft(e.target.value)}
                      placeholder="1. Requirements & constraints&#10;2. Rough traffic/storage math&#10;3. Core architecture & failure handling&#10;4. Trade-offs..."
                      className="w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setRevealedHints((h) => Math.min(active.hints.length, h + 1))}
                      disabled={revealedHints >= active.hints.length}
                    >
                      <Lightbulb className="h-3.5 w-3.5 text-[var(--status-warn)]" />
                      <span>
                        {revealedHints < active.hints.length
                          ? `Show hint (${revealedHints}/${active.hints.length})`
                          : 'All hints shown'}
                      </span>
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => setShowFollowUps((v) => !v)}>
                      <span>{showFollowUps ? 'Hide follow-ups' : 'Ask follow-ups'}</span>
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => setShowAnswer((v) => !v)}>
                      <Eye className="h-3.5 w-3.5" />
                      <span>{showAnswer ? 'Hide key points' : 'Reveal key points'}</span>
                    </Button>
                    <Button variant="ghost" size="icon" aria-label="Reset mock state" onClick={() => selectQuestion(active.id)}>
                      <RotateCcw className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  {revealedHints > 0 ? (
                    <div className="rounded-[var(--radius-md)] border border-[var(--status-warn-border)] bg-[var(--status-warn-soft)] p-3.5">
                      <div className="text-xs font-semibold text-[var(--status-warn)]">Hints</div>
                      <ul className="mt-1.5 list-disc pl-5 text-xs leading-relaxed text-[var(--text-primary)] flex flex-col gap-1">
                        {active.hints.slice(0, revealedHints).map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {showFollowUps ? (
                    <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
                      <div className="text-xs font-semibold text-[var(--text-primary)]">Interviewer follow-ups</div>
                      <ul className="mt-1.5 list-disc pl-5 text-xs leading-relaxed text-[var(--text-secondary)] flex flex-col gap-1">
                        {active.followUps.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {showAnswer ? (
                    <div className="flex flex-col gap-2">
                      <div className="rounded-[var(--radius-md)] border border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] p-3.5">
                        <div className="text-xs font-semibold text-[var(--status-ok)]">Key engineering signals</div>
                        <ul className="mt-1.5 list-disc pl-5 text-xs leading-relaxed text-[var(--text-primary)] flex flex-col gap-1">
                          {active.keyPoints.map((kp, i) => (
                            <li key={i}>{kp}</li>
                          ))}
                        </ul>
                      </div>
                      {active.commonWrongAnswer ? (
                        <div className="rounded-[var(--radius-md)] border border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] p-3 text-xs text-[var(--text-primary)]">
                          <strong className="text-[var(--status-danger)]">Common pitfall:</strong>{' '}
                          {active.commonWrongAnswer}
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  {/* Explicit self-assessment rubric (never fake AI grading) */}
                  <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-[var(--text-primary)]">
                          Self-assessment rubric
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          Score yourself honestly (0 = missed, 1 = partial, 2 = strong)
                        </div>
                      </div>
                      <Badge tone={totalRubricScore >= 7 ? 'ok' : 'warn'} className="font-mono-tabular">
                        {totalRubricScore} / 10
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                      {RUBRIC_DIMS.map((d) => (
                        <div key={d.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[11px]">
                          <div className="font-medium text-[var(--text-secondary)] truncate">{d.label}</div>
                          <div className="mt-1.5 flex gap-1">
                            {[0, 1, 2].map((val) => (
                              <button
                                key={val}
                                type="button"
                                onClick={() => setRubric((prev) => ({ ...prev, [d.id]: val }))}
                                className={clsx(
                                  'flex-1 rounded py-0.5 font-mono-tabular cursor-pointer border',
                                  rubric[d.id] === val
                                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                                    : 'border-[var(--border-subtle)] text-[var(--text-muted)]',
                                )}
                              >
                                {val}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="primary" size="sm" onClick={() => submitSelfAssessment(false)}>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Log pass ({totalRubricScore}/10)</span>
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => submitSelfAssessment(true)}>
                        <span>Needs review (add to Revision)</span>
                      </Button>
                    </div>
                  </div>

                  {active.relatedLessonId ? (
                    <div className="pt-2 border-t border-[var(--border-subtle)]">
                      <Button variant="ghost" size="sm" onClick={() => onOpenLesson(active.relatedLessonId!)}>
                        <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
                        <span>Study related lesson</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ) : null}
                </section>
              </div>
            )}
          </div>
        ) : null}

        {/* Roadmap Section Interview Questions */}
        {prepTab === 'sections' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sectionsWithQuestions.map((sec) => (
              <section key={sec.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    §{sec.number}. {sec.title}
                  </h2>
                  <Badge tone="neutral" className="font-mono-tabular">{sec.interviewQuestions.length}</Badge>
                </div>
                <ul className="mt-2.5 flex flex-col gap-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {sec.interviewQuestions.map((q) => {
                    const key = `sec-${sec.number}-${q}`;
                    const done = practicedInterviews.includes(key);
                    return (
                      <li key={key} className="flex items-start justify-between gap-2">
                        <span>{q}</span>
                        <button
                          type="button"
                          onClick={() => markInterviewPracticed(key)}
                          className="shrink-0 cursor-pointer"
                          aria-label={`Mark practiced: ${q}`}
                        >
                          <CheckCircle2
                            className={clsx(
                              'h-3.5 w-3.5',
                              done ? 'text-[var(--status-ok)]' : 'text-[var(--text-muted)] opacity-40',
                            )}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        ) : null}

        {/* Behavioral & Senior/Architect */}
        {prepTab === 'behavioral' ? (
          <div className="flex flex-col gap-5">
            <div className="rounded-[var(--radius-md)] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4">
              <div className="text-xs font-semibold text-[var(--accent)]">STAR method structure</div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                <strong>Situation</strong> (context & stakes) → <strong>Task</strong> (your responsibility) → <strong>Action</strong> (decisions & execution) → <strong>Result</strong> (measurable outcome & lesson learned).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <h2 className="text-sm font-semibold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2">
                  Behavioral questions ({behavioralSection?.interviewQuestions.length ?? 0})
                </h2>
                <ul className="mt-3 flex flex-col gap-2 text-xs text-[var(--text-secondary)]">
                  {(behavioralSection?.interviewQuestions ?? []).map((q) => {
                    const key = `beh-${q}`;
                    const done = practicedInterviews.includes(key);
                    return (
                      <li key={key} className="flex items-start justify-between gap-2">
                        <span>{q}</span>
                        <button type="button" onClick={() => markInterviewPracticed(key)} className="shrink-0 cursor-pointer" aria-label={`Mark practiced: ${q}`}>
                          <CheckCircle2 className={clsx('h-3.5 w-3.5', done ? 'text-[var(--status-ok)]' : 'text-[var(--text-muted)] opacity-40')} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>

              <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <h2 className="text-sm font-semibold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2">
                  Senior & architect-level ({SENIOR_ARCHITECT_QUESTIONS.length})
                </h2>
                <ul className="mt-3 flex flex-col gap-2 text-xs text-[var(--text-secondary)]">
                  {SENIOR_ARCHITECT_QUESTIONS.map((q) => {
                    const key = `arch-${q}`;
                    const done = practicedInterviews.includes(key);
                    return (
                      <li key={key} className="flex items-start justify-between gap-2">
                        <span>{q}</span>
                        <button type="button" onClick={() => markInterviewPracticed(key)} className="shrink-0 cursor-pointer" aria-label={`Mark practiced: ${q}`}>
                          <CheckCircle2 className={clsx('h-3.5 w-3.5', done ? 'text-[var(--status-ok)]' : 'text-[var(--text-muted)] opacity-40')} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </div>
          </div>
        ) : null}

        {/* 8-Step Framework */}
        {prepTab === 'framework' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {EIGHT_STEP_FRAMEWORK.map((item) => (
              <div key={item.step} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <span className="font-mono-tabular text-xs font-semibold text-[var(--accent)]">
                  Step {item.step}
                </span>
                <h2 className="mt-1 text-sm font-semibold text-[var(--text-primary)]">{item.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{item.description}</p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
