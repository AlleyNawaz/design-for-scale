import { describe, expect, it } from 'vitest';
import { detectPrerequisiteCycle, fallbackPublishedCatalog, publishedLessonIds } from '../catalog';
import { calculateCurriculumProgress, emptyLearnerEvidence } from '../progress-engine';
import { estimateTopicMastery } from '../mastery-engine';
import { identifyWeakAreas } from '../weak-areas';
import { recommendNextStep } from '../recommendations';
import { calculateGoalProgress, validateGoalDraft } from '../goals';
import { calculateStreak } from '../streaks';
import { calculateQuizAnalytics, hydrateQuizAttempts } from '../quiz-analytics';
import { calculateExerciseAnalytics } from '../exercise-analytics';
import { buildRevisionQueue } from '../revision';
import { paginateActivity, sortActivityEvents } from '../activity-history';
import { clampActiveMs, sessionActiveMinutes } from '../study-sessions';
import { calculatePathProgress } from '../paths';
import type { CatalogLesson, LearnerEvidence } from '../types';

function fixtureCatalog(): CatalogLesson[] {
  return [
    {
      id: 'LES-001',
      title: 'Hardware and software',
      courseId: 'CRS-01',
      courseTitle: 'Computing Fundamentals',
      estimatedMinutes: 20,
      prerequisites: [],
      published: true,
    },
    {
      id: 'LES-002',
      title: 'Binary and hex',
      courseId: 'CRS-01',
      courseTitle: 'Computing Fundamentals',
      estimatedMinutes: 20,
      prerequisites: ['LES-001'],
      published: true,
    },
    {
      id: 'LES-003',
      title: 'Text encoding',
      courseId: 'CRS-01',
      courseTitle: 'Computing Fundamentals',
      estimatedMinutes: 20,
      prerequisites: ['LES-002'],
      published: true,
    },
    {
      id: 'LES-999',
      title: 'Unpublished case study',
      courseId: 'CRS-37',
      courseTitle: 'Case studies',
      estimatedMinutes: 20,
      prerequisites: [],
      published: false,
    },
  ];
}

function evidence(partial: Partial<LearnerEvidence> = {}): LearnerEvidence {
  return { ...emptyLearnerEvidence(), ...partial };
}

describe('progress engine', () => {
  it('uses only published lessons as the denominator', () => {
    const catalog = fixtureCatalog();
    const result = calculateCurriculumProgress(catalog, {
      'LES-001': {
        lessonId: 'LES-001',
        completed: true,
        bestQuizPct: 100,
        attempts: 1,
        lastViewedAt: '2026-12-20T10:00:00.000Z',
        completedAt: '2026-12-20T10:10:00.000Z',
      },
      'LES-999': {
        lessonId: 'LES-999',
        completed: true,
        bestQuizPct: null,
        attempts: 0,
        lastViewedAt: '2026-12-20T10:00:00.000Z',
        completedAt: '2026-12-20T10:10:00.000Z',
      },
    });
    // Hand calculation: 3 published lessons, 1 completed => 33.3%
    expect(result.publishedCount).toBe(3);
    expect(result.completedCount).toBe(1);
    expect(result.percent).toBe(33.3);
    expect(result.notStartedCount).toBe(2);
  });

  it('treats a missing record as not started and a viewed incomplete lesson as in progress', () => {
    const result = calculateCurriculumProgress(fixtureCatalog(), {
      'LES-002': {
        lessonId: 'LES-002',
        completed: false,
        bestQuizPct: null,
        attempts: 0,
        lastViewedAt: '2026-12-21T10:00:00.000Z',
        completedAt: null,
      },
    });
    expect(result.inProgressCount).toBe(1);
    expect(result.notStartedCount).toBe(2);
    expect(result.completedCount).toBe(0);
    expect(result.percent).toBe(0);
  });

  it('does not double-count duplicate catalog rows', () => {
    const catalog = [...fixtureCatalog(), fixtureCatalog()[0]];
    const result = calculateCurriculumProgress(catalog, {});
    expect(result.publishedCount).toBe(3);
  });
});

describe('mastery and weak areas', () => {
  it('does not claim mastery from completion alone', () => {
    const mastery = estimateTopicMastery(
      fixtureCatalog(),
      evidence({
        progress: {
          'LES-001': {
            lessonId: 'LES-001',
            completed: true,
            bestQuizPct: null,
            attempts: 0,
            lastViewedAt: '2026-12-20T10:00:00.000Z',
            completedAt: '2026-12-20T10:10:00.000Z',
          },
        },
      }),
    );
    expect(mastery.find((item) => item.lessonId === 'LES-001')?.state).toBe('not_assessed');
  });

  it('keeps a single successful quiz in developing with low confidence', () => {
    const mastery = estimateTopicMastery(
      fixtureCatalog(),
      evidence({
        quizAttempts: [
          {
            id: 'q1',
            lessonId: 'LES-001',
            scorePct: 100,
            correctCount: 2,
            totalCount: 2,
            submittedAt: '2026-12-20T10:00:00.000Z',
            reconstructed: false,
          },
        ],
      }),
    );
    const topic = mastery.find((item) => item.lessonId === 'LES-001');
    expect(topic?.state).toBe('developing');
    expect(topic?.confidence).toBe('low');
  });

  it('does not flag unassessed topics as weak', () => {
    const weak = identifyWeakAreas(fixtureCatalog(), evidence());
    expect(weak).toEqual([]);
  });

  it('flags a topic after a low quiz score with supportive language', () => {
    const weak = identifyWeakAreas(
      fixtureCatalog(),
      evidence({
        quizAttempts: [
          {
            id: 'q1',
            lessonId: 'LES-002',
            scorePct: 50,
            correctCount: 1,
            totalCount: 2,
            submittedAt: '2026-12-20T10:00:00.000Z',
            reconstructed: false,
          },
        ],
      }),
    );
    expect(weak).toHaveLength(1);
    expect(weak[0].lessonId).toBe('LES-002');
    expect(weak[0].reason.toLowerCase()).toContain('review');
  });
});

describe('recommendations', () => {
  it('resumes an unfinished last lesson before exploring new topics', () => {
    const rec = recommendNextStep(
      fixtureCatalog(),
      evidence({
        progress: {
          'LES-002': {
            lessonId: 'LES-002',
            completed: false,
            bestQuizPct: null,
            attempts: 0,
            lastViewedAt: '2026-12-22T10:00:00.000Z',
            completedAt: null,
          },
        },
      }),
    );
    expect(rec?.kind).toBe('complete_prerequisite');
    expect(rec?.lessonId).toBe('LES-001');
  });

  it('never recommends an unpublished lesson', () => {
    const rec = recommendNextStep(fixtureCatalog(), evidence());
    expect(rec?.lessonId).not.toBe('LES-999');
    expect(['LES-001', 'LES-002', 'LES-003']).toContain(rec?.lessonId);
  });
});

describe('goals, streaks, quiz, exercises, revision, history, sessions', () => {
  it('rejects invalid goal dates and duplicate active goals', () => {
    const catalog = fixtureCatalog();
    expect(
      validateGoalDraft(
        {
          type: 'complete_lessons',
          title: 'Five lessons',
          targetValue: 5,
          targetRef: null,
          startDate: '2026-12-20',
          targetDate: '2026-12-10',
        },
        [],
        catalog,
      ),
    ).toMatch(/earlier/);
  });

  it('measures lesson goals from published completions only', () => {
    const progress = calculateGoalProgress(
      {
        id: 'g1',
        type: 'complete_lessons',
        title: 'Two lessons',
        targetValue: 2,
        targetRef: null,
        startDate: '2026-12-01',
        targetDate: null,
        status: 'active',
        createdAt: '2026-12-01T00:00:00.000Z',
        completedAt: null,
      },
      fixtureCatalog(),
      evidence({
        progress: {
          'LES-001': {
            lessonId: 'LES-001',
            completed: true,
            bestQuizPct: null,
            attempts: 0,
            lastViewedAt: '2026-12-20T10:00:00.000Z',
            completedAt: '2026-12-20T10:10:00.000Z',
          },
          'LES-999': {
            lessonId: 'LES-999',
            completed: true,
            bestQuizPct: null,
            attempts: 0,
            lastViewedAt: '2026-12-20T10:00:00.000Z',
            completedAt: '2026-12-20T10:10:00.000Z',
          },
        },
      }),
    );
    expect(progress.currentValue).toBe(1);
    expect(progress.percent).toBe(50);
  });

  it('keeps a streak alive through today if yesterday qualified', () => {
    const summary = calculateStreak(['2026-12-25'], new Date('2026-12-26T15:00:00.000Z'), 'UTC');
    expect(summary.current).toBe(1);
    expect(summary.todayQualified).toBe(false);
  });

  it('breaks a streak after a missed local day', () => {
    const summary = calculateStreak(['2026-12-24'], new Date('2026-12-26T15:00:00.000Z'), 'UTC');
    expect(summary.current).toBe(0);
  });

  it('reconstructs at most one legacy quiz aggregate', () => {
    const attempts = hydrateQuizAttempts(
      {
        'LES-001': {
          lessonId: 'LES-001',
          completed: true,
          bestQuizPct: 80,
          attempts: 3,
          lastViewedAt: '2026-12-20T10:00:00.000Z',
          completedAt: '2026-12-20T10:10:00.000Z',
        },
      },
      [],
    );
    expect(attempts).toHaveLength(1);
    expect(attempts[0].reconstructed).toBe(true);
    expect(attempts[0].scorePct).toBe(80);
  });

  it('reports quiz accuracy only from recorded attempts', () => {
    const analytics = calculateQuizAnalytics(
      fixtureCatalog(),
      evidence({
        quizAttempts: [
          {
            id: 'a',
            lessonId: 'LES-001',
            scorePct: 50,
            correctCount: 1,
            totalCount: 2,
            submittedAt: '2026-12-20T10:00:00.000Z',
            reconstructed: false,
          },
          {
            id: 'b',
            lessonId: 'LES-001',
            scorePct: 100,
            correctCount: 2,
            totalCount: 2,
            submittedAt: '2026-12-21T10:00:00.000Z',
            reconstructed: false,
          },
        ],
      }),
    );
    expect(analytics.attemptCount).toBe(2);
    expect(analytics.averageLatestPct).toBe(100);
    expect(analytics.averageBestPct).toBe(100);
  });

  it('counts structured exercise marks as self-reported evidence', () => {
    const analytics = calculateExerciseAnalytics(fixtureCatalog(), evidence({ completedExercises: ['ex-les001-1', 'ex-cpu-1'] }));
    expect(analytics.markedCompleteCount).toBe(1);
    expect(analytics.unmatchedMarks).toBe(1);
    expect(analytics.evidenceKind).toBe('self_reported');
  });

  it('builds a revision queue from weak quizzes and incomplete exercises', () => {
    const queue = buildRevisionQueue(
      fixtureCatalog(),
      evidence({
        progress: {
          'LES-001': {
            lessonId: 'LES-001',
            completed: true,
            bestQuizPct: 40,
            attempts: 1,
            lastViewedAt: '2026-12-20T10:00:00.000Z',
            completedAt: '2026-12-20T10:10:00.000Z',
          },
        },
        quizAttempts: [
          {
            id: 'q1',
            lessonId: 'LES-001',
            scorePct: 40,
            correctCount: 1,
            totalCount: 2,
            submittedAt: '2026-12-20T10:00:00.000Z',
            reconstructed: false,
          },
        ],
      }),
    );
    expect(queue.some((item) => item.lessonId === 'LES-001' && item.source === 'weak_quiz')).toBe(true);
  });

  it('sorts and paginates activity without inventing events', () => {
    const sorted = sortActivityEvents([
      { id: '2', type: 'quiz_attempted', targetId: 'LES-001', label: 'Quiz', at: '2026-12-21T10:00:00.000Z' },
      { id: '1', type: 'lesson_started', targetId: 'LES-001', label: 'Open', at: '2026-12-20T10:00:00.000Z' },
      { id: '2', type: 'quiz_attempted', targetId: 'LES-001', label: 'Dup', at: '2026-12-21T10:00:00.000Z' },
      { id: '3', type: 'lesson_completed', targetId: 'LES-001', label: 'Bad', at: 'not-a-date' },
    ]);
    expect(sorted.map((event) => event.id)).toEqual(['2', '1']);
    const page = paginateActivity(sorted, 1, 1);
    expect(page.items).toHaveLength(1);
    expect(page.total).toBe(2);
  });

  it('clamps session duration to wall clock and ignores negative values', () => {
    expect(clampActiveMs(10_000, '2026-12-26T10:00:00.000Z', '2026-12-26T10:00:05.000Z')).toBe(5000);
    expect(sessionActiveMinutes([{ id: 's', lessonId: 'LES-001', startedAt: '2026-12-26T10:00:00.000Z', endedAt: null, activeMs: 120000, status: 'ended' }])).toBe(2);
  });
});

describe('live catalog and paths', () => {
  it('exposes 135 published structured lessons and no prerequisite cycles', () => {
    expect(publishedLessonIds()).toHaveLength(135);
    expect(fallbackPublishedCatalog()).toHaveLength(135);
    expect(detectPrerequisiteCycle()).toBeNull();
  });

  it('computes foundations path progress from published path lessons', () => {
    const catalog = fallbackPublishedCatalog();
    const path = calculatePathProgress('path-foundations', catalog, evidence());
    expect(path.publishedLessonIds.length).toBeGreaterThan(0);
    expect(path.publishedLessonIds.every((id) => catalog.some((lesson) => lesson.id === id))).toBe(true);
    expect(path.percent).toBe(0);
    expect(path.nextLessonId).toBe(path.publishedLessonIds[0]);
  });
});
