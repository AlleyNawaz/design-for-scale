import { PUBLISHED_STUDIO_PROJECTS } from './index';

export interface StudioProjectSearchDoc {
  id: string;
  title: string;
  shortDescription: string;
  category: string;
  difficulty: string;
  technologies: string;
  objectives: string;
}

export const STUDIO_PROJECT_SEARCH_INDEX: StudioProjectSearchDoc[] = PUBLISHED_STUDIO_PROJECTS.map((project) => ({
  id: project.id,
  title: project.title,
  shortDescription: project.shortDescription,
  category: project.category,
  difficulty: project.difficulty,
  technologies: project.technologies.join(' '),
  objectives: project.learningObjectives.join(' '),
}));
