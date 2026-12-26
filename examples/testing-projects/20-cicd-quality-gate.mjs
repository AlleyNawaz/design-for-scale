export function ciPass(s) { return s.unitPass && s.critVulns === 0 && s.p95Ms <= 250; }
