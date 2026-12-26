export interface InterviewStage {
  step: number;
  title: string;
  targetMinutes: string;
  goals: string[];
  weakExample: string;
  averageExample: string;
  strongExample: string;
}

export const SD_INTERVIEW_STAGES_10: InterviewStage[] = [
  { step: 1, title: 'Understand the Problem', targetMinutes: '0-3 min', goals: ['Restate prompt cleanly', 'Identify primary actors', 'Exclude non-goals'], weakExample: 'Immediately starts drawing Kafka and Redis boxes.', averageExample: 'Repeats the prompt title and starts listing endpoints.', strongExample: 'Confirms core user journeys, clarifies whether group chat/video is out of scope, and aligns on MVP goals.' },
  { step: 2, title: 'Gather Requirements', targetMinutes: '3-8 min', goals: ['Top 4-5 FRs', 'Quantified NFRs', 'Constraints & privacy'], weakExample: 'Says "needs to be super fast and always up".', averageExample: 'Lists read/write features and mentions high availability.', strongExample: 'Quantifies p95 < 150 ms, 99.95% uptime, consistency per operation (strong for payments, eventual for feeds).' },
  { step: 3, title: 'Estimate Scale', targetMinutes: '8-12 min', goals: ['DAU -> avg/peak RPS', 'Read:write ratio', 'Storage & bandwidth'], weakExample: 'Guesses "10 servers should be enough".', averageExample: 'Calculates avg RPS but forgets peak multiplier or bits/bytes.', strongExample: 'Shows explicit formula (86,400 s/day), peak factor, storage replication, and ties numbers to shard/cache decisions.' },
  { step: 4, title: 'Define APIs & Data Models', targetMinutes: '12-18 min', goals: ['Core REST/gRPC contracts', 'Idempotency & cursors', 'Entities, keys, indexes'], weakExample: 'Skips API and DB schema entirely.', averageExample: 'Lists table names without keys or query access patterns.', strongExample: 'Presents clean endpoints with Idempotency-Key, cursor pagination, composite keys, and justified DB choice.' },
  { step: 5, title: 'Draw High-Level Architecture', targetMinutes: '18-26 min', goals: ['Edge -> compute -> data', 'Sync vs async paths', 'Single ownership'], weakExample: 'Unlabeled boxes with bidirectional tangled lines.', averageExample: 'Standard 3-tier sketch without caching or async paths.', strongExample: 'Clean C4-style diagram separating hot read/write paths from durable async workers and owned stores.' },
  { step: 6, title: 'Walk Through Key Workflows', targetMinutes: '26-31 min', goals: ['Write flow', 'Read flow', 'Async / failure flow'], weakExample: 'Points vaguely at arrows without tracing payloads.', averageExample: 'Traces happy-path write only.', strongExample: 'Walks payload end to end across write, read-cache-miss, async fan-out, and duplicate-retry paths.' },
  { step: 7, title: 'Identify Bottlenecks', targetMinutes: '31-35 min', goals: ['Hot keys & shards', 'DB lock contention', 'Queue lag & fan-out'], weakExample: 'Claims the design "scales infinitely".', averageExample: 'Says "we can add a load balancer".', strongExample: 'Pinpoints exact hot partitions, celebrity fan-out, cache stampede, or tail-latency fan-out limits.' },
  { step: 8, title: 'Deep Dive Into Hard Decisions', targetMinutes: '35-41 min', goals: ['Consistency choice', 'Sharding key', 'Security & tenancy'], weakExample: 'Lists tool buzzwords with no reasoning.', averageExample: 'Picks Redis and Kafka without failure analysis.', strongExample: 'Compares two concrete designs (e.g., push vs pull, pool vs silo) tied to stated workload constraints.' },
  { step: 9, title: 'Review Failures & Trade-Offs', targetMinutes: '41-44 min', goals: ['SPOF & AZ loss', 'Degradation mode', 'Cost & 10x evolution'], weakExample: 'Ignores outage behavior and cost.', averageExample: 'Mentions backups without RPO/RTO.', strongExample: 'Explains degraded cache/dependency behavior, SLO alerting, RPO/RTO, cost drivers, and next bottleneck at 10x.' },
  { step: 10, title: 'Summarize Clearly', targetMinutes: '44-45 min', goals: ['Key decisions', 'Assumptions', 'Open risks'], weakExample: 'Stops abruptly when time runs out.', averageExample: 'Repeats box names quickly.', strongExample: 'Closes with top 3 decisions, trade-offs accepted, and what to validate next in production.' },
];

export const SD_RUBRIC_DIMENSIONS_12 = [
  { id: 'req', label: 'Requirement clarification' },
  { id: 'decomp', label: 'Problem decomposition' },
  { id: 'est', label: 'Capacity estimation' },
  { id: 'arch', label: 'Architecture correctness' },
  { id: 'data', label: 'Data modeling' },
  { id: 'api', label: 'API design' },
  { id: 'scale', label: 'Scalability' },
  { id: 'rel', label: 'Reliability & failures' },
  { id: 'sec', label: 'Security & privacy' },
  { id: 'trade', label: 'Trade-off reasoning' },
  { id: 'comm', label: 'Communication clarity' },
  { id: 'adapt', label: 'Adaptability to changes' },
] as const;

export const SD_SIMULATOR_PROMPTS = [
  { id: 'sim-01', mode: 'HLD', difficulty: 'Beginner', durationMin: 40, title: 'Global URL Shortener', prompt: 'Design a short-link service supporting 10M DAU, custom aliases, 99.99% redirect uptime, and async click counts.' },
  { id: 'sim-02', mode: 'HLD', difficulty: 'Intermediate', durationMin: 45, title: 'Multi-Channel Notification Service', prompt: 'Deliver OTP, transactional, and marketing messages across email, SMS, and push with strict priority isolation.' },
  { id: 'sim-03', mode: 'HLD', difficulty: 'Advanced', durationMin: 50, title: 'Hybrid Social Media Feed', prompt: 'Support 50M DAU posting text/media and viewing ranked home timelines without mega-account write storms.' },
  { id: 'sim-04', mode: 'HLD', difficulty: 'Expert', durationMin: 60, title: 'Idempotent Payment & Ledger System', prompt: 'Process global card captures, refunds, webhooks, and nightly reconciliation with zero lost or double-charged funds.' },
  { id: 'sim-05', mode: 'HLD', difficulty: 'Advanced', durationMin: 50, title: 'Enterprise ACL-Safe RAG Assistant', prompt: 'Answer internal employee questions over 50M documents while strictly preventing cross-department permission leaks.' },
  { id: 'sim-06', mode: 'LLD', difficulty: 'Intermediate', durationMin: 45, title: 'Multi-Level Parking Lot (OOD)', prompt: 'Design vehicle entry, spot allocation by size, dynamic fee calculation, payment state, and thread-safe exit.' },
  { id: 'sim-07', mode: 'LLD', difficulty: 'Advanced', durationMin: 50, title: 'Thread-Safe Rate Limiter & Cache Library', prompt: 'Implement an extensible rate limiter and bounded LRU cache with pluggable strategies and clean unit tests.' },
] as const;
