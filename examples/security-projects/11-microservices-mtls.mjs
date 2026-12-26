export function sanitizeGatewayCall(peerId, allowPeers, headers) {
  if (!allowPeers.includes(peerId)) return { allowed: false, headers: {} };
  const clean = { ...headers };
  delete clean['x-user-id'];
  delete clean['x-tenant-id'];
  clean['x-verified-peer'] = peerId;
  return { allowed: true, headers: clean };
}
