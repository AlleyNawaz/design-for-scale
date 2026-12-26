import { z } from 'zod';
import { isSafeHttpUrl } from './projects-portfolio';

export const JobStatusSchema = z.enum([
  'interested',
  'preparing',
  'applied',
  'assessment',
  'interview',
  'offer',
  'rejected',
  'withdrawn',
]);
export type JobStatus = z.infer<typeof JobStatusSchema>;

export const JobApplicationSchema = z.object({
  id: z.string().min(1).max(64),
  company: z.string().trim().min(1).max(100),
  role: z.string().trim().min(1).max(100),
  jobUrl: z.string().trim().max(300).refine(isSafeHttpUrl, 'Only http:// or https:// URLs allowed').default(''),
  location: z.string().trim().max(80).default(''),
  employmentType: z.string().trim().max(40).default('Full-time'),
  appliedDate: z.string().max(20).default(''),
  status: JobStatusSchema.default('interested'),
  resumeVersion: z.string().trim().max(60).default(''),
  followUpDate: z.string().max(20).default(''),
  notes: z.string().max(800).default(''),
  updatedAt: z.string(),
});
export type JobApplication = z.infer<typeof JobApplicationSchema>;

export const ExperienceStorySchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().trim().min(2).max(120),
  situation: z.string().trim().max(600),
  problem: z.string().trim().max(600),
  action: z.string().trim().max(800),
  result: z.string().trim().max(500).default(''),
  lessons: z.string().trim().max(400).default(''),
  updatedAt: z.string(),
});
export type ExperienceStory = z.infer<typeof ExperienceStorySchema>;

export const ResumeDataSchema = z.object({
  fullName: z.string().max(100).default(''),
  contactLine: z.string().max(160).default(''),
  targetRole: z.string().max(80).default('Software Engineer'),
  summary: z.string().max(500).default(''),
  skills: z.string().max(500).default(''),
  education: z.string().max(500).default(''),
  experience: z.string().max(1500).default(''),
  projects: z.string().max(1200).default(''),
  measuredOutcome: z.string().max(300).default(''),
});
export type ResumeData = z.infer<typeof ResumeDataSchema>;

export const CareerPrepStoreSchema = z.object({
  primaryLanguage: z.enum(['cpp', 'java', 'python', 'javascript', 'typescript', 'go']).default('typescript'),
  completedCodingIds: z.array(z.string()).default([]),
  completedPlanWeeks: z.array(z.string()).default([]),
  jobs: z.array(JobApplicationSchema).default([]),
  stories: z.array(ExperienceStorySchema).default([]),
  resume: ResumeDataSchema.default({
    fullName: '',
    contactLine: '',
    targetRole: 'Software Engineer',
    summary: '',
    skills: '',
    education: '',
    experience: '',
    projects: '',
    measuredOutcome: '',
  }),
});
export type CareerPrepStore = z.infer<typeof CareerPrepStoreSchema>;

export const CAREER_STORAGE_KEY = 'dfs-career-prep-v1';

export const EMPTY_CAREER_STORE: CareerPrepStore = {
  primaryLanguage: 'typescript',
  completedCodingIds: [],
  completedPlanWeeks: [],
  jobs: [],
  stories: [],
  resume: {
    fullName: '',
    contactLine: '',
    targetRole: 'Software Engineer',
    summary: '',
    skills: '',
    education: '',
    experience: '',
    projects: '',
    measuredOutcome: '',
  },
};

export function loadCareerStore(): CareerPrepStore {
  if (typeof window === 'undefined') return EMPTY_CAREER_STORE;
  try {
    const raw = window.localStorage.getItem(CAREER_STORAGE_KEY);
    if (!raw) return EMPTY_CAREER_STORE;
    const parsed = CareerPrepStoreSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : EMPTY_CAREER_STORE;
  } catch {
    return EMPTY_CAREER_STORE;
  }
}

export function saveCareerStore(store: CareerPrepStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CAREER_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Gracefully ignore storage quota issues
  }
}

export function validateResumeDraft(resume: ResumeData): { warnings: string[]; strengthNote: string } {
  const warnings: string[] = [];
  if (!resume.fullName.trim()) warnings.push('Add your full name.');
  if (!resume.skills.trim()) warnings.push('List relevant core languages, frameworks, and tools.');
  if (!resume.projects.trim() && !resume.experience.trim()) {
    warnings.push('Include at least one real project or work/internship experience.');
  }
  if (/passionate technology enthusiast|rockstar|ninja|10x engineer/i.test(resume.summary)) {
    warnings.push('Replace vague buzzwords in Summary with concrete skills or shipped work.');
  }
  if (resume.summary.length > 420) {
    warnings.push('Keep summary concise (2-3 crisp lines).');
  }
  if (/\bpassword\b|\bapi[_-]?key\b|\bsecret\b/i.test(`${resume.summary} ${resume.experience} ${resume.projects}`)) {
    warnings.push('Security warning: never store passwords, secrets, or API keys in resume fields.');
  }
  return {
    warnings,
    strengthNote:
      warnings.length === 0
        ? 'Draft passes basic structural checks. Always verify dates, spelling, and factual claims before exporting. Automated checks cannot guarantee ATS passage.'
        : 'Address the suggestions above; only include verified real achievements and measured numbers.',
  };
}

export function exportResumeMarkdown(resume: ResumeData): string {
  const lines = [
    `# ${resume.fullName.trim() || '[Your Name]'}`,
    resume.contactLine.trim() || '[email | city | github.com/username | linkedin.com/in/username]',
    '',
    `## Target Role: ${resume.targetRole}`,
    '',
    '## Summary',
    resume.summary.trim() || '[Write 2 concise lines about what you build and learn.]',
    '',
    '## Technical Skills',
    resume.skills.trim() || '[Languages, Frameworks, Databases, Testing, Tools]',
    '',
    '## Experience & Internships',
    resume.experience.trim() || '[Leave blank if student with projects only, or enter real experience.]',
    '',
    '## Projects',
    resume.projects.trim() || '[List completed projects with stack, decisions, and verified facts.]',
    '',
    '## Education',
    resume.education.trim() || '[Degree, Institution, Graduation Year]',
  ];
  if (resume.measuredOutcome.trim()) {
    lines.push('', '## Verified Outcomes (Confirm Accuracy)', resume.measuredOutcome.trim());
  }
  return lines.join('\n');
}

export function generateStoryFollowUps(story: Pick<ExperienceStory, 'title' | 'problem' | 'action' | 'result'>): string[] {
  return [
    `In "${story.title}", what exact part did you personally own versus teammates?`,
    `Why did you choose that approach over an alternative to solve: "${story.problem.slice(0, 80) || 'this problem'}"?`,
    story.result.trim()
      ? `How did you verify or measure: "${story.result.slice(0, 80)}"?`
      : 'What objective sign showed your action actually worked (without inventing numbers)?',
    'If you encountered the exact same constraint today, what single decision would you change?',
  ];
}

export function evaluateDiagnostic(answers: Record<string, boolean>): { score: number; total: number; focusTopics: string[] } {
  const entries = Object.entries(answers);
  const total = entries.length || 1;
  const score = entries.filter(([, ok]) => ok).length;
  const focusTopics = entries.filter(([, ok]) => !ok).map(([k]) => k);
  return { score, total, focusTopics };
}
