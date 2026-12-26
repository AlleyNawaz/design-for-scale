import { z } from 'zod';

export const LessonLifecycleStatusSchema = z.enum([
  'draft',
  'in_review',
  'approved',
  'published',
  'needs_revision',
  'archived',
]);
export type LessonLifecycleStatus = z.infer<typeof LessonLifecycleStatusSchema>;

export const LessonV2DifficultySchema = z.enum([
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert',
]);
export type LessonV2Difficulty = z.infer<typeof LessonV2DifficultySchema>;

export const LessonV2TypeSchema = z.enum([
  'conceptual',
  'programming',
  'algorithm',
  'database',
  'os',
  'networking',
  'distributed',
  'system-design',
  'architecture',
  'lab',
  'case-study',
]);
export type LessonV2Type = z.infer<typeof LessonV2TypeSchema>;

export const StructuredDiagramKindSchema = z.enum([
  'flowchart',
  'sequence',
  'architecture',
  'memory',
  'state',
  'comparison',
]);
export type StructuredDiagramKind = z.infer<typeof StructuredDiagramKindSchema>;

export const StructuredDiagramSchema = z.object({
  id: z.string().min(3),
  kind: StructuredDiagramKindSchema,
  title: z.string().min(3),
  caption: z.string().min(10),
  explanation: z.string().min(20),
  /** Ordered boxes/cells/states for flowchart, memory, architecture, state */
  items: z
    .array(
      z.object({
        label: z.string().min(1),
        detail: z.string().optional(),
        tone: z.enum(['default', 'accent', 'ok', 'warn', 'danger']).optional(),
      }),
    )
    .optional(),
  /** Ordered arrows/exchanges for sequence diagrams */
  messages: z
    .array(
      z.object({
        from: z.string().min(1),
        to: z.string().min(1),
        label: z.string().min(1),
        note: z.string().optional(),
      }),
    )
    .optional(),
  /** Structured rows for comparison tables */
  table: z
    .object({
      headers: z.array(z.string().min(1)).min(2),
      rows: z.array(z.array(z.string())).min(2),
    })
    .optional(),
});
export type StructuredDiagram = z.infer<typeof StructuredDiagramSchema>;

export const LessonCodeExampleSchema = z.object({
  title: z.string().min(3),
  language: z.string().min(1),
  runtimeVersion: z.string().min(1),
  dependencies: z.string().min(1),
  code: z.string().min(10),
  explanation: z.array(z.string().min(8)).min(1),
  expectedOutput: z.string().min(1),
  executionVerified: z.boolean(),
  runCommand: z.string().optional(),
  complexity: z
    .object({
      time: z.string().min(1),
      space: z.string().min(1),
    })
    .optional(),
  commonWrongCode: z
    .object({
      code: z.string().min(5),
      whyItFails: z.string().min(10),
    })
    .optional(),
});
export type LessonCodeExample = z.infer<typeof LessonCodeExampleSchema>;

export const LessonWorkedExampleSchema = z.object({
  title: z.string().min(3),
  scenario: z.string().min(15),
  steps: z.array(z.string().min(8)).min(2),
  conclusion: z.string().min(10),
});
export type LessonWorkedExample = z.infer<typeof LessonWorkedExampleSchema>;

export const LessonMistakeSchema = z.object({
  mistake: z.string().min(8),
  whyItHappens: z.string().min(10),
  howToAvoid: z.string().min(10),
});

export const LessonQuizItemSchema = z.object({
  id: z.string().min(2),
  question: z.string().min(10),
  options: z.array(z.string().min(1)).min(3).max(5),
  correctIndex: z.number().int().min(0),
  explanation: z.string().min(15),
});
export type LessonQuizItem = z.infer<typeof LessonQuizItemSchema>;

export const LessonExerciseV2Schema = z.object({
  id: z.string().min(3),
  title: z.string().min(3),
  prompt: z.string().min(15),
  requirements: z.array(z.string().min(5)).min(1),
  hints: z.array(z.string().min(5)).min(1),
  evaluationCriteria: z.array(z.string().min(5)).min(1),
  solution: z.string().min(20),
});

export const LessonReferenceSchema = z.object({
  title: z.string().min(3),
  url: z.string().url(),
  kind: z.enum(['doc', 'rfc', 'standard', 'book', 'paper', 'guide']),
  note: z.string().min(8),
});

export const LessonV2Schema = z.object({
  // Identity & approved Step 03 coordinates
  id: z.string().regex(/^LES-\d{3}$/),
  domainId: z.string().regex(/^DOM-\d{2}$/),
  courseId: z.string().regex(/^CRS-\d{2}$/),
  moduleId: z.string().regex(/^MOD-\d{2}-\d{2}$/),
  lessonType: LessonV2TypeSchema,
  difficulty: LessonV2DifficultySchema,
  estimatedMinutes: z.number().int().min(15).max(150),
  status: LessonLifecycleStatusSchema,
  contentVersion: z.string().min(3),
  lastReviewedAt: z.string().min(8),

  // Navigation & links
  prerequisites: z.array(z.string().regex(/^LES-\d{3}$/)),
  relatedLessonIds: z.array(z.string().regex(/^LES-\d{3}$/)),
  prevLessonId: z.string().regex(/^LES-\d{3}$/).nullable().optional(),
  nextLessonId: z.string().regex(/^LES-\d{3}$/).nullable().optional(),
  legacyLessonId: z.string().optional(),
  labId: z.string().optional(),
  tags: z.array(z.string().min(1)).min(2),

  // 1. Introduction
  title: z.string().min(10),
  summary: z.string().min(20),
  outcomePreview: z.string().min(15),

  // 2. Why this concept matters
  whyItMatters: z.string().min(30),

  // 3. Measurable learning objectives
  learningObjectives: z.array(z.string().min(12)).min(2),

  // 4. Prerequisite review
  prerequisiteReview: z.array(
    z.object({
      concept: z.string().min(2),
      recap: z.string().min(10),
      lessonId: z.string().regex(/^LES-\d{3}$/).optional(),
    }),
  ),

  // 5. Core explanation
  coreExplanation: z.object({
    intuition: z.string().min(30),
    definition: z.string().min(25),
    keyTerms: z.array(
      z.object({
        term: z.string().min(2),
        meaning: z.string().min(10),
      }),
    ).min(2),
    mechanics: z.array(z.string().min(20)).min(2),
    internalSteps: z.array(z.string().min(10)).min(2),
    formulasOrRules: z.array(z.string().min(5)).optional(),
  }),

  // 6. Visual explanations
  diagrams: z.array(StructuredDiagramSchema).min(1),

  // 7. Worked examples
  workedExamples: z.array(LessonWorkedExampleSchema).min(1),

  // 8. Code examples
  codeExamples: z.array(LessonCodeExampleSchema),

  // 9. Practical application
  practicalApplication: z.object({
    summary: z.string().min(20),
    realSystems: z.array(
      z.object({
        system: z.string().min(2),
        howUsed: z.string().min(12),
      }),
    ).min(2),
  }),

  // 10. Trade-offs & limitations
  tradeoffs: z.object({
    benefits: z.array(z.string().min(8)).min(1),
    costsAndLimits: z.array(z.string().min(8)).min(1),
    whenToUse: z.array(z.string().min(8)).min(1),
    whenNotToUse: z.array(z.string().min(8)).min(1),
    alternatives: z.array(
      z.object({
        option: z.string().min(2),
        strengths: z.string().min(5),
        weaknesses: z.string().min(5),
        bestFor: z.string().min(5),
      }),
    ).min(1),
  }),

  // 11. Common mistakes
  commonMistakes: z.array(LessonMistakeSchema).min(2),

  // 12. Knowledge check
  quiz: z.array(LessonQuizItemSchema).min(2),

  // 13. Practical exercise
  exercises: z.array(LessonExerciseV2Schema).min(1),

  // 14. Interview connection
  interviewConnection: z.object({
    summary: z.string().min(20),
    qbankSubjects: z.array(z.string().min(2)).min(1),
    commonPrompts: z.array(z.string().min(10)).min(2),
    followUps: z.array(z.string().min(8)).min(1),
  }),

  // 15. Further learning
  furtherLearning: z.array(
    z.object({
      title: z.string().min(4),
      reason: z.string().min(10),
      lessonId: z.string().regex(/^LES-\d{3}$/).optional(),
    }),
  ).min(1),

  // 16. Supplementary references
  references: z.array(LessonReferenceSchema).min(2),
});

export type LessonV2 = z.infer<typeof LessonV2Schema>;

export interface LessonV2Meta {
  id: string;
  domainId: string;
  courseId: string;
  moduleId: string;
  title: string;
  summary: string;
  lessonType: LessonV2Type;
  difficulty: LessonV2Difficulty;
  estimatedMinutes: number;
  status: LessonLifecycleStatus;
  shardKey: string;
  prerequisites: string[];
  hasCode: boolean;
  codeVerifiedCount: number;
  diagramCount: number;
  exerciseCount: number;
  quizCount: number;
}
