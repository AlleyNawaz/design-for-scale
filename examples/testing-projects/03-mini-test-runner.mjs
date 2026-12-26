export function runMiniSuite(cases) { const pass = cases.filter((c) => c.fn()).length; return { pass, fail: cases.length - pass }; }
