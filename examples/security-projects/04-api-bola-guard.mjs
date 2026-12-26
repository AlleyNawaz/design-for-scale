export function guardObjectAccess({ callerId, callerRole, ownerId, body, allowedKeys }) {
  if (callerId !== ownerId && callerRole !== 'admin') return { status: 403, dto: null };
  const dto = {};
  for (const k of allowedKeys) {
    if (Object.hasOwn(body, k)) dto[k] = body[k];
  }
  return { status: 200, dto };
}
