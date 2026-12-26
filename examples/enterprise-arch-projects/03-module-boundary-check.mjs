export function checkModuleImports(imports, publicApis) {
  const violations = [];
  for (const imp of imports) {
    if (imp.fromModule === imp.toModule) continue;
    const allowed = publicApis[imp.toModule] ?? [];
    if (!allowed.includes(imp.target)) {
      violations.push(`${imp.fromModule} illegally imports ${imp.toModule}/${imp.target}`);
    }
  }
  return { ok: violations.length === 0, violations };
}
