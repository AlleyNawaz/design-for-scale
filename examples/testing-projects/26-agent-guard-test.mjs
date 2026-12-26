export function toolAllowed(name, step) { return new Set(["search_docs", "draft_email"]).has(name) && step < 5; }
