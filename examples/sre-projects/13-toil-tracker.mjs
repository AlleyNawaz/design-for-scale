export function evalToil(toilHrs, totalHrs, buildHrs, savedPerWk) {
  const toilPct = Number(((toilHrs / totalHrs) * 100).toFixed(1));
  const paybackWeeks = savedPerWk > 0 ? Number((buildHrs / savedPerWk).toFixed(1)) : Infinity;
  return { toilPct, aboveCap: toilPct > 50, paybackWeeks };
}
