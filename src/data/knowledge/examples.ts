import type { CardFormat } from '@/domain/knowledge/types';

export interface OfficialExampleCard {
  id: string;
  format: CardFormat;
  prompt: string;
  answer: string;
  explanation: string;
  topic: string;
}

export const OFFICIAL_EXAMPLE_CARDS: OfficialExampleCard[] = [
  {
    id: 'ex-card-index',
    format: 'definition',
    prompt: 'What problem does database indexing solve?',
    answer:
      'An index helps a database locate records without scanning every row. Indexes also add storage cost and can slow writes.',
    explanation: 'Use an index when a query repeatedly filters or joins on the same columns. Measure the write cost.',
    topic: 'databases',
  },
  {
    id: 'ex-card-scaling',
    format: 'compare',
    prompt: 'What is the difference between horizontal and vertical scaling?',
    answer:
      'Vertical scaling increases the resources of one machine. Horizontal scaling adds more machines or instances.',
    explanation: 'Vertical scaling is simpler until the machine limit. Horizontal scaling needs partitioning, coordination, and failure handling.',
    topic: 'scalability',
  },
];

export const SUGGESTED_COLLECTIONS = [
  'Database Fundamentals',
  'Distributed Systems',
  'System Design Interview Preparation',
  'Backend Engineering',
  'Important Code Examples',
  'Concepts I Need to Revise',
  'Production Engineering',
  'Project Research',
] as const;
