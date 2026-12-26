import type { PracticeExercise, PracticeTopic } from '@/domain/practices/types';
import { PRACTICE_BRIEFINGS } from './briefs';
import {
  PRACTICE_ASSESSMENTS,
  PRACTICE_EXERCISES as CATALOG_EXERCISES,
  PRACTICE_PATH,
  PRACTICE_SIMULATIONS,
  PRACTICE_TOPICS as CATALOG_TOPICS,
  getPracticeExercise as getCatalogExercise,
} from './catalog';
import { PRACTICE_EXTRA_EXERCISES } from './extras';
import { PRACTICE_FIXTURES } from './fixtures';

const EXTRA_EXERCISE_IDS: Record<string, string[]> = {
  git: ['prc-ex-git-reset-revert'],
  branching: ['prc-ex-github-flow'],
  api: ['prc-ex-api-design'],
  debugging: ['prc-ex-debug-slow-query', 'prc-ex-debug-double-job', 'prc-ex-debug-regression'],
  docs: ['prc-ex-docs-adr'],
};

export const PRACTICE_EXERCISES: PracticeExercise[] = [...CATALOG_EXERCISES, ...PRACTICE_EXTRA_EXERCISES].map(
  (exercise) => ({
    ...exercise,
    fixture: PRACTICE_FIXTURES[exercise.id] ?? exercise.fixture,
  }),
);

export const PRACTICE_TOPICS: PracticeTopic[] = CATALOG_TOPICS.map((topic) => ({
  ...topic,
  briefing: PRACTICE_BRIEFINGS[topic.id],
  exerciseIds: [...topic.exerciseIds, ...(EXTRA_EXERCISE_IDS[topic.id] ?? [])],
}));

export {
  PRACTICE_ASSESSMENTS,
  PRACTICE_PATH,
  PRACTICE_SIMULATIONS,
};

export function getPracticeExercise(id: string): PracticeExercise | undefined {
  return PRACTICE_EXERCISES.find((exercise) => exercise.id === id) ?? getCatalogExercise(id);
}

export function getPracticeTopic(id: string): PracticeTopic | undefined {
  return PRACTICE_TOPICS.find((topic) => topic.id === id);
}

export const PRACTICE_SEARCH_INDEX = [
  ...PRACTICE_TOPICS.map((topic) => ({
    id: `prc-topic-${topic.id}`,
    title: topic.title,
    summary: topic.summary,
    targetId: topic.id,
  })),
  ...PRACTICE_EXERCISES.map((exercise) => ({
    id: exercise.id,
    title: exercise.title,
    summary: exercise.prompt,
    targetId: exercise.topicId,
  })),
];
