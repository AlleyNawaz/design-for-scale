import { ROADMAP_SECTIONS_PART1 } from './sections-part1';
import { ROADMAP_SECTIONS_PART2 } from './sections-part2';
import { ROADMAP_SECTIONS_PART3 } from './sections-part3';
import type { RoadmapSection, RoadmapTopic } from './types';

export const ALL_ROADMAP_SECTIONS: RoadmapSection[] = [
  ...ROADMAP_SECTIONS_PART1,
  ...ROADMAP_SECTIONS_PART2,
  ...ROADMAP_SECTIONS_PART3,
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

/** Deterministic flat index of every single topic across all 27 sections */
export const ALL_ROADMAP_TOPICS: RoadmapTopic[] = ALL_ROADMAP_SECTIONS.flatMap((section) =>
  section.subsections.flatMap((sub) =>
    sub.topics.map((title, idx) => ({
      id: `rm-${section.number}-${sub.id}-${idx}-${slugify(title)}`,
      title,
      sectionNumber: section.number,
      subsectionTitle: sub.title,
      difficulty: sub.difficulty ?? section.difficulty,
      lessonId: section.relatedLessonIds?.[0],
      labId: section.relatedLabIds?.[0],
    })),
  ),
);

export const ROADMAP_TOPIC_MAP: Record<string, RoadmapTopic> = Object.fromEntries(
  ALL_ROADMAP_TOPICS.map((t) => [t.id, t]),
);

export function getRoadmapSectionByNumber(num: number): RoadmapSection | undefined {
  return ALL_ROADMAP_SECTIONS.find((s) => s.number === num);
}

export function getTopicsForSection(sectionNumber: number): RoadmapTopic[] {
  return ALL_ROADMAP_TOPICS.filter((t) => t.sectionNumber === sectionNumber);
}
