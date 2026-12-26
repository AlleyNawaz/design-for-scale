export function canStartChaos(exp) {
  return Boolean(exp.hypothesis && exp.steadyState && exp.boundedRadius && exp.autoAbort);
}
