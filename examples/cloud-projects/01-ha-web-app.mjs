// Project 01: HA Multi-AZ Web App Traffic Router
export function routeHaRequest(instances) {
  const healthy = instances.filter((i) => i.healthy);
  if (healthy.length === 0) return { status: 503, error: 'no_healthy_backends' };
  const zones = new Set(healthy.map((i) => i.az));
  return { status: 200, instance: healthy[0].id, azCount: zones.size };
}
