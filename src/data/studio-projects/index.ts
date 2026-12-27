import { isPublicStudioProject, type StudioProject } from '@/domain/studio-project';
import { STUDIO_ADVANCED_PROJECTS, STUDIO_DRAFT_PROJECT } from './advanced';
import { STUDIO_BEGINNER_PROJECTS } from './beginner';
import { STUDIO_INTERMEDIATE_PROJECTS } from './intermediate';
import { STUDIO_DATA_ENGINEERING_PROJECTS } from './data-engineering';
import { STUDIO_AI_ENGINEERING_PROJECTS } from './ai-engineering';
import { STUDIO_CLOUD_NATIVE_PROJECTS } from './cloud-native';
import { STUDIO_SECURITY_ENGINEERING_PROJECTS } from './security-engineering';
import { STUDIO_NETWORKING_ENGINEERING_PROJECTS } from './networking-engineering';
import { STUDIO_OPERATING_SYSTEMS_PROJECTS } from './operating-systems';
import { STUDIO_DATABASE_ENGINEERING_PROJECTS } from './database-engineering';
import { STUDIO_LANGUAGE_ENGINEERING_PROJECTS } from './language-engineering';
import { STUDIO_ALGORITHM_ENGINEERING_PROJECTS } from './algorithm-engineering';
import { STUDIO_HARDWARE_ENGINEERING_PROJECTS } from './hardware-engineering';
import { STUDIO_DISTRIBUTED_ENGINEERING_PROJECTS } from './distributed-engineering';
import { STUDIO_TESTING_ENGINEERING_PROJECTS } from './testing-engineering';
import { STUDIO_SOFTWARE_ARCHITECTURE_PROJECTS } from './software-architecture';
import { STUDIO_MOBILE_ENGINEERING_PROJECTS } from './mobile-engineering';
import { STUDIO_FRONTEND_ENGINEERING_PROJECTS } from './frontend-engineering';
import { STUDIO_BACKEND_ENGINEERING_PROJECTS } from './backend-engineering';
import { STUDIO_MATHEMATICS_ENGINEERING_PROJECTS } from './mathematics-engineering';
import { STUDIO_EMBEDDED_ENGINEERING_PROJECTS } from './embedded-engineering';
import { STUDIO_GAME_ENGINEERING_PROJECTS } from './game-engineering';
import { STUDIO_ROBOTICS_ENGINEERING_PROJECTS } from './robotics-engineering';
import { STUDIO_PRACTICE_PROJECTS } from './practices';

export const STUDIO_PROJECTS: StudioProject[] = [
  ...STUDIO_BEGINNER_PROJECTS,
  ...STUDIO_INTERMEDIATE_PROJECTS,
  ...STUDIO_ADVANCED_PROJECTS,
  ...STUDIO_PRACTICE_PROJECTS,
  ...STUDIO_DATA_ENGINEERING_PROJECTS,
  ...STUDIO_AI_ENGINEERING_PROJECTS,
  ...STUDIO_CLOUD_NATIVE_PROJECTS,
  ...STUDIO_SECURITY_ENGINEERING_PROJECTS,
  ...STUDIO_NETWORKING_ENGINEERING_PROJECTS,
  ...STUDIO_OPERATING_SYSTEMS_PROJECTS,
  ...STUDIO_DATABASE_ENGINEERING_PROJECTS,
  ...STUDIO_LANGUAGE_ENGINEERING_PROJECTS,
  ...STUDIO_ALGORITHM_ENGINEERING_PROJECTS,
  ...STUDIO_HARDWARE_ENGINEERING_PROJECTS,
  ...STUDIO_DISTRIBUTED_ENGINEERING_PROJECTS,
  ...STUDIO_TESTING_ENGINEERING_PROJECTS,
  ...STUDIO_SOFTWARE_ARCHITECTURE_PROJECTS,
  ...STUDIO_MOBILE_ENGINEERING_PROJECTS,
  ...STUDIO_FRONTEND_ENGINEERING_PROJECTS,
  ...STUDIO_BACKEND_ENGINEERING_PROJECTS,
  ...STUDIO_MATHEMATICS_ENGINEERING_PROJECTS,
  ...STUDIO_EMBEDDED_ENGINEERING_PROJECTS,
  ...STUDIO_GAME_ENGINEERING_PROJECTS,
  ...STUDIO_ROBOTICS_ENGINEERING_PROJECTS,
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
