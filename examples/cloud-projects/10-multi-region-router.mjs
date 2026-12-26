// Project 10: Multi-Region Failover Router
export function routeMultiRegion(regions, preferred) {
  const pref = regions.find((r) => r.name === preferred && r.healthy);
  if (pref) return { region: pref.name, failover: false };
  const alt = regions.find((r) => r.healthy);
  if (alt) return { region: alt.name, failover: true };
  return { region: null, failover: true, outage: true };
}
