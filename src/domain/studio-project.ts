export const STUDIO_CATEGORIES = [
  'Backend engineering',
  'Database engineering',
  'Programming language engineering',
  'Algorithm engineering',
  'Computer architecture',
  'Distributed systems',
  'Infrastructure engineering',
  'Full-stack engineering',
  'System design implementation',
] as const;

export type StudioCategory = (typeof STUDIO_CATEGORIES)[number];
export type StudioDifficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
export type StudioPublicationStatus = 'draft' | 'published';
export type StudioProjectType = 'service' | 'library' | 'simulation' | 'pipeline';

export interface StudioPhase {
  id: string;
  number: number;
  title: string;
  objectives: string[];
  instructions: string[];
  expectedOutput: string;
  filesToCreate: string[];
  validationSteps: string[];
  commonMistakes: string[];
  completionCriteria: string[];
}

export interface StudioRequirementSet {
  functional: string[];
  nonFunctional: string[];
  constraints: string[];
  acceptance: Array<{ id: string; statement: string; howToVerify: string }>;
}

export interface StudioArchitecture {
  overview: string;
  whyThisShape: string;
  alternatives: Array<{ name: string; limitation: string }>;
  dataFlow: string[];
  apiDesign: string[];
  dataDesign: string[];
  failureBoundaries: string[];
  security: string[];
  scaling: string[];
  tradeoffs: string[];
}

export interface StudioStarter {
  classification: 'starter_scaffold' | 'reference_implementation';
  path: string;
  setupCommands: string[];
  smokeCommand: string;
  acceptanceCommand: string;
  notes: string;
}

export interface StudioValidationItem {
  id: string;
  kind: 'unit' | 'integration' | 'api' | 'database' | 'failure' | 'security' | 'performance';
  command: string;
  proves: string;
}

export interface StudioRubricCriterion {
  id: string;
  title: string;
  weak: string;
  acceptable: string;
  strong: string;
}

export interface StudioExtension {
  id: string;
  title: string;
  whenUseful: string;
  operationalCost: string;
  instructions: string;
}

export interface StudioProject {
  id: string;
  title: string;
  shortDescription: string;
  category: StudioCategory;
  projectType: StudioProjectType;
  difficulty: StudioDifficulty;
  estimatedHours: number;
  learningObjectives: string[];
  prerequisites: string[];
  requiredSkills: string[];
  technologies: string[];
  problem: string;
  whyItMatters: string;
  educationalShortcuts: string[];
  requirements: StudioRequirementSet;
  architecture: StudioArchitecture;
  phases: StudioPhase[];
  starter: StudioStarter;
  validation: StudioValidationItem[];
  qualityChecklist: string[];
  extensions: StudioExtension[];
  rubric: StudioRubricCriterion[];
  reportPrompts: string[];
  relatedLessonIds: string[];
  relatedCaseIds: string[];
  relatedExerciseIds: string[];
  publicationStatus: StudioPublicationStatus;
}

export interface StudioValidationIssue {
  projectId: string;
  message: string;
}

export interface StudioLibraryFilters {
  query: string;
  category: string;
  difficulty: string;
  technology: string;
  projectType: string;
  maxHours: string;
  skill: string;
  prerequisite: string;
}

const PUBLISHED: StudioPublicationStatus = 'published';

function missing(value: string | undefined, min = 8): boolean {
  return !value || value.trim().length < min;
}

export function isPublicStudioProject(project: StudioProject): boolean {
  return project.publicationStatus === PUBLISHED;
}

export function filterStudioProjects(
  projects: StudioProject[],
  filters: StudioLibraryFilters,
): StudioProject[] {
  const query = filters.query.trim().toLowerCase();
  const maxHours = filters.maxHours === 'all' ? null : Number(filters.maxHours);
  return projects.filter((project) => {
    if (!isPublicStudioProject(project)) return false;
    if (filters.category !== 'all' && project.category !== filters.category) return false;
    if (filters.difficulty !== 'all' && project.difficulty !== filters.difficulty) return false;
    if (filters.technology !== 'all' && !project.technologies.includes(filters.technology)) return false;
    if (filters.projectType !== 'all' && project.projectType !== filters.projectType) return false;
    if (filters.skill !== 'all' && !project.requiredSkills.includes(filters.skill) && !project.learningObjectives.some((item) => item.includes(filters.skill))) {
      return false;
    }
    if (filters.prerequisite !== 'all' && !project.prerequisites.includes(filters.prerequisite)) return false;
    if (maxHours !== null && Number.isFinite(maxHours) && project.estimatedHours > maxHours) return false;
    if (!query) return true;
    const haystack = [
      project.title,
      project.shortDescription,
      project.category,
      project.problem,
      project.technologies.join(' '),
      project.learningObjectives.join(' '),
      project.requiredSkills.join(' '),
      project.prerequisites.join(' '),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });
}

export function validateStudioProjects(
  projects: StudioProject[],
  publishedLessonIds: Set<string>,
  publishedCaseIds: Set<string>,
  relatedExerciseIds: Set<string> = new Set(),
): StudioValidationIssue[] {
  const issues: StudioValidationIssue[] = [];
  const ids = new Set<string>();

  for (const project of projects) {
    const add = (message: string) => issues.push({ projectId: project.id, message });

    if (!/^stu-[a-z0-9-]+$/.test(project.id)) add('id must match stu-[a-z0-9-]+');
    if (ids.has(project.id)) add('duplicate id');
    ids.add(project.id);

    if (missing(project.title, 8)) add('title is required');
    if (missing(project.shortDescription, 24)) add('short description is required');
    if (!STUDIO_CATEGORIES.includes(project.category)) add('unknown category');
    if (project.estimatedHours < 8) add('estimated hours are too small for a studio project');
    if (project.learningObjectives.length < 3) add('at least three learning objectives are required');
    if (project.prerequisites.length < 1) add('at least one prerequisite lesson is required');
    if (project.requiredSkills.length < 2) add('required skills are missing');
    if (project.technologies.length < 1) add('technologies are required');
    if (missing(project.problem, 24)) add('problem statement is required');
    if (missing(project.whyItMatters, 24)) add('why it matters is required');
    if (project.educationalShortcuts.length < 1) add('educational shortcuts must be labeled');
    if (project.requirements.functional.length < 3) add('functional requirements are required');
    if (project.requirements.nonFunctional.length < 3) add('non-functional requirements are required');
    if (project.requirements.constraints.length < 2) add('technical constraints are required');
    if (project.requirements.acceptance.length < 3) add('acceptance criteria are required');
    if (project.architecture.alternatives.length < 1) add('at least one architecture alternative is required');
    if (project.phases.length < 6) add('at least six implementation phases are required');
    if (project.validation.length < 3) add('validation items are required');
    if (project.qualityChecklist.length < 5) add('project-specific quality checklist is required');
    if (project.rubric.length < 6) add('evaluation rubric is incomplete');
    if (project.relatedLessonIds.length < 2) add('at least two related lessons are required');
    if (missing(project.starter.path, 8)) add('starter path is required');
    if (!project.starter.setupCommands.length) add('setup commands are required');

    const phaseIds = new Set<string>();
    for (const phase of project.phases) {
      if (phaseIds.has(phase.id)) add(`duplicate phase ${phase.id}`);
      phaseIds.add(phase.id);
      if (phase.objectives.length < 1) add(`phase ${phase.id} needs objectives`);
      if (phase.instructions.length < 2) add(`phase ${phase.id} needs instructions`);
      if (phase.validationSteps.length < 1) add(`phase ${phase.id} needs validation steps`);
      if (phase.completionCriteria.length < 1) add(`phase ${phase.id} needs completion criteria`);
    }

    const acceptanceIds = new Set(project.requirements.acceptance.map((item) => item.id));
    if (acceptanceIds.size !== project.requirements.acceptance.length) add('duplicate acceptance ids');

    for (const lessonId of [...project.prerequisites, ...project.relatedLessonIds]) {
      if (!publishedLessonIds.has(lessonId)) add(`related lesson ${lessonId} is not a published structured lesson`);
    }
    for (const caseId of project.relatedCaseIds) {
      if (!publishedCaseIds.has(caseId)) add(`related case ${caseId} is not a published engineering case`);
    }
    if (project.publicationStatus === PUBLISHED && project.relatedExerciseIds.length < 1) {
      add('at least one related exercise is required');
    }
    for (const exerciseId of project.relatedExerciseIds) {
      if (relatedExerciseIds.size > 0 && !relatedExerciseIds.has(exerciseId)) {
        add(`related exercise ${exerciseId} is not a known implementation lab`);
      }
    }
    if (project.publicationStatus === PUBLISHED) {
      const phaseText = project.phases.map((item) => item.instructions.join(' ')).join(' ');
      if (phaseText.includes('Implement the core operations behind the starter helpers.')) {
        add('published phases must be project-specific');
      }
    }
  }

  const publishedFingerprints = new Map<string, string>();
  for (const project of projects) {
    if (project.publicationStatus !== PUBLISHED) continue;
    const fingerprint = project.phases.map((item) => `${item.title}:${item.instructions.join('|')}`).join('||');
    const existing = publishedFingerprints.get(fingerprint);
    if (existing) {
      issues.push({
        projectId: project.id,
        message: `phase journey duplicates ${existing}`,
      });
    } else {
      publishedFingerprints.set(fingerprint, project.id);
    }
  }

  return issues;
}

export function difficultyFitsComplexity(project: StudioProject): boolean {
  if (project.difficulty === 'Beginner') {
    return project.estimatedHours <= 24 && project.phases.length <= 9;
  }
  if (project.difficulty === 'Expert') {
    return project.estimatedHours >= 28;
  }
  return true;
}
