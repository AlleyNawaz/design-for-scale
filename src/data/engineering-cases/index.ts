import { DOCUMENTED_INCIDENT_CASES } from './documented-incidents';
import { DOCUMENTED_SYSTEM_CASES } from './documented-systems';
import { HYPOTHETICAL_CASES, UNPUBLISHED_DRAFT_CASE } from './hypothetical';
import { isPublicCase, type EngineeringCaseStudy } from '@/domain/engineering-case';

export const ENGINEERING_CASE_STUDIES: EngineeringCaseStudy[] = [
  ...DOCUMENTED_INCIDENT_CASES,
  ...DOCUMENTED_SYSTEM_CASES,
  ...HYPOTHETICAL_CASES,
  UNPUBLISHED_DRAFT_CASE,
];

export const PUBLISHED_ENGINEERING_CASES: EngineeringCaseStudy[] =
  ENGINEERING_CASE_STUDIES.filter(isPublicCase);

export function getEngineeringCase(id: string): EngineeringCaseStudy | undefined {
  return ENGINEERING_CASE_STUDIES.find((study) => study.id === id);
}

export function getPublishedEngineeringCase(id: string): EngineeringCaseStudy | undefined {
  const study = getEngineeringCase(id);
  return study && isPublicCase(study) ? study : undefined;
}

export function isEngineeringCaseId(id: string | null | undefined): boolean {
  return Boolean(id && id.startsWith('ecs-'));
}
