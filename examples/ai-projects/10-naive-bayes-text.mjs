export function isLikelySpam(text) { const hits = ["free", "winner", "prize"].filter((w) => text.toLowerCase().includes(w)).length; return hits >= 2; }
