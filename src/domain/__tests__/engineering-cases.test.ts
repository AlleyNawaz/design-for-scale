import { describe, expect, it } from 'vitest';
import { CURRICULUM_GLOSSARY } from '@/data/curriculum/glossary';
import {
  ENGINEERING_CASE_STUDIES,
  PUBLISHED_ENGINEERING_CASES,
  getPublishedEngineeringCase,
} from '@/data/engineering-cases';
import { ENGINEERING_CASE_SEARCH_INDEX } from '@/data/engineering-cases/search-index';
import { SYSTEM_DESIGN_PRACTICE_LABS } from '@/data/assessment/system-design-labs';
import { STRUCTURED_LESSON_IDS } from '@/data/lessons-v2';
import { STRUCTURED_LEARNING_PATHS } from '@/domain/learning/catalog';
import {
  filterEngineeringCases,
  isPublicCase,
  validateEngineeringCases,
} from '@/domain/engineering-case';
import { searchPlatform } from '@/domain/search';

const EMPTY_FILTERS = {
  query: '',
  domain: 'all',
  difficulty: 'all',
  architectureType: 'all',
  concept: 'all',
  organization: 'all',
  pathId: 'all',
  maxMinutes: 'all',
};

describe('engineering case study library', () => {
  it('validates metadata, sources, lesson links, and publication rules', () => {
    const issues = validateEngineeringCases(
      ENGINEERING_CASE_STUDIES,
      new Set(STRUCTURED_LESSON_IDS),
      new Set(CURRICULUM_GLOSSARY.map((entry) => entry.term)),
      new Set(STRUCTURED_LEARNING_PATHS.map((path) => path.id)),
      new Set(SYSTEM_DESIGN_PRACTICE_LABS.map((lab) => lab.id)),
    );
    expect(issues).toEqual([]);
  });

  it('keeps unpublished drafts out of the public library and search index', () => {
    expect(ENGINEERING_CASE_STUDIES.some((study) => study.id === 'ecs-draft-video-pipeline')).toBe(true);
    expect(getPublishedEngineeringCase('ecs-draft-video-pipeline')).toBeUndefined();
    expect(PUBLISHED_ENGINEERING_CASES.every(isPublicCase)).toBe(true);
    expect(ENGINEERING_CASE_SEARCH_INDEX.some((doc) => doc.id === 'ecs-draft-video-pipeline')).toBe(false);
    expect(searchPlatform('Draft video pipeline case', 40).some((hit) => hit.targetId === 'ecs-draft-video-pipeline')).toBe(
      false,
    );
  });

  it('filters published cases by domain, organization, path, and reading time', () => {
    const gitlab = filterEngineeringCases(PUBLISHED_ENGINEERING_CASES, {
      ...EMPTY_FILTERS,
      query: 'gitlab',
      domain: 'Database engineering',
      organization: 'GitLab',
    });
    expect(gitlab.map((study) => study.id)).toEqual(['ecs-gitlab-2017-database']);

    const shortReads = filterEngineeringCases(PUBLISHED_ENGINEERING_CASES, {
      ...EMPTY_FILTERS,
      maxMinutes: '16',
    });
    expect(shortReads.length).toBeGreaterThan(0);
    expect(shortReads.every((study) => study.estimatedReadingMinutes <= 16)).toBe(true);

    const none = filterEngineeringCases(PUBLISHED_ENGINEERING_CASES, {
      ...EMPTY_FILTERS,
      query: 'no-such-case-token-xyz',
    });
    expect(none).toEqual([]);
  });

  it('indexes published engineering cases for platform search', () => {
    const hits = searchPlatform('GitLab database deletion', 40);
    expect(hits.some((hit) => hit.targetId === 'ecs-gitlab-2017-database')).toBe(true);
    expect(hits.every((hit) => hit.targetId !== 'ecs-draft-video-pipeline')).toBe(true);
  });

  it('labels hypothetical cases and cites sources for documented cases', () => {
    for (const study of PUBLISHED_ENGINEERING_CASES) {
      if (study.evidenceClass === 'hypothetical_scenario') {
        expect(study.claims.some((claim) => claim.kind === 'hypothetical_example')).toBe(true);
        expect(study.title.toLowerCase()).toContain('hypothetical');
      } else {
        expect(study.sources.length).toBeGreaterThan(0);
        expect(study.claims.some((claim) => claim.kind === 'verified_public_fact')).toBe(true);
      }
      expect(study.diagrams.length).toBeGreaterThan(0);
      expect(study.relatedLessonIds.every((id) => STRUCTURED_LESSON_IDS.includes(id))).toBe(true);
    }
  });
});
