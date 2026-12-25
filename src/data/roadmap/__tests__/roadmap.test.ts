import { describe, expect, it } from 'vitest';
import {
  ALL_ROADMAP_SECTIONS,
  ALL_ROADMAP_TOPICS,
} from '@/data/roadmap';
import {
  CASE_STUDY_CATALOG_40,
  EIGHT_STEP_FRAMEWORK,
  INTERVIEW_LEVEL_TRACKS,
  MASTER_TRACKER_GROUPS,
  MASTERY_LEVELS,
  ROADMAP_RESOURCES_PART24,
  SENIOR_ARCHITECT_QUESTIONS,
  TECH_ECOSYSTEM,
} from '@/data/roadmap/sections-part3';
import { searchPlatform } from '@/domain/search';

describe('27-section roadmap completeness', () => {
  it('preserves all 27 sections in order with unique IDs', () => {
    expect(ALL_ROADMAP_SECTIONS).toHaveLength(27);
    const numbers = ALL_ROADMAP_SECTIONS.map((s) => s.number);
    expect(numbers).toEqual(Array.from({ length: 27 }, (_, i) => i + 1));

    const ids = new Set(ALL_ROADMAP_SECTIONS.map((s) => s.id));
    expect(ids.size).toBe(27);
  });

  it('indexes hundreds of individual topics with unique IDs', () => {
    expect(ALL_ROADMAP_TOPICS.length).toBeGreaterThan(700);
    const topicIds = new Set(ALL_ROADMAP_TOPICS.map((t) => t.id));
    expect(topicIds.size).toBe(ALL_ROADMAP_TOPICS.length);
  });

  it('preserves all 40 system design case studies', () => {
    expect(CASE_STUDY_CATALOG_40).toHaveLength(40);
    expect(CASE_STUDY_CATALOG_40[0].title).toContain('URL Shortener');
    expect(CASE_STUDY_CATALOG_40[39].title).toContain('Multiplayer Gaming');
  });

  it('preserves exact 8-group / 47-item master progress tracker', () => {
    expect(MASTER_TRACKER_GROUPS).toHaveLength(8);
    const total = MASTER_TRACKER_GROUPS.reduce((sum, g) => sum + g.items.length, 0);
    expect(total).toBe(47);
  });

  it('preserves 8-step framework, behavioral/senior questions, ecosystem, tracks, mastery, and resources', () => {
    expect(EIGHT_STEP_FRAMEWORK).toHaveLength(8);
    const s27 = ALL_ROADMAP_SECTIONS.find((s) => s.number === 27)!;
    expect(s27.interviewQuestions).toHaveLength(15);
    expect(SENIOR_ARCHITECT_QUESTIONS).toHaveLength(9);
    expect(TECH_ECOSYSTEM).toHaveLength(16);
    expect(INTERVIEW_LEVEL_TRACKS).toHaveLength(4);
    expect(MASTERY_LEVELS).toHaveLength(3);
    expect(ROADMAP_RESOURCES_PART24).toHaveLength(13);
  });

  it('makes deep roadmap topics discoverable via global search', () => {
    expect(searchPlatform('H3 Indexing').some((r) => r.kind === 'topic')).toBe(true);
    expect(searchPlatform('Strangler Fig').some((r) => r.kind === 'topic')).toBe(true);
    expect(searchPlatform('Stock Trading').some((r) => r.kind === 'case-study')).toBe(true);
  });
});
