export function verifyContract(provider, required) { return required.filter((k) => !provider.includes(k)); }
