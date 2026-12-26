export function auditPostmortem(pm) {
  return pm.hasUtc && pm.hasImpact && !pm.blamesPerson && pm.hasOwnedActions;
}
