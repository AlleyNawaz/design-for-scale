export function assignTumblingWindow(tsSec, sizeSec, wmSec) {
  if (tsSec < wmSec) return { late: true, windowStart: null };
  return { late: false, windowStart: Math.floor(tsSec / sizeSec) * sizeSec };
}
