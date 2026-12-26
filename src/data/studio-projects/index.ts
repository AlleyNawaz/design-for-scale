import { isPublicStudioProject, type StudioProject } from '@/domain/studio-project';
import { STUDIO_ADVANCED_PROJECTS, STUDIO_DRAFT_PROJECT } from './advanced';
import { STUDIO_BEGINNER_PROJECTS } from './beginner';
import { STUDIO_INTERMEDIATE_PROJECTS } from './intermediate';
import { STUDIO_PRACTICE_PROJECTS } from './practices';

export const STUDIO_PROJECTS: StudioProject[] = [
  ...STUDIO_BEGINNER_PROJECTS,
  ...STUDIO_INTERMEDIATE_PROJECTS,
  ...STUDIO_ADVANCED_PROJECTS,
  ...STUDIO_PRACTICE_PROJECTS,
  STUDIO_DRAFT_PROJECT,
];

export const PUBLISHED_STUDIO_PROJECTS: StudioProject[] = STUDIO_PROJECTS.filter(isPublicStudioProject);

export function getStudioProject(id: string): StudioProject | undefined {
  return STUDIO_PROJECTS.find((project) => project.id === id);
}

export function getPublishedStudioProject(id: string): StudioProject | undefined {
  const project = getStudioProject(id);
  return project && isPublicStudioProject(project) ? project : undefined;
}

export function isStudioProjectId(id: string | null | undefined): boolean {
  return Boolean(id && id.startsWith('stu-'));
}
