export function runGoldenEval(cases) { const pass = cases.filter((c) => c.actual === c.expected).length; return { pass, total: cases.length, accuracy: Number((pass / cases.length).toFixed(4)) }; }
