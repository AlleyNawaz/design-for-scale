import { describe, expect, it } from 'vitest';
import {
  PRACTICE_ASSESSMENTS,
  PRACTICE_EXERCISES,
  PRACTICE_SIMULATIONS,
  PRACTICE_TOPICS,
} from '@/data/practices';
import { PUBLISHED_LESSON_SEARCH_INDEX } from '@/data/lessons-v2/published-search-index';
import { PUBLISHED_STUDIO_PROJECTS } from '@/data/studio-projects';
import { evaluateExercise, scoreAssessment } from '@/domain/practices/evaluate';
import {
  commitOnHead,
  createBranch,
  createGitSim,
  mergeIntoHead,
  resolveConflict,
  revertOnMain,
  switchBranch,
} from '@/domain/practices/git-sim';
import { validatePractices } from '@/domain/practices/validate';
import { STRUCTURED_LEARNING_PATHS } from '@/domain/learning/catalog';
import { searchPlatform } from '@/domain/search';

describe('professional practices catalogue', () => {
  it('validates topics, published lesson links, studio links, and honest simulations', () => {
    const issues = validatePractices({
      topics: PRACTICE_TOPICS,
      exercises: PRACTICE_EXERCISES,
      simulations: PRACTICE_SIMULATIONS,
      assessments: PRACTICE_ASSESSMENTS,
      publishedLessonIds: new Set(PUBLISHED_LESSON_SEARCH_INDEX.map((lesson) => lesson.id)),
      publishedStudioIds: new Set(PUBLISHED_STUDIO_PROJECTS.map((project) => project.id)),
    });
    expect(issues).toEqual([]);
    expect(PRACTICE_TOPICS).toHaveLength(17);
    expect(PRACTICE_TOPICS.every((topic) => topic.briefing.length >= 3)).toBe(true);
    expect(PRACTICE_EXERCISES.length).toBeGreaterThanOrEqual(17);
    expect(STRUCTURED_LEARNING_PATHS.some((path) => path.id === 'path-professional-practices')).toBe(true);
    expect(STRUCTURED_LEARNING_PATHS.some((path) => path.id === 'path-software-eng')).toBe(true);
  });

  it('evaluates the Git command exercise and the review exercise', () => {
    const git = PRACTICE_EXERCISES.find((item) => item.id === 'prc-ex-git-fetch-pull');
    const review = PRACTICE_EXERCISES.find((item) => item.id === 'prc-ex-review-pr');
    expect(git && review).toBeTruthy();
    if (!git || !review) return;
    expect(evaluateExercise(git, { choiceIds: git.correctChoiceIds, findingIds: [], sequence: [] }).ok).toBe(true);
    expect(
      evaluateExercise(review, {
        choiceIds: [],
        findingIds: review.findings.filter((finding) => finding.blocking).map((finding) => finding.id),
        sequence: [],
        comment: 'Block merge because id is concatenated into SQL and a missing task returns 200.',
      }).ok,
    ).toBe(true);
    expect(evaluateExercise(review, { choiceIds: [], findingIds: ['nit-quote'], sequence: [], comment: 'nits' }).ok).toBe(false);
  });

  it('models branching, conflict resolution, and shared-branch revert without claiming real Git', () => {
    let state = createGitSim();
    state = createBranch(state, 'feature-timeout');
    state = commitOnHead(state, 'timeout on feature');
    state = switchBranch(state, 'main');
    state = commitOnHead(state, 'timeout on main');
    state = mergeIntoHead(state, 'feature-timeout');
    expect(state.conflict?.file).toBe('src/config.ts');
    state = resolveConflict(state, 'export const timeoutMs = 1800;');
    expect(state.conflict).toBeNull();
    state = revertOnMain(state, 'c2');
    expect(state.note).toMatch(/inverse commit|Shared history/i);
    expect(PRACTICE_SIMULATIONS.every((simulation) => /does not|Educational/i.test(simulation.honestyLabel))).toBe(true);
  });

  it('scores the Git assessment and indexes practices search', () => {
    const assessment = PRACTICE_ASSESSMENTS.find((item) => item.id === 'prc-as-git');
    expect(assessment).toBeTruthy();
    if (!assessment) return;
    expect(scoreAssessment(assessment.items, assessment.items.map((item) => item.correctIndex))).toBe(100);
    expect(searchPlatform('Professional practices', 20).some((hit) => hit.kind === 'practice' || hit.title.includes('Git and version control'))).toBe(true);
    expect(searchPlatform('Git and version control', 20).some((hit) => hit.targetId === 'git')).toBe(true);
  });
});
