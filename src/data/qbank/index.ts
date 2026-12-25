import type { QBankQuestion, QBankSubject } from '@/domain/qbank-schema';

/**
 * Lazy-loaded per-subject shards so growing from 69 to 10,000+ questions
 * never bloats the initial browser bundle.
 */
export const QBANK_SHARD_LOADERS: Record<QBankSubject, () => Promise<QBankQuestion[]>> = {
  'cs-architecture': () => import('./shards/cs-architecture').then((m) => m.CS_ARCHITECTURE_QUESTIONS),
  'operating-systems': () => import('./shards/operating-systems').then((m) => m.OPERATING_SYSTEMS_QUESTIONS),
  dsa: () => import('./shards/dsa').then((m) => m.DSA_QUESTIONS),
  'programming-languages': () => import('./shards/programming-languages').then((m) => m.PROGRAMMING_LANGUAGES_QUESTIONS),
  oop: () => import('./shards/oop').then((m) => m.OOP_QUESTIONS),
  'software-design-patterns': () => import('./shards/software-design-patterns').then((m) => m.DESIGN_PATTERNS_QUESTIONS),
  'dbms-sql': () => import('./shards/dbms-sql').then((m) => m.DBMS_SQL_QUESTIONS),
  'computer-networking': () => import('./shards/computer-networking').then((m) => m.COMPUTER_NETWORKING_QUESTIONS),
  'web-backend': () => import('./shards/web-backend').then((m) => m.WEB_BACKEND_QUESTIONS),
  'api-design': () => import('./shards/api-design').then((m) => m.API_DESIGN_QUESTIONS),
  'distributed-systems': () => import('./shards/distributed-systems').then((m) => m.DISTRIBUTED_SYSTEMS_QUESTIONS),
  'high-level-design': () => import('./shards/high-level-design').then((m) => m.HIGH_LEVEL_DESIGN_QUESTIONS),
  'low-level-design': () => import('./shards/low-level-design').then((m) => m.LOW_LEVEL_DESIGN_QUESTIONS),
  'cloud-devops': () => import('./shards/cloud-devops').then((m) => m.CLOUD_DEVOPS_QUESTIONS),
  security: () => import('./shards/security').then((m) => m.SECURITY_QUESTIONS),
  'data-engineering': () => import('./shards/data-engineering').then((m) => m.DATA_ENGINEERING_QUESTIONS),
  'ai-ml-systems': () => import('./shards/ai-ml-systems').then((m) => m.AI_ML_SYSTEMS_QUESTIONS),
  sre: () => import('./shards/sre').then((m) => m.SRE_QUESTIONS),
  'behavioral-leadership': () => import('./shards/behavioral-leadership').then((m) => m.BEHAVIORAL_LEADERSHIP_QUESTIONS),
};

export async function loadQBankSubject(subject: QBankSubject): Promise<QBankQuestion[]> {
  return QBANK_SHARD_LOADERS[subject]();
}

export async function loadAllQBankQuestions(): Promise<QBankQuestion[]> {
  const entries = await Promise.all(
    Object.values(QBANK_SHARD_LOADERS).map((loader) => loader()),
  );
  return entries.flat();
}
