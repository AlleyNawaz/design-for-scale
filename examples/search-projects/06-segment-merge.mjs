export function mergeSegments(segments) {
  const live = segments.flatMap((s) => s.docs.filter((d) => !s.deleted.has(d.id)));
  return { name: 'merged', docs: live, deleted: new Set() };
}
