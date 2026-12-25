import type { QBankQuestion } from '@/domain/qbank-schema';

export const SRE_QUESTIONS: QBankQuestion[] = [
  {
    id: 'sre-0001',
    slug: 'sli-slo-sla-and-error-budgets',
    title: 'SLIs, SLOs, SLAs, and Error Budgets',
    prompt: 'Explain the difference between an SLI, an SLO, and an SLA, and how error budgets help balance feature velocity against reliability.',
    subject: 'sre',
    topic: 'SLIs and SLOs',
    subtopic: 'Error Budgets',
    difficulty: 'beginner',
    questionType: 'comparison',
    requiredKnowledge: ['Availability basics', 'Monitoring'],
    companies: ['google', 'datadog', 'netflix', 'amazon', 'cloudflare'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'An SLI (Service Level Indicator) is the raw measured metric (such as successful requests / total requests). An SLO (Service Level Objective) is the internal target (for example 99.9 percent over 30 days). An SLA (Service Level Agreement) is a legal customer contract with penalties if breached. The error budget is the allowed unreliability (`1 - SLO`, so 43.2 minutes/month at 99.9 percent).',
      simpleExplanation: 'SLI is your car speedometer reading. SLO is your goal to stay under 65 mph. SLA is the speeding ticket rule if you break the contract. Your error budget is a small allowance of bad minutes per month so teams know when it is safe to ship experiments versus pause and fix bugs.',
      technicalExplanation: 'Error budgets align product and SRE teams objectively instead of arguing emotionally after incidents. While budget remains positive, ship features rapidly. When burn rate spikes or budget hits zero, freeze risky feature launches temporarily and invest engineering sprints into reliability, automated rollbacks, and alert hygiene. Always keep internal SLOs stricter than customer SLAs (for example 99.95% SLO vs 99.9% SLA) to catch regressions before paying legal credits.',
      realWorldExample: 'A payment API tracks checkout success ratio (SLI) with a 99.99 percent 30-day SLO (~4.3 minutes downtime allowed). One bad rollout burning 60 percent of the budget in 2 hours triggers a fast-burn page instead of waiting until month end.',
      comparison: {
        labelA: 'SLO',
        labelB: 'SLA',
        rows: [
          { dimension: 'Nature', optionA: 'Internal engineering target', optionB: 'External legal contract' },
          { dimension: 'Breach consequence', optionA: 'Pause risky deploys, fix reliability', optionB: 'Service credits or penalties' },
          { dimension: 'Strictness', optionA: 'Tighter (early warning)', optionB: 'Looser (contractual floor)' },
        ],
      },
      commonMistakes: [
        'Setting a 100 percent reliability target (unreachable in real networks and freezes all innovation).',
        'Measuring server CPU percent as an SLI instead of user-facing success rate and latency.',
      ],
      edgeCases: [
        'Multi-window burn-rate alerts detect *both* sudden catastrophic outages (burning 2 percent budget in 1 hour) and slow creeping leaks without noisy false-positive pages.',
      ],
      interviewReadyAnswer: 'SLI is the measurement, SLO is the stricter internal goal, and SLA is the external contract with penalties. Error budget equals `1 - SLO`, giving teams a shared rule: ship freely when budget is healthy, slow down and harden reliability when budget runs dry.',
      followUps: [
        {
          question: 'How much downtime per month corresponds to 99.9% vs 99.99% availability?',
          answer: 'Over a 30-day month (43,200 minutes): 99.9% allows ~43.2 minutes downtime; 99.99% allows ~4.3 minutes downtime.',
        },
        {
          question: 'Why should alerts page engineers on error-budget burn rate rather than raw CPU spikes?',
          answer: 'High CPU with fast healthy responses does not hurt users (and waking engineers causes alert fatigue). Burn-rate alerts fire only when actual user experience is failing fast enough to threaten the SLO.',
        },
      ],
      relatedLessonIds: ['estimation-littles-law'],
      relatedQuestionIds: ['cd-0001'],
      references: [],
    },
  },
  {
    id: 'sre-0002',
    slug: 'exponential-backoff-with-jitter-retry-storms',
    title: 'Preventing Retry Storms with Backoff and Jitter',
    prompt: 'Why do plain retries (even with exponential backoff) still knock over a recovering service, and how does full jitter fix it?',
    subject: 'sre',
    topic: 'Retry and Backpressure',
    subtopic: 'Retry Storms',
    difficulty: 'intermediate',
    questionType: 'coding',
    language: 'typescript',
    requiredKnowledge: ['Timeouts', 'Distributed failures'],
    companies: ['amazon', 'netflix', 'uber', 'stripe', 'google'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 97,
    answer: {
      directAnswer: 'When a service stalls for 5 seconds, thousands of clients fail together and schedule retries at identical exponential intervals (`1s, 2s, 4s`), hitting the recovering service in synchronized waves (retry storms). Adding random jitter spreads retries smoothly across the whole window, cutting peak spike load dramatically.',
      simpleExplanation: 'If a traffic light breaks and every stalled car honks and floors the gas at the exact same second (then 2 seconds later, then 4 seconds later), the intersection gridlocks again. Jitter tells each driver to wait a random number of seconds before trying again.',
      technicalExplanation: 'Combine three layers: capped exponential backoff (`min(cap, base * 2^attempt)`), full random jitter (`Math.random() * backoff`), and retry budgets (never let retries exceed 10 to 20 percent of total outbound traffic inside a client). Always pair retries with strict idempotency keys on mutating calls and avoid retrying 4xx validation errors or nested retries at every microservice hop (which multiply load exponentially: `3 x 3 x 3 = 27x`).',
      realWorldExample: 'AWS documented how full jitter drastically outperformed pure exponential backoff under high client contention by cutting wasted retry work and recovering backends far sooner.',
      codeExample: {
        language: 'typescript',
        title: 'Capped exponential backoff with full jitter',
        code: `function nextRetryDelayMs(attempt: number, baseMs = 100, capMs = 5000): number {
  const exp = Math.min(capMs, baseMs * Math.pow(2, attempt));
  return Math.floor(Math.random() * exp); // Full jitter in [0, exp)
}

console.log('attempt 0 max 100:', nextRetryDelayMs(0));
console.log('attempt 3 max 800:', nextRetryDelayMs(3));
console.log('attempt 8 capped 5000:', nextRetryDelayMs(8));`,
        expectedOutput: 'Three randomized delays strictly within [0, 100), [0, 800), and [0, 5000).',
        explanation: 'Full jitter distributes simultaneous failing callers uniformly across the entire backoff interval instead of clustering at powers of two.',
        complexity: 'Time: O(1), Space: O(1).',
        edgeCases: ['Cap maximum retry attempts (typically 2 to 4) and respect server `Retry-After` headers when present.'],
      },
      commonMistakes: [
        'Configuring retries at API gateway, service A, AND service B together, turning 1 user click into 27 downstream calls during a slowdown.',
        'Retrying non-idempotent POST requests without an `Idempotency-Key`.',
      ],
      edgeCases: [
        'When a service is hard down (100 percent errors), stop retrying early using a Circuit Breaker instead of burning client threads.',
      ],
      interviewReadyAnswer: 'Pure exponential backoff still clusters thousands of clients onto the same retry ticks after a blip. Full jitter randomizes delays across `[0, min(cap, base * 2^attempt)]`, smoothing traffic spikes. Combine it with retry budgets, idempotency keys, circuit breakers, and single-layer retries (avoid multiplying retries across every hop).',
      followUps: [
        {
          question: 'Why are layered retries across microservices dangerous?',
          answer: 'If Client -> Gateway -> Service A -> Service B each retry 3 times on timeout, one single slow call at B generates `3 x 3 x 3 = 27` requests (retry amplification), turning a brief slowdown into a full self-inflicted DDoS.',
        },
        {
          question: 'What is load shedding?',
          answer: 'Deliberately dropping low-priority requests immediately with HTTP 503/429 once a server queue or latency threshold fills, preserving fast healthy responses for critical requests instead of collapsing completely.',
        },
      ],
      relatedLessonIds: ['api-idempotency-rate-limiting'],
      relatedQuestionIds: ['dp-0003'],
      references: [],
    },
  },
  {
    id: 'sre-0003',
    slug: 'blameless-postmortems-root-cause',
    title: 'Running Effective Blameless Postmortems',
    prompt: 'What makes a blameless incident postmortem genuinely prevent future outages instead of just becoming a paperwork document?',
    subject: 'sre',
    topic: 'Blameless Postmortems',
    subtopic: 'Incident Learning',
    difficulty: 'intermediate',
    questionType: 'behavioral',
    requiredKnowledge: ['Incident response', 'Engineering culture'],
    companies: ['google', 'netflix', 'datadog', 'amazon', 'atlassian'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Blameless postmortems assume engineers acted with good intent given the tools and information available at the time. They trace *systemic* contributing factors (missing guardrails, noisy alerts, unclear runbooks) rather than naming individuals, and attach concrete owned action items with due dates.',
      simpleExplanation: 'If you blame the pilot for flipping a confusingly labeled switch in the dark, the next pilot flips it too. A blameless review fixes the cockpit lighting and switch guard so no one can make the same mistake again.',
      technicalExplanation: 'Strong postmortems include exact UTC timeline, customer impact (duration, error count, error budget burned), detection gap (why alerts fired late), mitigation steps, root contributing factors (typically 2 to 4, rarely one single cause), what went well, and prioritized preventive fixes tracked in the regular issue backlog (such as adding pre-deploy validation, rollback automation, or load-shedding limits).',
      realWorldExample: 'An engineer accidentally ran a production migration against the wrong terminal tab. Instead of reprimanding the engineer, the team added read-only default credentials, explicit environment banners, and automated CI-only migrations.',
      commonMistakes: [
        'Writing action items like "be more careful next time" instead of structural automated guardrails.',
        'Leaving action items unowned without deadlines, ensuring the identical outage repeats 6 months later.',
      ],
      edgeCases: [
        'Avoid reducing complex outages to one simplistic label ("human error"); ask why the system allowed a single command to cause global harm.',
      ],
      interviewReadyAnswer: 'A blameless postmortem focuses on system safeguards rather than blaming individuals so teams share honest facts quickly. It documents impact, timeline, detection gaps, contributing factors, and concrete automated fixes with owners and deadlines.',
      followUps: [
        {
          question: 'Why does punishing engineers for outages actively make future outages worse?',
          answer: 'Fear encourages hiding near-misses and delaying incident escalations, depriving the team of accurate timelines and early fixes.',
        },
        {
          question: 'How do you track whether postmortem action items actually get done?',
          answer: 'Assign one named owner, tie items directly to the team sprint backlog with priority labels (P0/P1), and review open high-priority reliability items in weekly leadership syncs.',
        },
      ],
      relatedLessonIds: ['writing-rfcs-and-adrs'],
      relatedQuestionIds: ['beh-0001'],
      references: [],
    },
  },
];
