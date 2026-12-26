export function isValidBugReport(r) { return Boolean(r.title && r.steps && r.expected && r.actual && r.severity && !/password=|sk-/i.test(r.logs ?? "")); }
