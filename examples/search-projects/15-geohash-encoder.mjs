const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';
export function encodeGeohash(lat, lon, precision = 5) {
  let minLat = -90; let maxLat = 90; let minLon = -180; let maxLon = 180;
  let even = true; let bit = 0; let ch = 0; let out = '';
  while (out.length < precision) {
    if (even) {
      const mid = (minLon + maxLon) / 2;
      if (lon >= mid) { ch |= 1 << (4 - bit); minLon = mid; } else maxLon = mid;
    } else {
      const mid = (minLat + maxLat) / 2;
      if (lat >= mid) { ch |= 1 << (4 - bit); minLat = mid; } else maxLat = mid;
    }
    even = !even;
    if (bit < 4) bit += 1;
    else { out += BASE32[ch]; bit = 0; ch = 0; }
  }
  return out;
}
