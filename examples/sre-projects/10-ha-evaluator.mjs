export function evalMultiAz(appPct, zones, dbPct) {
  const appParallel = 1 - Math.pow(1 - appPct / 100, zones);
  return Number((appParallel * (dbPct / 100) * 100).toFixed(4));
}
