export function saltHotKey(key, saltBuckets, idx) {
  return `${key}#${idx % Math.max(1, saltBuckets)}`;
}
