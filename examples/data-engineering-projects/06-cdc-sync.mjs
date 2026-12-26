export function applyWalStream(state, events, lastLsn) {
  const next = { ...state };
  let lsn = lastLsn;
  for (const e of events) {
    if (e.lsn <= lsn) continue;
    if (e.op === 'd') delete next[e.id];
    else next[e.id] = e.val;
    lsn = e.lsn;
  }
  return { state: next, lastLsn: lsn };
}
