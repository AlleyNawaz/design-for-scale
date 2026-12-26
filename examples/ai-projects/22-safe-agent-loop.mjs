export function canExecuteTool(tool, step, allowlist, maxSteps = 5) { return allowlist.has(tool) && step < maxSteps; }
