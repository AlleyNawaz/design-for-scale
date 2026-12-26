import { describe, expect, it } from 'vitest';
import { DEVOPS_CASE_STUDIES_18, DEVOPS_GLOSSARY_30 } from '@/data/devops/reference';
import { searchPlatform } from '@/domain/search';

describe('Step 13 DevOps reference, simulation cases, glossary & search', () => {
  it('exposes 18 labeled simulation cases and 30 unique DevOps terms', () => {
    expect(DEVOPS_CASE_STUDIES_18.length).toBe(18);
    expect(DEVOPS_GLOSSARY_30.length).toBe(30);
    expect(DEVOPS_CASE_STUDIES_18.every((c) => c.scenarioType === 'educational_simulation')).toBe(true);
    expect(new Set(DEVOPS_GLOSSARY_30.map((g) => g.term.toLowerCase())).size).toBe(30);
  });

  it('indexes DevOps synonyms and simulation cases inside global search', () => {
    expect(searchPlatform('opentofu').some((r) => r.kind === 'glossary')).toBe(true);
    expect(searchPlatform('backstage').some((r) => r.kind === 'glossary')).toBe(true);
    expect(searchPlatform('CoreDNS').some((r) => r.kind === 'case-study')).toBe(true);
  });
});
