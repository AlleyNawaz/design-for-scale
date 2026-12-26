import { PUBLISHED_ENGINEERING_CASES } from './index';

export interface EngineeringCaseSearchDoc {
  id: string;
  title: string;
  shortDescription: string;
  domain: string;
  architectureType: string;
  organization: string;
  concepts: string;
}

export const ENGINEERING_CASE_SEARCH_INDEX: EngineeringCaseSearchDoc[] = PUBLISHED_ENGINEERING_CASES.map(
  (study) => ({
    id: study.id,
    title: study.title,
    shortDescription: study.shortDescription,
    domain: study.domain,
    architectureType: study.architectureType,
    organization: study.organization ?? 'Hypothetical',
    concepts: study.technicalConcepts.join(' '),
  }),
);
