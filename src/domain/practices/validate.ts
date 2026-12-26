import type { PracticeAssessment, PracticeExercise, PracticeSimulation, PracticeTopic, PracticeValidationIssue } from './types';

const HONESTY = /educational|does not|simulation/i;

export function validatePractices(input: {
  topics: PracticeTopic[];
  exercises: PracticeExercise[];
  simulations: PracticeSimulation[];
  assessments: PracticeAssessment[];
  publishedLessonIds: Set<string>;
  publishedStudioIds: Set<string>;
}): PracticeValidationIssue[] {
  const issues: PracticeValidationIssue[] = [];
  const add = (id: string, message: string) => issues.push({ id, message });
  const exerciseIds = new Set(input.exercises.map((item) => item.id));
  const simulationIds = new Set(input.simulations.map((item) => item.id));

  if (input.topics.length !== 17) add('topics', 'exactly 17 professional practice topics are required');

  for (const topic of input.topics) {
    if (topic.briefing.length < 3) add(topic.id, 'topic needs a teaching briefing of at least three paragraphs');
    if (topic.lessonIds.length < 1) add(topic.id, 'topic needs at least one published lesson');
    for (const lessonId of topic.lessonIds) {
      if (!input.publishedLessonIds.has(lessonId)) add(topic.id, `lesson ${lessonId} is not published`);
    }
    for (const exerciseId of topic.exerciseIds) {
      if (!exerciseIds.has(exerciseId)) add(topic.id, `missing exercise ${exerciseId}`);
    }
    for (const studioId of topic.studioProjectIds) {
      if (!input.publishedStudioIds.has(studioId)) add(topic.id, `studio project ${studioId} is not published`);
    }
  }

  for (const exercise of input.exercises) {
    if (!exercise.id.startsWith('prc-ex-')) add(exercise.id, 'exercise id must start with prc-ex-');
    if (exercise.relatedLessonIds.some((id) => !input.publishedLessonIds.has(id))) {
      add(exercise.id, 'exercise links an unpublished lesson');
    }
    if (exercise.rubric.length < 2) add(exercise.id, 'exercise rubric is too short');
    if (exercise.explanation.trim().length < 24) add(exercise.id, 'exercise explanation is too short');
    if (exercise.kind === 'review' && exercise.findings.filter((finding) => finding.blocking).length < 2) {
      add(exercise.id, 'review exercise needs at least two blocking findings');
    }
    if (exercise.kind === 'review' && !(exercise.fixture && exercise.fixture.trim().length >= 40)) {
      add(exercise.id, 'review exercise needs a fixture the learner can inspect');
    }
    if ((exercise.kind === 'choice' || exercise.kind === 'multi') && exercise.correctChoiceIds.length < 1) {
      add(exercise.id, 'choice exercise needs a correct answer');
    }
  }

  for (const simulation of input.simulations) {
    if (!simulation.id.startsWith('prc-sim-')) add(simulation.id, 'simulation id must start with prc-sim-');
    if (!HONESTY.test(simulation.honestyLabel)) add(simulation.id, 'simulation must state that it is educational');
    if (/modifies a real|runs git commit on your repo|deploys to production/i.test(simulation.honestyLabel)) {
      add(simulation.id, 'simulation honesty label is misleading');
    }
  }

  for (const assessment of input.assessments) {
    if (assessment.items.length < 3) add(assessment.id, 'assessment needs at least three items');
    for (const item of assessment.items) {
      if (item.correctIndex < 0 || item.correctIndex >= item.options.length) {
        add(assessment.id, `item ${item.id} has an invalid correct index`);
      }
    }
  }

  if (![...simulationIds].length) add('simulations', 'at least one simulation is required');
  return issues;
}
