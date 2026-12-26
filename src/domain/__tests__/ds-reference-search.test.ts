import { describe, expect, it } from 'vitest';
import { DS_CASE_STUDIES_15, DS_CONCEPT_DEEP_DIVES, DS_GLOSSARY } from '@/data/distributed-systems/reference';
import { searchPlatform } from '@/domain/search';

describe('Step 10 distributed systems reference, glossary, and search', () => {
  it('exposes all 40 concepts, 15 hypothetical case studies, and 40 glossary entries', () => {
    expect(DS_CONCEPT_DEEP_DIVES.length).toBe(40);
    expect(DS_CASE_STUDIES_15.length).toBe(15);
    expect(DS_GLOSSARY.length).toBe(40);
    expect(DS_CASE_STUDIES_15.every((c) => c.scenarioType === 'hypothetical')).toBe(true);
    expect(new Set(DS_CONCEPT_DEEP_DIVES.map((c) => c.id)).size).toBe(40);
    expect(new Set(DS_GLOSSARY.map((g) => g.term.toLowerCase())).size).toBe(40);
  });

  it('indexes synonyms, concepts, case studies, and glossary in global search', () => {
    expect(searchPlatform('raft election').some((r) => r.kind === 'concept')).toBe(true);
    expect(searchPlatform('fencing token').some((r) => r.kind === 'glossary')).toBe(true);
    expect(searchPlatform('Duplicate Payment').some((r) => r.kind === 'case-study')).toBe(true);
  });
});
