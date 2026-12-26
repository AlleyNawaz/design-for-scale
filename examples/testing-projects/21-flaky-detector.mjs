export function shouldQuarantine(flaky, total) { return total > 0 && (flaky / total) * 100 >= 2; }
