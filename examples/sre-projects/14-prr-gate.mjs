export function checkPrr(items) {
  const vals = Object.values(items);
  return vals.length > 0 && vals.every(Boolean);
}
