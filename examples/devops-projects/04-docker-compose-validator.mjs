// Project 04: Docker Compose Multi-Service Health & Secret Validator
export function validateCompose(services) {
  const errors = [];
  for (const s of services) {
    if (!s.healthcheck) errors.push(`${s.name}: missing healthcheck`);
    if (s.privileged) errors.push(`${s.name}: privileged mode prohibited`);
    if (s.inlineSecret) errors.push(`${s.name}: move secret out of compose file`);
  }
  return { ok: errors.length === 0, errors };
}
