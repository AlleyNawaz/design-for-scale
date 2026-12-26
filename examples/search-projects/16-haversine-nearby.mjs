export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371; const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1); const dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Number((2 * R * Math.asin(Math.sqrt(Math.min(1, a)))).toFixed(3));
}
export function findNearby(origin, pois, radiusKm) {
  return pois.map((p) => ({ ...p, km: haversineKm(origin.lat, origin.lon, p.lat, p.lon) }))
    .filter((p) => p.km <= radiusKm).sort((a, b) => a.km - b.km);
}
