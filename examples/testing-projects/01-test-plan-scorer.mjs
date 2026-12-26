export function scoreTestPlan(p) { const reqs = [p.scope, p.entryCriteria, p.exitCriteria, p.testData]; return reqs.filter(Boolean).length; }
