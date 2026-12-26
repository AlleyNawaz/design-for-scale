export function forecastHeadroom(current, maxCap, growthPct, periods, ceilingPct = 70) {
  const projected = current * Math.pow(1 + growthPct / 100, periods);
  const safeMax = maxCap * (ceilingPct / 100);
  return { projected: Number(projected.toFixed(1)), needsScale: projected > safeMax };
}
