import type { CaseStudy } from '@/data/curriculum/types';
import type { TopologyAnalysis } from './engine';
import type { Blueprint } from './schema';

export interface RubricEvaluationItem {
  id: string;
  label: string;
  passed: boolean;
  hint: string;
  detail: string;
}

export interface CaseStudyEvaluation {
  caseStudyId: string;
  passedCount: number;
  totalCount: number;
  scorePct: number;
  items: RubricEvaluationItem[];
}

export function evaluateCaseStudy(
  caseStudy: CaseStudy,
  blueprint: Blueprint,
  analysis: TopologyAnalysis,
): CaseStudyEvaluation {
  const hasKind = (kind: Blueprint['nodes'][number]['kind']) =>
    blueprint.nodes.some((n) => n.kind === kind);
  const hasAsyncEdge = blueprint.edges.some((e) => !e.sync);

  const items: RubricEvaluationItem[] = caseStudy.rubricChecks.map((check) => {
    let passed = false;
    let detail = check.hint;

    switch (check.id) {
      case 'has-cache':
        passed = hasKind('cache') || hasKind('cdn');
        detail = passed
          ? 'Cache or Edge CDN node detected on the topology.'
          : check.hint;
        break;
      case 'has-async':
        passed = hasKind('queue') || hasAsyncEdge;
        detail = passed
          ? 'Asynchronous decoupling via queue/async edge detected.'
          : check.hint;
        break;
      case 'has-gateway':
        passed = hasKind('api_gateway');
        detail = passed ? 'API Gateway protects backend services.' : check.hint;
        break;
      case 'has-lb':
        passed = hasKind('load_balancer');
        detail = passed ? 'Load Balancer distributes ingress traffic.' : check.hint;
        break;
      case 'has-blob':
        passed = hasKind('object_store');
        detail = passed ? 'Object storage isolates binary media payloads.' : check.hint;
        break;
      case 'has-search':
        passed = hasKind('search');
        detail = passed ? 'Dedicated search index isolates catalog queries.' : check.hint;
        break;
      case 'no-spof':
        passed = blueprint.nodes.length > 0 && analysis.spofCount === 0;
        detail = passed
          ? 'All critical-path nodes run with redundancy and multi-AZ.'
          : analysis.spofCount > 0
            ? `${analysis.spofCount} critical-path single ${analysis.spofCount === 1 ? 'point' : 'points'} of failure remaining.`
            : 'Add components to evaluate redundancy.';
        break;
      case 'has-adr':
        passed = blueprint.decisions.length > 0;
        detail = passed
          ? `${blueprint.decisions.length} decision ${blueprint.decisions.length === 1 ? 'record' : 'records'} documented.`
          : check.hint;
        break;
      default:
        passed = false;
    }

    return {
      id: check.id,
      label: check.label,
      passed,
      hint: check.hint,
      detail,
    };
  });

  const passedCount = items.filter((i) => i.passed).length;
  const totalCount = items.length;

  return {
    caseStudyId: caseStudy.id,
    passedCount,
    totalCount,
    scorePct: totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0,
    items,
  };
}
