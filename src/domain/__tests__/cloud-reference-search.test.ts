import { describe, expect, it } from 'vitest';
import {
  CLOUD_CASE_STUDIES_20,
  CLOUD_CERT_PATHS,
  CLOUD_CONCEPTS_35,
  CLOUD_GLOSSARY_53,
  MULTI_CLOUD_MAPPINGS_26,
} from '@/data/cloud/reference';
import { searchPlatform } from '@/domain/search';

describe('Step 12 cloud reference, multi-cloud, certs, glossary, and search', () => {
  it('exposes complete cloud reference counts with honest hypothetical labels', () => {
    expect(CLOUD_CONCEPTS_35.length).toBe(35);
    expect(CLOUD_CASE_STUDIES_20.length).toBe(20);
    expect(CLOUD_GLOSSARY_53.length).toBe(53);
    expect(MULTI_CLOUD_MAPPINGS_26.length).toBeGreaterThanOrEqual(16);
    expect(CLOUD_CERT_PATHS.length).toBe(10);
    expect(CLOUD_CASE_STUDIES_20.every((c) => c.scenarioType === 'hypothetical')).toBe(true);
    expect(new Set(CLOUD_CONCEPTS_35.map((c) => c.id)).size).toBe(35);
    expect(new Set(CLOUD_GLOSSARY_53.map((g) => g.term.toLowerCase())).size).toBe(53);
  });

  it('indexes cloud aliases, concepts, cases, certs, and glossary in search', () => {
    expect(searchPlatform('vnet').some((r) => r.kind === 'concept')).toBe(true);
    expect(searchPlatform('blob storage').some((r) => r.kind === 'concept')).toBe(true);
    expect(searchPlatform('Landing Zone').some((r) => r.kind === 'glossary' || r.kind === 'case-study')).toBe(true);
    expect(searchPlatform('Solutions Architect').some((r) => r.kind === 'resource')).toBe(true);
  });
});
