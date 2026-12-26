export function enforceAiGuards({ tenantId, docs, toolName, allowedTools, requestedTokens, maxTokens }) {
  if (requestedTokens > maxTokens) return { ok: false, reason: 'token_budget_exceeded' };
  if (!allowedTools.includes(toolName)) return { ok: false, reason: 'tool_denied' };
  const scopedDocs = docs.filter((d) => d.tenantId === tenantId);
  return { ok: true, scopedDocs };
}
