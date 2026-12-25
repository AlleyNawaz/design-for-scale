import { z } from 'zod';

export const QBankSubjectSchema = z.enum([
  'cs-architecture',
  'operating-systems',
  'dsa',
  'programming-languages',
  'oop',
  'software-design-patterns',
  'dbms-sql',
  'computer-networking',
  'web-backend',
  'api-design',
  'distributed-systems',
  'high-level-design',
  'low-level-design',
  'cloud-devops',
  'security',
  'data-engineering',
  'ai-ml-systems',
  'sre',
  'behavioral-leadership',
]);

export type QBankSubject = z.infer<typeof QBankSubjectSchema>;

export const QBankDifficultySchema = z.enum([
  'beginner',
  'intermediate',
  'advanced',
  'expert',
]);

export type QBankDifficulty = z.infer<typeof QBankDifficultySchema>;

export const QBankQuestionTypeSchema = z.enum([
  'conceptual',
  'definition',
  'technical_explanation',
  'coding',
  'algorithm',
  'debugging',
  'sql',
  'architecture',
  'system_design',
  'scenario_based',
  'comparison',
  'troubleshooting',
  'behavioral',
  'mathematical',
  'performance_optimization',
]);

export type QBankQuestionType = z.infer<typeof QBankQuestionTypeSchema>;

export const QBankProvenanceSchema = z.enum([
  'publicly_documented',
  'candidate_reported',
  'commonly_reported',
  'original_practice',
  'company_style_simulation',
]);

export type QBankProvenance = z.infer<typeof QBankProvenanceSchema>;

export const QBankStatusSchema = z.enum([
  'draft',
  'generated',
  'validated',
  'needs_revision',
  'approved',
  'published',
]);

export type QBankStatus = z.infer<typeof QBankStatusSchema>;

export const QBankSourceSchema = z.object({
  title: z.string().min(2),
  url: z.string().url(),
  accessedAt: z.string().min(4).optional(),
});

export const QBankCodeExampleSchema = z.object({
  language: z.string().min(1),
  title: z.string().min(2),
  code: z.string().min(10),
  expectedOutput: z.string().min(1),
  explanation: z.string().min(10),
  complexity: z.string().optional(),
  edgeCases: z.array(z.string()).optional(),
  isPseudocode: z.boolean().optional(),
});

export const QBankComparisonRowSchema = z.object({
  dimension: z.string().min(1),
  optionA: z.string().min(1),
  optionB: z.string().min(1),
});

export const QBankFollowUpSchema = z.object({
  question: z.string().min(8),
  answer: z.string().min(25),
});

export const QBankAnswerSchema = z.object({
  directAnswer: z.string().min(30),
  simpleExplanation: z.string().min(30),
  technicalExplanation: z.string().min(50),
  stepByStep: z.array(z.string().min(5)).optional(),
  realWorldExample: z.string().min(30),
  codeExample: QBankCodeExampleSchema.optional(),
  internalMechanics: z.string().min(20).optional(),
  prosCons: z
    .object({
      pros: z.array(z.string().min(5)),
      cons: z.array(z.string().min(5)),
    })
    .optional(),
  comparison: z
    .object({
      labelA: z.string().min(1),
      labelB: z.string().min(1),
      rows: z.array(QBankComparisonRowSchema).min(2),
    })
    .optional(),
  commonMistakes: z.array(z.string().min(10)).min(2),
  edgeCases: z.array(z.string().min(10)).min(1),
  interviewReadyAnswer: z.string().min(35),
  followUps: z.array(QBankFollowUpSchema).min(2),
  relatedLessonIds: z.array(z.string()).default([]),
  relatedQuestionIds: z.array(z.string()).default([]),
  references: z.array(QBankSourceSchema).default([]),
});

export const QBankQuestionSchema = z.object({
  id: z.string().min(3),
  slug: z.string().min(3),
  title: z.string().min(6),
  prompt: z.string().min(12),
  subject: QBankSubjectSchema,
  topic: z.string().min(2),
  subtopic: z.string().min(2),
  difficulty: QBankDifficultySchema,
  questionType: QBankQuestionTypeSchema,
  language: z.string().optional(),
  requiredKnowledge: z.array(z.string()).default([]),
  companies: z.array(z.string()).default([]),
  provenance: QBankProvenanceSchema,
  sources: z.array(QBankSourceSchema).default([]),
  status: QBankStatusSchema,
  qualityScore: z.number().min(0).max(100),
  diagramMermaid: z.string().optional(),
  diagramCaption: z.string().optional(),
  answer: QBankAnswerSchema,
});

export type QBankQuestion = z.infer<typeof QBankQuestionSchema>;
export type QBankAnswer = z.infer<typeof QBankAnswerSchema>;
export type QBankCodeExample = z.infer<typeof QBankCodeExampleSchema>;

export interface QBankSummary {
  id: string;
  slug: string;
  title: string;
  prompt: string;
  subject: QBankSubject;
  topic: string;
  difficulty: QBankDifficulty;
  questionType: QBankQuestionType;
  language?: string;
  companies: string[];
  provenance: QBankProvenance;
  status: QBankStatus;
  hasCode: boolean;
  hasDiagram: boolean;
}
