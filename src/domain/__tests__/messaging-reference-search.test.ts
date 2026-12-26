import { describe, expect, it } from 'vitest';
import { MESSAGING_CASE_STUDIES_18, MESSAGING_CONCEPTS, MESSAGING_GLOSSARY } from '@/data/messaging/reference';
import { searchPlatform } from '@/domain/search';

describe('Step 11 messaging reference, glossary, and search', () => {
  it('exposes 45 concepts, 18 hypothetical case studies, and 45 glossary entries', () => {
    expect(MESSAGING_CONCEPTS.length).toBe(45);
    expect(MESSAGING_CASE_STUDIES_18.length).toBe(18);
    expect(MESSAGING_GLOSSARY.length).toBe(45);
    expect(MESSAGING_CASE_STUDIES_18.every((c) => c.scenarioType === 'hypothetical')).toBe(true);
    expect(new Set(MESSAGING_CONCEPTS.map((c) => c.id)).size).toBe(45);
    expect(new Set(MESSAGING_GLOSSARY.map((g) => g.term.toLowerCase())).size).toBe(45);
  });

  it('indexes synonyms, concepts, case studies, and glossary in search', () => {
    expect(searchPlatform('task queue').some((r) => r.kind === 'concept')).toBe(true);
    expect(searchPlatform('processing backlog').some((r) => r.kind === 'concept')).toBe(true);
    expect(searchPlatform('event-based persistence').some((r) => r.kind === 'concept')).toBe(true);
    expect(searchPlatform('Schema Registry').some((r) => r.kind === 'glossary')).toBe(true);
  });
});
