export function routeBurnAlert({ sloPct, rate1h, rate5m, rate3d, rate6h }) {
  const b = (100 - sloPct) / 100;
  if (rate1h / b >= 14.4 && rate5m / b >= 14.4) return 'PAGE';
  if (rate3d / b >= 1 && rate6h / b >= 1) return 'TICKET';
  return 'OK';
}
