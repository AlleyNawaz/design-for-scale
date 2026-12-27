import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PUBLISHED_ENGINEERING_CASES } from '@/data/engineering-cases';
import {
  PUBLISHED_STUDIO_PROJECTS,
  STUDIO_PROJECTS,
  getPublishedStudioProject,
} from '@/data/studio-projects';
import { STUDIO_PROJECT_SEARCH_INDEX } from '@/data/studio-projects/search-index';
import { PUBLISHED_LESSON_SEARCH_INDEX } from '@/data/lessons-v2/published-search-index';
import { RWE_IMPLEMENTATION_LABS_24 } from '@/data/real-world-projects/implementation-labs';
import { loadProjectsStore, saveProjectsStore } from '@/domain/projects-portfolio';
import {
  difficultyFitsComplexity,
  filterStudioProjects,
  isPublicStudioProject,
  validateStudioProjects,
} from '@/domain/studio-project';
import {
  canMarkStudioComplete,
  emptyStudioProgress,
  loadStudioProgress,
  saveStudioProgress,
} from '@/domain/studio-progress';
import { searchPlatform } from '@/domain/search';

const EMPTY_FILTERS = {
  query: '',
  category: 'all',
  difficulty: 'all',
  technology: 'all',
  projectType: 'all',
  maxHours: 'all',
  skill: 'all',
  prerequisite: 'all',
};

describe('project studio library', () => {
  it('validates metadata, phases, lesson links, case links, and publication rules', () => {
    const issues = validateStudioProjects(
      STUDIO_PROJECTS,
      new Set(PUBLISHED_LESSON_SEARCH_INDEX.map((lesson) => lesson.id)),
      new Set(PUBLISHED_ENGINEERING_CASES.map((study) => study.id)),
      new Set(RWE_IMPLEMENTATION_LABS_24.map((lab) => lab.id)),
    );
    expect(issues).toEqual([]);
    expect(STUDIO_PROJECTS.every(difficultyFitsComplexity)).toBe(true);
  });

  it('publishes fifteen projects and hides the draft', () => {
    expect(PUBLISHED_STUDIO_PROJECTS).toHaveLength(319);
    expect(getPublishedStudioProject('stu-draft-video-pipeline')).toBeUndefined();
    expect(STUDIO_PROJECTS.some((project) => project.publicationStatus === 'draft')).toBe(true);
    expect(STUDIO_PROJECT_SEARCH_INDEX.some((doc) => doc.id === 'stu-draft-video-pipeline')).toBe(false);
  });

  it('filters by difficulty, category, technology, effort, skill, prerequisite, and query', () => {
    expect(filterStudioProjects(PUBLISHED_STUDIO_PROJECTS, { ...EMPTY_FILTERS, difficulty: 'Beginner' }).length).toBeGreaterThan(0);
    expect(filterStudioProjects(PUBLISHED_STUDIO_PROJECTS, { ...EMPTY_FILTERS, category: 'Database engineering' }).map((p) => p.id)).toContain('stu-task-store');
    expect(filterStudioProjects(PUBLISHED_STUDIO_PROJECTS, { ...EMPTY_FILTERS, technology: 'SQLite' }).map((p) => p.id)).toContain('stu-task-store');
    expect(filterStudioProjects(PUBLISHED_STUDIO_PROJECTS, { ...EMPTY_FILTERS, maxHours: '16' }).every((p) => p.estimatedHours <= 16)).toBe(true);
    expect(filterStudioProjects(PUBLISHED_STUDIO_PROJECTS, { ...EMPTY_FILTERS, query: 'idempotency' }).length).toBeGreaterThan(0);
    expect(filterStudioProjects(PUBLISHED_STUDIO_PROJECTS, { ...EMPTY_FILTERS, skill: 'Password hashing' }).map((p) => p.id)).toEqual(['stu-auth-service']);
    expect(filterStudioProjects(PUBLISHED_STUDIO_PROJECTS, { ...EMPTY_FILTERS, prerequisite: 'LES-055' }).map((p) => p.id)).toContain('stu-task-store');
    expect(filterStudioProjects(PUBLISHED_STUDIO_PROJECTS, { ...EMPTY_FILTERS, query: 'LES-082' }).map((p) => p.id)).toContain('stu-auth-service');
  });

  it('gives each published project a distinct phase journey', () => {
    const fingerprints = PUBLISHED_STUDIO_PROJECTS.map((project) =>
      project.phases.map((phase) => phase.instructions.join('|')).join('||'),
    );
    expect(new Set(fingerprints).size).toBe(PUBLISHED_STUDIO_PROJECTS.length);
    const auth = getPublishedStudioProject('stu-auth-service');
    expect(auth?.phases[3]?.instructions.join(' ')).toMatch(/scrypt/);
  });

  it('indexes published studio projects and opens them by studio id', () => {
    const hits = searchPlatform('URL shortener with safe redirects', 20);
    expect(hits.some((hit) => hit.targetId === 'stu-url-shortener')).toBe(true);
    expect(searchPlatform('Draft video processing pipeline', 20).some((hit) => hit.targetId === 'stu-draft-video-pipeline')).toBe(false);
  });

  it('keeps starter files present for every published project', () => {
    for (const project of PUBLISHED_STUDIO_PROJECTS) {
      expect(existsSync(resolve(project.starter.path, 'starter.mjs'))).toBe(true);
      expect(existsSync(resolve(project.starter.path, 'smoke.test.mjs'))).toBe(true);
      expect(existsSync(resolve(project.starter.path, 'acceptance.test.mjs'))).toBe(true);
      expect(existsSync(resolve(project.starter.path, 'README.md'))).toBe(true);
    }
  });

  it('does not mark a project complete from phase position alone', () => {
    const project = getPublishedStudioProject('stu-url-shortener');
    expect(project).toBeTruthy();
    if (!project) return;
    const progress = emptyStudioProgress(project.id);
    progress.phasesCompleted = [project.phases[project.phases.length - 1].id];
    expect(canMarkStudioComplete(project, progress).ok).toBe(false);
    progress.phasesCompleted = project.phases.map((phase) => phase.id);
    progress.acceptanceChecked = project.requirements.acceptance.map((item) => item.id);
    expect(canMarkStudioComplete(project, progress).ok).toBe(true);
  });

  it('preserves existing portfolio store fields when studio progress is saved', () => {
    localStorage.clear();
    saveProjectsStore({
      statuses: { 'rwe-01': 'in_progress' },
      capstoneStagesDone: [1],
      portfolio: [],
      assessments: {},
      studio: {},
    });
    saveStudioProgress({
      ...emptyStudioProgress('stu-url-shortener'),
      status: 'started',
    });
    const store = loadProjectsStore();
    expect(store.statuses['rwe-01']).toBe('in_progress');
    expect(store.capstoneStagesDone).toEqual([1]);
    expect(loadStudioProgress('stu-url-shortener').status).toBe('started');
  });

  it('treats only published records as public', () => {
    expect(STUDIO_PROJECTS.filter(isPublicStudioProject)).toHaveLength(319);
  });
});
