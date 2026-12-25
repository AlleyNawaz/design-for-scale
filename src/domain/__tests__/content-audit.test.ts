import { describe, expect, it } from 'vitest';
import { runContentAudit } from '@/domain/content-audit';

describe('Content quality audit invariants', () => {
  it('ensures every published lesson meets university-grade completeness rules', () => {
    const report = runContentAudit();
    expect(report.lessonsTotal).toBe(13);
    expect(report.lessonsByStatus.published).toBe(13);
    expect(report.lessonsWithDiagram).toBe(13);
    expect(report.lessonsWithExercises).toBe(13);
    expect(report.lessonsWithFullQuiz).toBe(13);
    expect(report.lessonsWithFullInterviews).toBe(13);
    expect(report.totalQuizQuestions).toBeGreaterThanOrEqual(65);
    expect(report.totalLessonInterviewPrompts).toBeGreaterThanOrEqual(65);
    expect(report.issues).toEqual([]);
  });
});
