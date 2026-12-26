import type { PracticeExercise } from './types';

export interface ExerciseSubmission {
  choiceIds: string[];
  findingIds: string[];
  sequence: string[];
  comment?: string;
}

export interface ExerciseResult {
  ok: boolean;
  score: number;
  missing: string[];
  extra: string[];
  explanation: string;
}

function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const left = [...a].sort();
  const right = [...b].sort();
  return left.every((value, index) => value === right[index]);
}

export function evaluateExercise(exercise: PracticeExercise, submission: ExerciseSubmission): ExerciseResult {
  if (exercise.kind === 'sequence') {
    const ok = exercise.sequence.every((step, index) => submission.sequence[index] === step) && submission.sequence.length === exercise.sequence.length;
    return {
      ok,
      score: ok ? 100 : 0,
      missing: ok ? [] : exercise.sequence,
      extra: [],
      explanation: exercise.explanation,
    };
  }

  if (exercise.kind === 'review') {
    const required = exercise.findings.filter((finding) => finding.blocking).map((finding) => finding.id);
    const missing = required.filter((id) => !submission.findingIds.includes(id));
    const extraBlocking = submission.findingIds.filter((id) => {
      const finding = exercise.findings.find((item) => item.id === id);
      return finding ? !finding.blocking && !required.includes(id) : true;
    });
    const comment = (submission.comment ?? '').trim();
    const commentOk = comment.length >= 40 && /because|so that|must|should/i.test(comment);
    const ok = missing.length === 0 && commentOk;
    const score = Math.max(
      0,
      Math.round((((required.length - missing.length) / Math.max(required.length, 1)) * 70) + (commentOk ? 30 : 0)),
    );
    return {
      ok,
      score,
      missing: commentOk ? missing : [...missing, 'review-comment'],
      extra: extraBlocking,
      explanation: commentOk
        ? exercise.explanation
        : `${exercise.explanation} Write a review comment of at least 40 characters that names the defect and the required change.`,
    };
  }

  const ok = sameSet(submission.choiceIds, exercise.correctChoiceIds);
  return {
    ok,
    score: ok ? 100 : 0,
    missing: exercise.correctChoiceIds.filter((id) => !submission.choiceIds.includes(id)),
    extra: submission.choiceIds.filter((id) => !exercise.correctChoiceIds.includes(id)),
    explanation: exercise.explanation,
  };
}

export function scoreAssessment(
  items: Array<{ correctIndex: number }>,
  answers: number[],
): number {
  if (items.length === 0) return 0;
  const correct = items.filter((item, index) => answers[index] === item.correctIndex).length;
  return Math.round((correct / items.length) * 100);
}
