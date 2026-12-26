export function mbrOverlap(a, b) {
  return a.minX <= b.maxX && a.maxX >= b.minX && a.minY <= b.maxY && a.maxY >= b.minY;
}
export function spatialJoinCandidates(left, right) {
  const pairs = [];
  for (const l of left) for (const r of right) if (mbrOverlap(l.bbox, r.bbox)) pairs.push([l.id, r.id]);
  return pairs;
}
