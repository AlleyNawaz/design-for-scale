export function monthlyScanUsd(tb, qpd, prunePct, usdPerTb = 5) {
  return Number((tb * (1 - prunePct / 100) * qpd * 30 * usdPerTb).toFixed(2));
}
