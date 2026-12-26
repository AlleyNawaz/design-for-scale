export type CodingEvaluationMode = 'non_execution' | 'sample_trace';

export interface CodingChallenge {
  id: string;
  title: string;
  relatedLessonIds: string[];
  difficulty: 'Beginner' | 'Easy' | 'Medium' | 'Hard' | 'Expert';
  objective: string;
  statement: string;
  constraints: string;
  exampleInput: string;
  exampleOutput: string;
  sampleCases: Array<{ input: string; output: string }>;
  hints: string[];
  expectedComplexity: string;
  referenceApproach: string;
  verifiedLocally: boolean;
  evaluationMode: CodingEvaluationMode;
}

export interface CodingTraceAnswer {
  predictedOutput: string;
  approach: string;
  complexity: string;
}

export function evaluateCodingTrace(
  challenge: CodingChallenge,
  answer: CodingTraceAnswer,
): { correctOutput: boolean; approachPresent: boolean; complexityPresent: boolean; issues: string[]; note: string } {
  const predicted = answer.predictedOutput.trim().replace(/\s+/g, ' ');
  const expected = challenge.exampleOutput.trim().replace(/\s+/g, ' ');
  const correctOutput = predicted.length > 0 && predicted === expected;
  const approachPresent = answer.approach.trim().length >= 20;
  const complexityPresent = answer.complexity.trim().length >= 3;
  const issues: string[] = [];
  if (!predicted) issues.push('No sample output was predicted.');
  else if (!correctOutput) issues.push('The predicted sample output does not match the published example.');
  if (!approachPresent) issues.push('The written approach is too short to review.');
  if (!complexityPresent) issues.push('State the expected time and space complexity.');
  return {
    correctOutput,
    approachPresent,
    complexityPresent,
    issues,
    note: challenge.verifiedLocally
      ? 'This check compares your predicted sample output and written approach. It does not compile or run your code. The reference solution is verified separately with local Node tests.'
      : 'This check compares your predicted sample output and written approach. Learner code is not executed in the browser or on the application server.',
  };
}

export const CODING_CAPABILITY_NOTE =
  'Coding practice stays in Non-Execution Mode. The editor stores your draft. Sample-output checks and approach review are educational traces, not a compiler, sandbox, or hidden-test judge.';
