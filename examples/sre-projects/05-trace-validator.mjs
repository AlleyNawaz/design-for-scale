export function verifyTrace(spans) {
  const ids = new Set(spans.map((s) => s.spanId));
  return spans.filter((s) => s.parentId !== null && !ids.has(s.parentId)).map((s) => s.spanId);
}
