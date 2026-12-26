import { CODING_PROBLEMS_60 } from '../career-prep/coding-problems.ts';
import type { CodingChallenge } from '../../domain/assessment/coding.ts';

function relatedLessonIds(topic: string, pattern: string): string[] {
  const haystack = `${topic} ${pattern}`.toLowerCase();
  if (haystack.includes('hash')) return ['LES-027'];
  if (haystack.includes('binary search')) return ['LES-028'];
  if (haystack.includes('two pointer') || haystack.includes('sliding') || haystack.includes('interval')) return ['LES-029'];
  if (haystack.includes('tree')) return ['LES-030'];
  if (haystack.includes('heap') || haystack.includes('union')) return ['LES-031'];
  if (haystack.includes('graph') || haystack.includes('topolog')) return ['LES-032'];
  if (haystack.includes('dynamic') || haystack.includes(' dp')) return ['LES-033'];
  if (haystack.includes('string')) return ['LES-034'];
  if (haystack.includes('linked')) return ['LES-026'];
  return ['LES-026'];
}

function parseExample(example: string): { exampleInput: string; exampleOutput: string } {
  if (example.includes('->')) {
    const [input, output] = example.split('->').map((part) => part.trim());
    return { exampleInput: input || example, exampleOutput: output || example };
  }
  if (example.includes('=>')) {
    const [input, output] = example.split('=>').map((part) => part.trim());
    return { exampleInput: input || example, exampleOutput: output || example };
  }
  return { exampleInput: example, exampleOutput: example };
}

export const PRACTICE_CODING_CHALLENGES: CodingChallenge[] = CODING_PROBLEMS_60.filter(
  (problem) => Boolean(problem.verifiedNodeModule),
).map((problem) => {
  const parsed = parseExample(problem.example);
  return {
    id: problem.id,
    title: problem.title,
    relatedLessonIds: relatedLessonIds(problem.topic, problem.pattern),
    difficulty: problem.difficulty,
    objective: `Practice the ${problem.pattern} pattern without claiming in-browser execution.`,
    statement: problem.statement,
    constraints: problem.constraints,
    exampleInput: parsed.exampleInput,
    exampleOutput: parsed.exampleOutput,
    sampleCases: [{ input: parsed.exampleInput, output: parsed.exampleOutput }],
    hints: [
      problem.hint,
      `A brute-force baseline is: ${problem.bruteForce}`,
      `A stronger approach is: ${problem.optimizedApproach}`,
    ],
    expectedComplexity: `Time ${problem.timeComplexity}, space ${problem.spaceComplexity}`,
    referenceApproach: `${problem.optimizedApproach} Edge cases: ${problem.edgeCases}`,
    verifiedLocally: true,
    evaluationMode: 'sample_trace',
  };
});
