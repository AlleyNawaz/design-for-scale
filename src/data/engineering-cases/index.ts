import { DOCUMENTED_INCIDENT_CASES } from './documented-incidents';
import { DOCUMENTED_SYSTEM_CASES } from './documented-systems';
import { DATA_ENGINEERING_CASES } from './data-engineering';
import { AI_ENGINEERING_CASES } from './ai-engineering';
import { CLOUD_NATIVE_CASES } from './cloud-native';
import { SECURITY_ENGINEERING_CASES } from './security-engineering';
import { NETWORKING_ENGINEERING_CASES } from './networking-engineering';
import { NETWORKING_PROTOCOL_CASES } from './networking-protocols';
import { OPERATING_SYSTEMS_CASES } from './operating-systems';
import { DATABASE_ENGINEERING_CASES } from './database-engineering';
import { LANGUAGE_ENGINEERING_CASES } from './language-engineering';
import { ALGORITHM_ENGINEERING_CASES } from './algorithm-engineering';
import { HARDWARE_ENGINEERING_CASES } from './hardware-engineering';
import { DISTRIBUTED_ENGINEERING_CASES } from './distributed-engineering';
import { TESTING_ENGINEERING_CASES } from './testing-engineering';
import { SOFTWARE_ARCHITECTURE_CASES } from './software-architecture';
import { MOBILE_ENGINEERING_CASES } from './mobile-engineering';
import { FRONTEND_ENGINEERING_CASES } from './frontend-engineering';
import { BACKEND_ENGINEERING_CASES } from './backend-engineering';
import { MATHEMATICS_ENGINEERING_CASES } from './mathematics-engineering';
import { EMBEDDED_ENGINEERING_CASES } from './embedded-engineering';
import { GAME_ENGINEERING_CASES } from './game-engineering';
import { ROBOTICS_ENGINEERING_CASES } from './robotics-engineering';
import { HYPOTHETICAL_CASES, UNPUBLISHED_DRAFT_CASE } from './hypothetical';
import { isPublicCase, type EngineeringCaseStudy } from '@/domain/engineering-case';

export const ENGINEERING_CASE_STUDIES: EngineeringCaseStudy[] = [
  ...DOCUMENTED_INCIDENT_CASES,
  ...DOCUMENTED_SYSTEM_CASES,
  ...HYPOTHETICAL_CASES,
  ...DATA_ENGINEERING_CASES,
  ...AI_ENGINEERING_CASES,
  ...CLOUD_NATIVE_CASES,
  ...SECURITY_ENGINEERING_CASES,
  ...NETWORKING_ENGINEERING_CASES,
  ...NETWORKING_PROTOCOL_CASES,
  ...OPERATING_SYSTEMS_CASES,
  ...DATABASE_ENGINEERING_CASES,
  ...LANGUAGE_ENGINEERING_CASES,
  ...ALGORITHM_ENGINEERING_CASES,
  ...HARDWARE_ENGINEERING_CASES,
  ...DISTRIBUTED_ENGINEERING_CASES,
  ...TESTING_ENGINEERING_CASES,
  ...SOFTWARE_ARCHITECTURE_CASES,
  ...MOBILE_ENGINEERING_CASES,
  ...FRONTEND_ENGINEERING_CASES,
  ...BACKEND_ENGINEERING_CASES,
  ...MATHEMATICS_ENGINEERING_CASES,
  ...EMBEDDED_ENGINEERING_CASES,
  ...GAME_ENGINEERING_CASES,
  ...ROBOTICS_ENGINEERING_CASES,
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
