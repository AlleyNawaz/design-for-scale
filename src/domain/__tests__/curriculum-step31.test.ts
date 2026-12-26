import { describe, expect, it } from 'vitest';
import { CURRICULUM_GLOSSARY } from '@/data/curriculum/glossary';
import {
  isPublishedStructuredLessonId,
  loadAllStructuredMeta,
  loadStructuredLessonById,
  STRUCTURED_COURSES,
  STRUCTURED_LESSON_IDS,
} from '@/data/lessons-v2';
import { PUBLISHED_LESSON_SEARCH_INDEX } from '@/data/lessons-v2/published-search-index';
import { STRUCTURED_LEARNING_PATHS, pathLessonIds, publishedLessonIds } from '@/domain/learning/catalog';
import { searchPlatform } from '@/domain/search';

describe('Step 31 curriculum relationships and discovery', () => {
  it('keeps published lesson relationships inside the published catalog', async () => {
    const published = new Set(STRUCTURED_LESSON_IDS);
    const metas = await loadAllStructuredMeta();
    expect(metas).toHaveLength(135);

    for (const course of STRUCTURED_COURSES) {
      for (const lessonId of course.lessonIds) {
        const lesson = await loadStructuredLessonById(lessonId);
        expect(lesson, lessonId).toBeTruthy();
        const refs = [
          ...lesson!.prerequisites,
          ...lesson!.relatedLessonIds,
          lesson!.nextLessonId,
          lesson!.prevLessonId,
          ...lesson!.furtherLearning.map((item) => item.lessonId),
        ].filter((id): id is string => Boolean(id));
        for (const ref of refs) {
          expect(published.has(ref), `${lessonId} -> ${ref}`).toBe(true);
        }
      }
    }
  });

  it('does not treat unpublished case-study IDs as published lessons', async () => {
    expect(isPublishedStructuredLessonId('LES-133')).toBe(false);
    expect(isPublishedStructuredLessonId('LES-157')).toBe(false);
    expect(await loadStructuredLessonById('LES-133')).toBeUndefined();
    expect(publishedLessonIds()).not.toContain('LES-133');
  });

  it('builds learning paths only from published canonical lessons', () => {
    const catalog = publishedLessonIds().map((id) => ({
      id,
      title: id,
      courseId: STRUCTURED_COURSES.find((course) => course.lessonIds.includes(id))!.courseId,
      courseTitle: 'course',
      estimatedMinutes: 30,
      prerequisites: [],
      published: true,
    }));

    expect(STRUCTURED_LEARNING_PATHS.length).toBeGreaterThanOrEqual(10);
    for (const path of STRUCTURED_LEARNING_PATHS) {
      expect(path.courseIds.every((courseId) => STRUCTURED_COURSES.some((course) => course.courseId === courseId))).toBe(true);
      const ids = pathLessonIds(path, catalog);
      expect(ids.length).toBeGreaterThan(0);
      expect(ids.every((id) => STRUCTURED_LESSON_IDS.includes(id))).toBe(true);
      expect(ids.some((id) => id === 'LES-133' || id === 'LES-157')).toBe(false);
    }
  });

  it('links every curriculum glossary term to published lessons', () => {
    expect(CURRICULUM_GLOSSARY.length).toBeGreaterThanOrEqual(20);
    for (const entry of CURRICULUM_GLOSSARY) {
      expect(entry.lessonIds.length).toBeGreaterThan(0);
      expect(entry.lessonIds.every((id) => STRUCTURED_LESSON_IDS.includes(id))).toBe(true);
    }
  });

  it('indexes published structured lessons and glossary terms without unpublished case studies', () => {
    expect(PUBLISHED_LESSON_SEARCH_INDEX).toHaveLength(135);
    const caching = searchPlatform('Caching Strategies, Eviction Policies', 20);
    expect(caching.some((item) => item.targetId === 'LES-080')).toBe(true);

    const glossary = searchPlatform('idempotency', 20);
    expect(glossary.some((item) => item.kind === 'glossary' && item.title === 'Idempotency')).toBe(true);
    expect(glossary.every((item) => item.targetId !== 'LES-133')).toBe(true);

    const unpublished = searchPlatform('LES-133', 20);
    expect(unpublished.some((item) => item.targetId === 'LES-133')).toBe(false);
  });
});
