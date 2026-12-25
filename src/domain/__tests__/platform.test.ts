import { describe, expect, it } from 'vitest';
import { CASE_STUDIES } from '@/data/curriculum/case-studies';
import { CURRICULUM_DOMAINS } from '@/data/curriculum/domains';
import { ALL_LESSONS } from '@/data/curriculum/lessons';
import { PRESET_BLUEPRINTS } from '@/domain/presets';
import { analyzeTopology, computeCapacity } from '@/domain/engine';
import { evaluateCaseStudy } from '@/domain/evaluator';
import { searchPlatform } from '@/domain/search';
import { localCurriculumAssistant } from '@/domain/assistant';

describe('curriculum integrity', () => {
  it('ensures every published domain topic resolves to an authored 13-part lesson', () => {
    const lessonIds = new Set(ALL_LESSONS.map((l) => l.id));
    for (const domain of CURRICULUM_DOMAINS) {
      for (const mod of domain.modules) {
        for (const topic of mod.topics) {
          if (topic.status === 'published') {
            expect(topic.lessonId).toBeTruthy();
            expect(lessonIds.has(topic.lessonId!)).toBe(true);
          }
        }
      }
    }
  });

  it('every authored lesson contains quiz questions, failure scenarios, and references', () => {
    for (const lesson of ALL_LESSONS) {
      expect(lesson.quiz.length).toBeGreaterThanOrEqual(1);
      expect(lesson.failureScenarios.length).toBeGreaterThanOrEqual(1);
      expect(lesson.references.length).toBeGreaterThanOrEqual(1);
      expect(lesson.internalWorking.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('searchPlatform', () => {
  it('finds Redis caching content across lessons, labs, and resources', () => {
    const results = searchPlatform('Redis');
    expect(results.length).toBeGreaterThanOrEqual(2);
    expect(results.some((r) => r.kind === 'lesson' && r.targetId === 'caching-eviction-stampedes')).toBe(true);
  });

  it('supports lightweight typo tolerance for 4+ char terms', () => {
    const missingChar = searchPlatform('qorum');
    expect(missingChar.some((r) => r.targetId === 'replication-quorums-cap')).toBe(true);

    const transposed = searchPlatform('redsi');
    expect(transposed.some((r) => r.targetId === 'caching-eviction-stampedes')).toBe(true);
  });
});

describe('evaluateCaseStudy', () => {
  it('flags the intentional SPOF in the Multi-Tenant SaaS preset', () => {
    const cs = CASE_STUDIES.find((c) => c.id === 'cs-saas-api')!;
    const bp = PRESET_BLUEPRINTS.find((b) => b.id === 'saas-api')!;
    const cap = computeCapacity(bp.capacity, bp.targetSla, bp.nodes);
    const analysis = analyzeTopology(bp, cap);
    const ev = evaluateCaseStudy(cs, bp, analysis);

    const spofItem = ev.items.find((i) => i.id === 'no-spof')!;
    expect(spofItem.passed).toBe(false);
  });
});

describe('localCurriculumAssistant', () => {
  it('returns grounded citations and weak-topic review advice without fabricating sources', () => {
    const reply = localCurriculumAssistant.answer({
      question: 'Explain cache stampede',
      mode: 'technical',
    });
    expect(reply.citations.length).toBeGreaterThanOrEqual(1);
    expect(reply.sourceLabel).toBe('Verified local curriculum index');

    const reviewReply = localCurriculumAssistant.answer({
      question: 'What should I review next?',
      mode: 'practice',
      weakLessonIds: ['btree-lsm-indexes'],
    });
    expect(reviewReply.citations[0]?.lessonId).toBe('btree-lsm-indexes');
  });
});
