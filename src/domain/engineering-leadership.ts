import { z } from 'zod';
import { isSafeHttpUrl } from './projects-portfolio';

export const VisibilitySchema = z.enum(['private', 'shareable_draft']);
export type Visibility = z.infer<typeof VisibilitySchema>;

export const GrowthSkillAreaSchema = z.enum([
  'technical',
  'architecture',
  'code_quality',
  'testing',
  'reliability',
  'communication',
  'collaboration',
  'leadership',
  'mentoring',
  'technical_writing',
  'project_ownership',
  'business_awareness',
  'open_source',
]);
export type GrowthSkillArea = z.infer<typeof GrowthSkillAreaSchema>;

export const GrowthGoalSchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().trim().min(2).max(140),
  skillArea: GrowthSkillAreaSchema,
  targetStage: z.enum(['junior', 'mid', 'senior', 'staff', 'principal', 'em']),
  evidenceUrl: z.string().trim().max(300).refine(isSafeHttpUrl, 'Only http:// or https:// URLs allowed').default(''),
  evidenceNote: z.string().trim().max(600).default(''),
  reflection: z.string().trim().max(600).default(''),
  visibility: VisibilitySchema.default('private'),
  status: z.enum(['planned', 'in_progress', 'evidenced']).default('planned'),
  updatedAt: z.string(),
});
export type GrowthGoal = z.infer<typeof GrowthGoalSchema>;

export const SavedDocumentDraftSchema = z.object({
  id: z.string().min(1).max(64),
  templateId: z.string().min(1).max(64),
  title: z.string().trim().min(2).max(140),
  body: z.string().max(8000),
  visibility: VisibilitySchema.default('private'),
  updatedAt: z.string(),
});
export type SavedDocumentDraft = z.infer<typeof SavedDocumentDraftSchema>;

export const OpenSourceRecordSchema = z.object({
  id: z.string().min(1).max(64),
  project: z.string().trim().min(2).max(120),
  contributionType: z.enum(['docs', 'test', 'bugfix', 'feature', 'review', 'triage', 'simulated_lab']),
  status: z.enum(['draft', 'simulated', 'submitted', 'merged', 'closed']).default('simulated'),
  url: z.string().trim().max(300).refine(isSafeHttpUrl, 'Only http:// or https:// URLs allowed').default(''),
  summary: z.string().trim().max(600).default(''),
  updatedAt: z.string(),
});
export type OpenSourceRecord = z.infer<typeof OpenSourceRecordSchema>;

export const WorkbenchResponseSchema = z.object({
  scenarioId: z.string().min(1).max(64),
  problemFraming: z.string().max(2000).default(''),
  optionsAndTradeoffs: z.string().max(2000).default(''),
  executionAndRisk: z.string().max(2000).default(''),
  stakeholderPlan: z.string().max(1500).default(''),
  updatedAt: z.string(),
});
export type WorkbenchResponse = z.infer<typeof WorkbenchResponseSchema>;

export const LeadershipGrowthStoreSchema = z.object({
  goals: z.array(GrowthGoalSchema).default([]),
  documents: z.array(SavedDocumentDraftSchema).default([]),
  openSource: z.array(OpenSourceRecordSchema).default([]),
  workbenchResponses: z.record(z.string(), WorkbenchResponseSchema).default({}),
  completedLabIds: z.array(z.string()).default([]),
  selfScores: z.record(z.string(), z.number().min(0).max(3)).default({}),
});
export type LeadershipGrowthStore = z.infer<typeof LeadershipGrowthStoreSchema>;

export const LEADERSHIP_STORAGE_KEY = 'dfs-leadership-growth-v1';

export const EMPTY_LEADERSHIP_STORE: LeadershipGrowthStore = {
  goals: [],
  documents: [],
  openSource: [],
  workbenchResponses: {},
  completedLabIds: [],
  selfScores: {},
};

export function loadLeadershipStore(): LeadershipGrowthStore {
  if (typeof window === 'undefined') return EMPTY_LEADERSHIP_STORE;
  try {
    const raw = window.localStorage.getItem(LEADERSHIP_STORAGE_KEY);
    if (!raw) return EMPTY_LEADERSHIP_STORE;
    const parsed = LeadershipGrowthStoreSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : EMPTY_LEADERSHIP_STORE;
  } catch {
    return EMPTY_LEADERSHIP_STORE;
  }
}

export function saveLeadershipStore(store: LeadershipGrowthStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LEADERSHIP_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Gracefully ignore storage quota issues
  }
}

export interface WorkbenchEvaluation {
  dimensionsMet: number;
  totalDimensions: number;
  feedback: string[];
}

export function evaluateWorkbenchResponse(resp: WorkbenchResponse): WorkbenchEvaluation {
  const feedback: string[] = [];
  let met = 0;

  if (resp.problemFraming.trim().length >= 40) met += 1;
  else feedback.push('Expand problem framing with explicit constraints, scope, and non-goals.');

  if (resp.optionsAndTradeoffs.trim().length >= 50) met += 1;
  else feedback.push('Compare at least two concrete options including doing nothing yet.');

  if (resp.executionAndRisk.trim().length >= 40) met += 1;
  else feedback.push('Add incremental rollout, rollback plan, and measurable success signals.');

  if (resp.stakeholderPlan.trim().length >= 30) met += 1;
  else feedback.push('List affected teams, owners, and how disagreement will be resolved.');

  const combined = `${resp.problemFraming} ${resp.optionsAndTradeoffs} ${resp.executionAndRisk} ${resp.stakeholderPlan}`.toLowerCase();
  if (/cost|latency|budget|headcount|overhead|maintenance/.test(combined)) met += 1;
  else feedback.push('Mention operational, engineering, or infrastructure cost trade-offs.');

  if (/risk|failure|rollback|blast radius|security|privacy/.test(combined)) met += 1;
  else feedback.push('Call out failure modes, security/privacy risks, or rollback triggers.');

  return { dimensionsMet: met, totalDimensions: 6, feedback };
}

export function exportDocumentMarkdown(doc: SavedDocumentDraft): string {
  return [
    `# ${doc.title}`,
    '',
    `- Template: \`${doc.templateId}\``,
    `- Visibility: \`${doc.visibility}\``,
    `- Updated: ${doc.updatedAt}`,
    '',
    doc.body.trim(),
    '',
    '---',
    'Drafted locally in Design for Scale. Verify no confidential employer data is included before sharing.',
    '',
  ].join('\n');
}
