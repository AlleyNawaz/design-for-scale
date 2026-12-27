export interface ArchitectureChallenge {
  id: string;
  title: string;
  prompt: string;
  options: Array<{ id: string; label: string }>;
  correctOptionId: string;
  acceptedAlternatives?: string[];
  explanation: string;
  lessonId: string;
  labId?: string;
}

export const ARCHITECTURE_CHALLENGES: ArchitectureChallenge[] = [
  {
    id: 'db-load-cause',
    title: 'High database load',
    prompt:
      'A read-heavy service has rising database CPU. Cache hit ratio fell from 90% to 40% after a deploy that shortened TTL from 10 minutes to 5 seconds. Indexes were not changed. What is the most likely cause?',
    options: [
      { id: 'index', label: 'Missing indexes' },
      { id: 'writes', label: 'Excessive writes' },
      { id: 'cache', label: 'Poor cache behavior after the TTL change' },
      { id: 'pool', label: 'Connection pool limits' },
      { id: 'query', label: 'A newly inefficient query pattern' },
    ],
    correctOptionId: 'cache',
    explanation:
      'The prompt says indexes and query shape did not change, and the workload is read-heavy. A much shorter TTL increases misses and sends more reads to the database. Connection pool limits would show waiting, not necessarily CPU. Write volume is not the stated change.',
    lessonId: 'LES-074',
    labId: 'caching',
  },
  {
    id: 'replica-writes',
    title: 'Replicas and write capacity',
    prompt: 'A primary database is saturated on writes. An engineer adds two read replicas. What happens to write capacity?',
    options: [
      { id: 'up', label: 'Write capacity roughly triples' },
      { id: 'same', label: 'Write capacity stays on the primary' },
      { id: 'down', label: 'Replicas always double write throughput' },
    ],
    correctOptionId: 'same',
    acceptedAlternatives: ['same'],
    explanation:
      'Replicas apply the primary write stream and can serve reads. Writes still go to the primary unless the data is sharded or the write path is redesigned.',
    lessonId: 'LES-090',
    labId: 'quorum-cap',
  },
  {
    id: 'retry-storm',
    title: 'Retries during an outage',
    prompt:
      'A dependency is timing out. Every client retries immediately three times. Latency and error rate both rise. What is the better first change?',
    options: [
      { id: 'more', label: 'Increase retries to ten' },
      { id: 'bound', label: 'Bound retries, add backoff and jitter, and fail fast with a timeout' },
      { id: 'ignore', label: 'Remove timeouts so requests can wait longer' },
    ],
    correctOptionId: 'bound',
    explanation:
      'Immediate retries multiply load on a sick dependency. Timeouts, a small retry budget, backoff, and jitter reduce the storm. Removing timeouts makes the pile-up worse.',
    lessonId: 'LES-110',
  },
  {
    id: 'public-db',
    title: 'Public database path',
    prompt: 'A browser client has a SQL connection drawn directly to the primary database. What is the main design problem?',
    options: [
      { id: 'latency', label: 'SQL is always slower than HTTPS' },
      { id: 'trust', label: 'The database is on a public trust boundary with no application authorization tier' },
      { id: 'replica', label: 'The design needs more read replicas first' },
    ],
    correctOptionId: 'trust',
    explanation:
      'Browsers are untrusted. A public SQL path bypasses authentication, authorization, and network isolation. Latency is not the primary issue.',
    lessonId: 'LES-085',
  },
];

export function scoreChallenge(
  challenge: ArchitectureChallenge,
  optionId: string,
): { correct: boolean; explanation: string } {
  const correct =
    optionId === challenge.correctOptionId ||
    Boolean(challenge.acceptedAlternatives?.includes(optionId));
  return { correct, explanation: challenge.explanation };
}
