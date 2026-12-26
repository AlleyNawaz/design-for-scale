import type { StructuredDiagram } from '@/domain/lesson-v2-schema';

export const CASE_DOMAINS = [
  'Distributed systems',
  'Database engineering',
  'Backend architecture',
  'Cloud infrastructure',
  'Reliability engineering',
  'Performance engineering',
  'Security engineering',
  'Data engineering',
  'Event-driven architecture',
  'Large-scale web systems',
  'Developer infrastructure',
  'Engineering operations',
] as const;

export type CaseDomain = (typeof CASE_DOMAINS)[number];

export type CaseDifficulty = 'beginner' | 'intermediate' | 'advanced';

export type CasePublicationStatus = 'draft' | 'in_review' | 'published' | 'unpublished';

export type CaseEvidenceClass =
  | 'documented_incident'
  | 'documented_historical_paper'
  | 'documented_product_docs'
  | 'documented_public_api'
  | 'hypothetical_scenario';

export type ClaimKind =
  | 'verified_public_fact'
  | 'engineering_interpretation'
  | 'educational_assumption'
  | 'hypothetical_example';

export interface CaseSource {
  id: string;
  title: string;
  publisher: string;
  url: string;
  publicationDate?: string;
  accessedOn: string;
  sourceClass: 'primary' | 'secondary';
  claims: string[];
  limitation?: string;
}

export interface CaseClaim {
  statement: string;
  kind: ClaimKind;
  sourceIds: string[];
}

export interface EngineeringDecisionRecord {
  id: string;
  title: string;
  context: string;
  problem: string;
  constraints: string[];
  alternatives: Array<{ name: string; summary: string }>;
  chosenApproach: string;
  reasoning: string;
  tradeoffs: string[];
  risks: string[];
  consequences: string[];
  reconsiderWhen: string[];
}

export interface CaseIncidentAnalysis {
  label: 'documented' | 'hypothetical';
  triggeringEvent: string;
  rootCause: string;
  contributingFactors: string[];
  detection: string;
  detectionFailure: string;
  customerImpact: string;
  recovery: string;
  recoveryFailure: string;
  communication: string;
  prevention: string[];
  followUp: string[];
}

export interface CaseChallenge {
  id: string;
  title: string;
  kind:
    | 'architecture_decision'
    | 'capacity_estimate'
    | 'incident_analysis'
    | 'caching_choice'
    | 'failure_analysis'
    | 'cost_tradeoff';
  prompt: string;
  requirements: string[];
  alternatives: string[];
  evaluationCriteria: string[];
  referenceDiscussion: string;
  relatedPracticeLabId?: string;
}

export interface CapacityExercise {
  title: string;
  assumptions: string[];
  steps: Array<{ label: string; formula: string; result: string }>;
  uncertainty: string;
}

export interface CostExercise {
  title: string;
  currency: string;
  pricingDate: string;
  region: string;
  pricingAssumptions: string[];
  infrastructureAssumptions: string[];
  drivers: string[];
  note: string;
}

export interface CaseAssessmentQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface EngineeringCaseStudy {
  id: string;
  title: string;
  shortDescription: string;
  domain: CaseDomain;
  difficulty: CaseDifficulty;
  learningObjectives: string[];
  prerequisites: string[];
  estimatedReadingMinutes: number;
  technicalConcepts: string[];
  architectureComponents: string[];
  relatedLessonIds: string[];
  relatedPathIds: string[];
  glossaryTerms: string[];
  practiceLabIds: string[];
  followUpCaseIds: string[];
  publicationStatus: CasePublicationStatus;
  evidenceClass: CaseEvidenceClass;
  organization?: string;
  architectureType: string;
  studySequence: string[];
  problemBackground: {
    system: string;
    purpose: string;
    users: string;
    problem: string;
    whyInteresting: string;
  };
  requirements: {
    functional: string[];
    nonFunctional: string[];
    performance: string[];
    availability: string[];
    security: string[];
    data: string[];
    operational: string[];
  };
  claims: CaseClaim[];
  architecture: {
    components: Array<{ name: string; responsibility: string }>;
    dataFlow: string[];
    communication: string[];
    storage: string[];
    externalDependencies: string[];
    failureBoundaries: string[];
  };
  diagrams: StructuredDiagram[];
  decisions: EngineeringDecisionRecord[];
  scalingChallenges: string[];
  failureScenarios: Array<{
    title: string;
    whatHappens: string;
    architectureResponse: string;
    remainingVulnerability: string;
  }>;
  incident?: CaseIncidentAnalysis;
  lessons: {
    important: string[];
    misconceptions: string[];
    tradeoffs: string[];
    recommendations: string[];
    relatedConcepts: string[];
    furtherQuestions: string[];
  };
  challenges: CaseChallenge[];
  capacity?: CapacityExercise;
  cost?: CostExercise;
  assessmentQuestions: CaseAssessmentQuestion[];
  sources: CaseSource[];
}

export interface CaseValidationIssue {
  caseId: string;
  message: string;
}

const PUBLISHED: CasePublicationStatus = 'published';

function missing(value: string | undefined, min = 8): boolean {
  return !value || value.trim().length < min;
}

export function isPublicCase(study: EngineeringCaseStudy): boolean {
  return study.publicationStatus === PUBLISHED;
}

export function evidenceLabel(evidenceClass: CaseEvidenceClass): string {
  switch (evidenceClass) {
    case 'documented_incident':
      return 'Documented public incident';
    case 'documented_historical_paper':
      return 'Documented historical paper';
    case 'documented_product_docs':
      return 'Documented product documentation';
    case 'documented_public_api':
      return 'Documented public API contract';
    case 'hypothetical_scenario':
      return 'Hypothetical engineering scenario';
  }
}

export function claimKindLabel(kind: ClaimKind): string {
  switch (kind) {
    case 'verified_public_fact':
      return 'Verified public fact';
    case 'engineering_interpretation':
      return 'Engineering interpretation';
    case 'educational_assumption':
      return 'Educational assumption';
    case 'hypothetical_example':
      return 'Hypothetical example';
  }
}

export function validateEngineeringCases(
  studies: EngineeringCaseStudy[],
  publishedLessonIds: Set<string>,
  glossaryTerms: Set<string>,
  pathIds: Set<string>,
  practiceLabIds: Set<string>,
): CaseValidationIssue[] {
  const issues: CaseValidationIssue[] = [];
  const ids = new Set<string>();
  const publicIds = new Set(studies.filter(isPublicCase).map((study) => study.id));

  for (const study of studies) {
    const add = (message: string) => issues.push({ caseId: study.id, message });

    if (!/^ecs-[a-z0-9-]+$/.test(study.id)) add('id must match ecs-[a-z0-9-]+');
    if (ids.has(study.id)) add('duplicate id');
    ids.add(study.id);

    if (missing(study.title, 8)) add('title is required');
    if (missing(study.shortDescription, 24)) add('short description is required');
    if (!CASE_DOMAINS.includes(study.domain)) add('unknown domain');
    if (study.learningObjectives.length < 3) add('at least three learning objectives are required');
    if (study.prerequisites.length < 1) add('at least one prerequisite lesson is required');
    if (study.estimatedReadingMinutes < 8) add('estimated reading time is too small');
    if (study.technicalConcepts.length < 3) add('technical concepts are required');
    if (study.architectureComponents.length < 3) add('architecture components are required');
    if (study.relatedLessonIds.length < 2) add('at least two related lessons are required');
    if (study.relatedPathIds.length < 1) add('at least one learning path is required');
    if (study.challenges.length < 1) add('at least one practical challenge is required');
    if (study.assessmentQuestions.length < 2) add('at least two assessment questions are required');
    if (study.decisions.length < 1) add('at least one decision record is required');
    if (study.diagrams.length < 1) add('at least one architecture diagram is required');
    if (study.claims.length < 3) add('claim classification is required');
    if (missing(study.architectureType, 6)) add('architecture type is required');

    for (const lessonId of [...study.prerequisites, ...study.relatedLessonIds]) {
      if (!publishedLessonIds.has(lessonId)) add(`related lesson ${lessonId} is not a published structured lesson`);
      if (/^LES-1(3[3-9]|4[0-9]|5[0-7])$/.test(lessonId)) {
        add(`unpublished case-study lesson ${lessonId} must stay out of public case links`);
      }
    }

    for (const term of study.glossaryTerms) {
      if (!glossaryTerms.has(term)) add(`unknown glossary term ${term}`);
    }
    for (const pathId of study.relatedPathIds) {
      if (!pathIds.has(pathId)) add(`unknown learning path ${pathId}`);
    }
    for (const labId of study.practiceLabIds) {
      if (!practiceLabIds.has(labId)) add(`unknown practice lab ${labId}`);
    }
    for (const followUp of study.followUpCaseIds) {
      if (study.publicationStatus === PUBLISHED && !publicIds.has(followUp)) {
        add(`follow-up case ${followUp} is not a published case`);
      }
    }

    if (study.evidenceClass === 'hypothetical_scenario') {
      if (study.sources.length > 0) {
        const invented = study.claims.some(
          (claim) => claim.kind === 'verified_public_fact' && claim.sourceIds.length === 0,
        );
        if (invented) add('hypothetical cases cannot mark unsourced claims as verified public facts');
      }
      if (!study.claims.some((claim) => claim.kind === 'hypothetical_example')) {
        add('hypothetical cases must label at least one hypothetical example');
      }
    } else {
      if (study.sources.length < 1) add('documented cases require at least one source');
      if (!study.claims.some((claim) => claim.kind === 'verified_public_fact')) {
        add('documented cases must include at least one verified public fact');
      }
    }

    const sourceIds = new Set(study.sources.map((source) => source.id));
    for (const source of study.sources) {
      if (missing(source.title, 6) || missing(source.publisher, 3) || missing(source.url, 12)) {
        add(`source ${source.id} is missing title, publisher, or URL`);
      }
      if (!/^https:\/\//.test(source.url)) add(`source ${source.id} must use an https URL`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(source.accessedOn)) add(`source ${source.id} needs an access date`);
      if (source.claims.length < 1) add(`source ${source.id} must record the claims it supports`);
    }

    for (const claim of study.claims) {
      if (claim.kind === 'verified_public_fact') {
        if (claim.sourceIds.length < 1) add('verified public facts must cite a source');
        for (const sourceId of claim.sourceIds) {
          if (!sourceIds.has(sourceId)) add(`claim cites unknown source ${sourceId}`);
        }
      }
    }

    for (const diagram of study.diagrams) {
      if (missing(diagram.title, 4) || missing(diagram.caption, 10) || missing(diagram.explanation, 20)) {
        add(`diagram ${diagram.id} needs title, caption, and explanation`);
      }
      const hasBody =
        (diagram.items && diagram.items.length > 0) ||
        (diagram.messages && diagram.messages.length > 0) ||
        Boolean(diagram.table);
      if (!hasBody) add(`diagram ${diagram.id} has no readable content`);
    }

    for (const decision of study.decisions) {
      if (decision.alternatives.length < 2) add(`decision ${decision.id} needs at least two alternatives`);
      if (decision.tradeoffs.length < 1 || decision.reconsiderWhen.length < 1) {
        add(`decision ${decision.id} must include trade-offs and conditions for change`);
      }
    }

    for (const challenge of study.challenges) {
      if (challenge.alternatives.length < 2) add(`challenge ${challenge.id} needs alternatives`);
      if (challenge.evaluationCriteria.length < 2) add(`challenge ${challenge.id} needs evaluation criteria`);
      if (missing(challenge.referenceDiscussion, 40)) add(`challenge ${challenge.id} needs a reference discussion`);
      if (challenge.relatedPracticeLabId && !practiceLabIds.has(challenge.relatedPracticeLabId)) {
        add(`challenge ${challenge.id} points at unknown practice lab ${challenge.relatedPracticeLabId}`);
      }
    }

    for (const question of study.assessmentQuestions) {
      if (question.options.length < 2) add(`question ${question.id} needs options`);
      if (question.correctIndex < 0 || question.correctIndex >= question.options.length) {
        add(`question ${question.id} has an invalid answer index`);
      }
      if (missing(question.explanation, 16)) add(`question ${question.id} needs an explanation`);
    }

    if (study.incident) {
      if (study.evidenceClass === 'hypothetical_scenario' && study.incident.label !== 'hypothetical') {
        add('hypothetical incidents must be labeled hypothetical');
      }
      if (study.evidenceClass === 'documented_incident' && study.incident.label !== 'documented') {
        add('documented incidents must be labeled documented');
      }
    }

    if (study.capacity) {
      if (study.capacity.assumptions.length < 2 || study.capacity.steps.length < 2) {
        add('capacity exercises need assumptions and stepwise calculations');
      }
    }

    if (study.cost) {
      if (missing(study.cost.currency, 3) || missing(study.cost.pricingDate, 8) || missing(study.cost.region, 3)) {
        add('cost exercises must identify currency, pricing date, and region');
      }
      if (!/no vendor price|pricing was not invented|not a vendor quote/i.test(study.cost.note)) {
        add('cost exercises must state that vendor prices were not invented');
      }
    }

    const blob = JSON.stringify(study);
    if (blob.includes('\u2013') || blob.includes('\u2014')) {
      add('educational case content must avoid en dashes and em dashes');
    }
  }

  return issues;
}

export interface CaseLibraryFilters {
  query: string;
  domain: string;
  difficulty: string;
  architectureType: string;
  concept: string;
  organization: string;
  pathId: string;
  maxMinutes: string;
}

export function filterEngineeringCases(
  studies: EngineeringCaseStudy[],
  filters: CaseLibraryFilters,
): EngineeringCaseStudy[] {
  const query = filters.query.trim().toLowerCase();
  return studies.filter((study) => {
    if (!isPublicCase(study)) return false;
    if (filters.domain !== 'all' && study.domain !== filters.domain) return false;
    if (filters.difficulty !== 'all' && study.difficulty !== filters.difficulty) return false;
    if (filters.architectureType !== 'all' && study.architectureType !== filters.architectureType) return false;
    if (filters.concept !== 'all' && !study.technicalConcepts.includes(filters.concept)) return false;
    if (filters.organization !== 'all' && (study.organization ?? 'Hypothetical') !== filters.organization) {
      return false;
    }
    if (filters.pathId !== 'all' && !study.relatedPathIds.includes(filters.pathId)) return false;
    if (filters.maxMinutes !== 'all' && study.estimatedReadingMinutes > Number(filters.maxMinutes)) return false;
    if (!query) return true;
    const haystack = [
      study.title,
      study.shortDescription,
      study.domain,
      study.architectureType,
      study.organization ?? '',
      ...study.technicalConcepts,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });
}
