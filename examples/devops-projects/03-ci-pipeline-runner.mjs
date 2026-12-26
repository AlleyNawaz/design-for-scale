// Project 03: CI Pipeline Stage Runner with Fail-Fast Gates
export function runCiPipeline(stages) {
  const executed = [];
  for (const s of stages) {
    executed.push({ name: s.name, ok: s.ok });
    if (!s.ok) return { status: 'failed', failedAt: s.name, executed };
  }
  return { status: 'passed', failedAt: null, executed };
}
