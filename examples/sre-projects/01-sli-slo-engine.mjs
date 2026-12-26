export function calcSli(good, eligible) {
  if (eligible <= 0) return 100;
  return Number(((good / eligible) * 100).toFixed(4));
}
export function serialCeiling(pcts) {
  return Number((pcts.reduce((a, p) => a * (p / 100), 1) * 100).toFixed(4));
}
