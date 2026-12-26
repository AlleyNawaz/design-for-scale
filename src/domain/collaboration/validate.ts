import {
  COLLABORATION_ACTIVITIES,
  COLLABORATION_GROUPS,
  COLLABORATION_KNOWLEDGE,
  COLLABORATION_REVIEW_FIXTURE,
  COLLABORATION_WORKFLOWS,
} from '@/data/collaboration';
import { STRUCTURED_LESSON_IDS } from '@/data/lessons-v2';
import { getPublishedStudioProject } from '@/data/studio-projects';

const DASH = /[\u2013\u2014]/;

export function validateCollaborationCatalog(): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();

  const remember = (id: string) => {
    if (seen.has(id)) errors.push(`duplicate id ${id}`);
    seen.add(id);
  };

  for (const group of COLLABORATION_GROUPS) {
    remember(group.id);
    if (DASH.test(group.title) || DASH.test(group.description)) errors.push(`${group.id} contains a dash character`);
    if (group.objectives.length < 2) errors.push(`${group.id} needs objectives`);
    for (const lessonId of group.lessonIds) {
      if (!STRUCTURED_LESSON_IDS.includes(lessonId)) errors.push(`${group.id} references unpublished or unknown ${lessonId}`);
    }
    for (const projectId of group.projectIds) {
      if (!getPublishedStudioProject(projectId)) errors.push(`${group.id} references unpublished or unknown ${projectId}`);
    }
  }

  for (const activity of COLLABORATION_ACTIVITIES) {
    remember(activity.id);
    if (activity.instructions.length < 2 || activity.outcomes.length < 2) {
      errors.push(`${activity.id} needs instructions and outcomes`);
    }
    if (activity.minChars < 40) errors.push(`${activity.id} minChars is too small`);
  }

  for (const workflow of COLLABORATION_WORKFLOWS) {
    remember(workflow.id);
    if (workflow.practices.length < 2 || workflow.failures.length < 2) {
      errors.push(`${workflow.id} needs practices and failures`);
    }
  }

  for (const note of COLLABORATION_KNOWLEDGE) {
    remember(note.id);
    if (note.reviewStatus !== 'official') errors.push(`${note.id} must stay official until community publishing exists`);
    if (note.body.length < 40) errors.push(`${note.id} body is too short`);
  }

  remember(COLLABORATION_REVIEW_FIXTURE.id);
  if (COLLABORATION_REVIEW_FIXTURE.criteria.length < 3) errors.push('review fixture needs a rubric');

  return errors;
}
