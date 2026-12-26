import {
  isSafeHttpUrl,
  loadProjectsStore,
  saveProjectsStore,
  type ProjectsStore,
} from '@/domain/projects-portfolio';
import type { StudioProject } from '@/domain/studio-project';
import { z } from 'zod';

export const StudioStatusSchema = z.enum([
  'not_started',
  'started',
  'in_progress',
  'completed',
  'submitted_for_review',
  'revisited',
]);

export type StudioStatus = z.infer<typeof StudioStatusSchema>;

export const StudioProjectProgressSchema = z.object({
  projectId: z.string().min(1).max(64),
  status: StudioStatusSchema.default('not_started'),
  phasesCompleted: z.array(z.string().max(64)).max(20).default([]),
  acceptanceChecked: z.array(z.string().max(64)).max(40).default([]),
  validationNotes: z.string().max(2000).default(''),
  lastValidationAt: z.string().nullable().default(null),
  extensionsAttempted: z.array(z.string().max(64)).max(20).default([]),
  decisions: z.string().max(2000).default(''),
  lessonsLearned: z.string().max(800).default(''),
  skillsDeveloped: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  repoUrl: z
    .string()
    .trim()
    .max(300)
    .refine(isSafeHttpUrl, 'Only http:// or https:// URLs are allowed')
    .default(''),
  demoUrl: z
    .string()
    .trim()
    .max(300)
    .refine(isSafeHttpUrl, 'Only http:// or https:// URLs are allowed')
    .default(''),
  rubricScores: z.record(z.string(), z.number().int().min(1).max(3)).default({}),
  updatedAt: z.string(),
});

export type StudioProjectProgress = z.infer<typeof StudioProjectProgressSchema>;

export function emptyStudioProgress(projectId: string): StudioProjectProgress {
  return {
    projectId,
    status: 'not_started',
    phasesCompleted: [],
    acceptanceChecked: [],
    validationNotes: '',
    lastValidationAt: null,
    extensionsAttempted: [],
    decisions: '',
    lessonsLearned: '',
    skillsDeveloped: [],
    repoUrl: '',
    demoUrl: '',
    rubricScores: {},
    updatedAt: new Date().toISOString(),
  };
}

export function loadStudioProgress(projectId: string): StudioProjectProgress {
  const store = loadProjectsStore();
  const parsed = StudioProjectProgressSchema.safeParse(store.studio?.[projectId]);
  return parsed.success ? parsed.data : emptyStudioProgress(projectId);
}

export function saveStudioProgress(progress: StudioProjectProgress): ProjectsStore {
  const parsed = StudioProjectProgressSchema.safeParse(progress);
  const store = loadProjectsStore();
  if (!parsed.success) return store;
  const next: ProjectsStore = {
    ...store,
    studio: {
      ...(store.studio ?? {}),
      [parsed.data.projectId]: { ...parsed.data, updatedAt: new Date().toISOString() },
    },
  };
  saveProjectsStore(next);
  return next;
}

export function canMarkStudioComplete(project: StudioProject, progress: StudioProjectProgress): {
  ok: boolean;
  missingPhases: string[];
  missingAcceptance: string[];
} {
  const missingPhases = project.phases
    .map((phase) => phase.id)
    .filter((id) => !progress.phasesCompleted.includes(id));
  const missingAcceptance = project.requirements.acceptance
    .map((item) => item.id)
    .filter((id) => !progress.acceptanceChecked.includes(id));
  return {
    ok: missingPhases.length === 0 && missingAcceptance.length === 0,
    missingPhases,
    missingAcceptance,
  };
}

export function startStudioProject(projectId: string): StudioProjectProgress {
  const current = loadStudioProgress(projectId);
  if (current.status !== 'not_started' && current.status !== 'revisited') {
    return current;
  }
  const next: StudioProjectProgress = {
    ...current,
    status: current.status === 'revisited' ? 'revisited' : 'started',
    updatedAt: new Date().toISOString(),
  };
  saveStudioProgress(next);
  return next;
}

export function studioStatusLabel(status: StudioStatus): string {
  switch (status) {
    case 'not_started':
      return 'Not started';
    case 'started':
      return 'Started';
    case 'in_progress':
      return 'In progress';
    case 'completed':
      return 'Completed';
    case 'submitted_for_review':
      return 'Submitted for review';
    case 'revisited':
      return 'Revisited';
  }
}
