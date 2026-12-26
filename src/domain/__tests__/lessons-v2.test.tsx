import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { StructuredLessonReader } from '@/components/curriculum/structured-lesson-reader';
import {
  loadAllStructuredMeta,
  loadStructuredShard,
  STRUCTURED_COURSES,
  STRUCTURED_LESSON_IDS,
} from '@/data/lessons-v2';
import { LessonV2Schema } from '@/domain/lesson-v2-schema';
import { LearningProvider } from '@/state/learning-store';

describe('Structured Lessons (v2)', () => {
  it('validates all 116 published lessons strictly against LessonV2Schema', async () => {
    const shardKeys = [
      'foundations',
      'architecture',
      'programming',
      'cs-math',
      'probability-math',
      'dsa-core',
      'dsa-advanced',
      'os-concurrency',
      'os-linux',
      'paradigms-oop',
      'design-patterns',
      'software-eng',
      'sql-foundations',
      'db-internals',
      'nosql-storage',
      'networking-core',
      'networking-app',
      'web-browser',
      'backend-services',
      'api-engineering',
      'distributed-core',
      'distributed-consensus',
      'hld-scalability',
      'lld-design',
      'cloud-multiregion',
      'sre-performance',
      'app-security',
      'architecture-ddd',
      'eng-leadership',
      'messaging-kafka',
      'containers-k8s',
      'iac-deployments',
      'infra-security',
      'data-engineering',
      'search-geo',
      'ai-ml-foundations',
      'ai-production',
    ];
    const allLessons = (
      await Promise.all(shardKeys.map((key) => loadStructuredShard(key)))
    ).flat();

    expect(allLessons).toHaveLength(135);
    expect(STRUCTURED_LESSON_IDS).toHaveLength(135);
    expect(STRUCTURED_COURSES).toHaveLength(37);

    const seen = new Set<string>();
    for (const lesson of allLessons) {
      const parsed = LessonV2Schema.safeParse(lesson);
      expect(parsed.success, `Schema failed for ${lesson.id}: ${parsed.error?.message}`).toBe(true);
      expect(seen.has(lesson.id)).toBe(false);
      seen.add(lesson.id);
      expect(lesson.status).toBe('published');
      for (const q of lesson.quiz) {
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
      }
    }

    const metas = await loadAllStructuredMeta();
    expect(metas).toHaveLength(135);
    expect(metas.reduce((s, m) => s + m.codeVerifiedCount, 0)).toBe(129);
  });

  it('renders StructuredLessonReader with diagrams, code, exercise solution, and quiz feedback', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onBack = vi.fn();
    const onLab = vi.fn();

    render(
      <LearningProvider>
        <StructuredLessonReader
          lessonId="LES-002"
          onSelectLesson={onSelect}
          onBackToCurriculum={onBack}
          onOpenLab={onLab}
        />
      </LearningProvider>,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', {
          name: /Binary, Hexadecimal, Bits, Bytes and Integer Representation/i,
        }),
      ).toBeInTheDocument();
    });

    expect(screen.getByText(/Output verified/i)).toBeInTheDocument();
    expect(screen.getByText(/Common broken pattern/i)).toBeInTheDocument();

    // Toggle worked solution
    await user.click(screen.getByRole('button', { name: /Worked solution/i }));
    expect(screen.getByText(/10101101/i)).toBeInTheDocument();

    // Answer quiz questions and submit
    await user.click(screen.getByRole('radio', { name: '0xF5' }));
    await user.click(screen.getByRole('radio', { name: '256' }));
    await user.click(screen.getByRole('radio', { name: '50 MB/s' }));
    await user.click(screen.getByRole('button', { name: /Check answers/i }));

    expect(screen.getAllByText(/Correct\./i)).toHaveLength(3);
  }, 15000);

  it('does not open unpublished case-study lessons in the structured reader', async () => {
    render(
      <LearningProvider>
        <StructuredLessonReader
          lessonId="LES-133"
          onSelectLesson={vi.fn()}
          onBackToCurriculum={vi.fn()}
          onOpenLab={vi.fn()}
        />
      </LearningProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText(/not part of the published curriculum/i)).toBeInTheDocument();
    });
  });

  it('shows published related lessons on a structured lesson', async () => {
    render(
      <LearningProvider>
        <StructuredLessonReader
          lessonId="LES-080"
          onSelectLesson={vi.fn()}
          onBackToCurriculum={vi.fn()}
          onOpenLab={vi.fn()}
        />
      </LearningProvider>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Related lessons' })).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /Open LES-098/i })).toBeInTheDocument();
  });
});
