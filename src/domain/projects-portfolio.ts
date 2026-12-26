import { z } from 'zod';

export const ProjectStatusSchema = z.enum(['not_started', 'in_progress', 'completed', 'reviewed']);
export type ProjectStatus = z.infer<typeof ProjectStatusSchema>;

export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const SafeOptionalUrlSchema = z
  .string()
  .trim()
  .max(300)
  .refine(isSafeHttpUrl, 'Only http:// or https:// URLs are allowed');

export const PortfolioEntrySchema = z.object({
  id: z.string().min(1).max(64),
  projectId: z.string().max(64).default(''),
  title: z.string().trim().min(2).max(120),
  summary: z.string().trim().min(5).max(500),
  problemSolved: z.string().trim().max(400).default(''),
  technologies: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced', 'Expert']),
  repoUrl: SafeOptionalUrlSchema.default(''),
  demoUrl: SafeOptionalUrlSchema.default(''),
  keyDecisions: z.string().max(800).default(''),
  testingApproach: z.string().max(400).default(''),
  securityMeasures: z.string().max(400).default(''),
  measuredOutcome: z.string().max(300).default(''),
  lessonsLearned: z.string().max(400).default(''),
  visibility: z.enum(['private', 'public']).default('private'),
  status: ProjectStatusSchema.default('in_progress'),
  updatedAt: z.string(),
});

export type PortfolioEntry = z.infer<typeof PortfolioEntrySchema>;

export const AssessmentScoreSchema = z.object({
  projectId: z.string(),
  scores: z.record(z.string(), z.number().int().min(1).max(4)),
  evidenceNote: z.string().max(1000).default(''),
  reviewerFeedback: z.string().max(1000).default(''),
  updatedAt: z.string(),
});

export type CapstoneAssessment = z.infer<typeof AssessmentScoreSchema>;

export const ProjectsStoreSchema = z.object({
  statuses: z.record(z.string(), ProjectStatusSchema).default({}),
  capstoneStagesDone: z.array(z.number().int().min(1).max(10)).default([]),
  portfolio: z.array(PortfolioEntrySchema).default([]),
  assessments: z.record(z.string(), AssessmentScoreSchema).default({}),
  studio: z.record(z.string(), z.unknown()).default({}),
});

export type ProjectsStore = z.infer<typeof ProjectsStoreSchema>;

export const PROJECTS_STORAGE_KEY = 'dfs-projects-portfolio-v1';

export const EMPTY_PROJECTS_STORE: ProjectsStore = {
  statuses: {},
  capstoneStagesDone: [],
  portfolio: [],
  assessments: {},
  studio: {},
};

export function loadProjectsStore(): ProjectsStore {
  if (typeof window === 'undefined') return EMPTY_PROJECTS_STORE;
  try {
    const raw = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) return EMPTY_PROJECTS_STORE;
    const parsed = ProjectsStoreSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : EMPTY_PROJECTS_STORE;
  } catch {
    return EMPTY_PROJECTS_STORE;
  }
}

export function saveProjectsStore(store: ProjectsStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota failures gracefully
  }
}

export function draftResumeBullets(entry: Pick<PortfolioEntry, 'title' | 'problemSolved' | 'technologies' | 'testingApproach' | 'securityMeasures' | 'measuredOutcome'>): string[] {
  const stack = entry.technologies.length > 0 ? entry.technologies.join(', ') : '[add stack]';
  const bullets = [
    `Built ${entry.title} using ${stack} to address: ${entry.problemSolved.trim() || '[describe real problem solved]'}.`,
  ];
  if (entry.testingApproach.trim()) {
    bullets.push(`Verified reliability via ${entry.testingApproach.trim()}.`);
  }
  if (entry.securityMeasures.trim()) {
    bullets.push(`Implemented security controls including ${entry.securityMeasures.trim()}.`);
  }
  if (entry.measuredOutcome.trim()) {
    bullets.push(`Measured result (verify before publishing): ${entry.measuredOutcome.trim()}.`);
  } else {
    bullets.push('Outcome metric omitted: measure real data locally/in testing before adding any number.');
  }
  return bullets;
}

export function evaluateCapstoneAssessment(scores: Record<string, number>, totalCriteria: number) {
  const vals = Object.values(scores);
  const sum = vals.reduce((a, b) => a + b, 0);
  const max = Math.max(1, totalCriteria * 4);
  const pct = Math.round((sum / max) * 100);
  let band = 'Foundational draft';
  if (pct >= 88) band = 'Expert-ready portfolio evidence';
  else if (pct >= 72) band = 'Strong engineering execution';
  else if (pct >= 55) band = 'Solid intermediate build';
  return { sum, max, pct, band };
}
