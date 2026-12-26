export function scoreTradeoffs(weights, options) {
  const totalW = Object.values(weights).reduce((a, b) => a + b, 0) || 1;
  const ranked = options.map((opt) => {
    let raw = 0;
    for (const [k, w] of Object.entries(weights)) {
      raw += (opt.scores[k] ?? 0) * (w / totalW);
    }
    return { name: opt.name, score: Number(raw.toFixed(3)) };
  });
  ranked.sort((a, b) => b.score - a.score);
  return ranked;
}
