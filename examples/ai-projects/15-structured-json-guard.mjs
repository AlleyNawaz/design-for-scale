export function validateReplySchema(obj) { return Boolean(obj && typeof obj.answer === "string" && Array.isArray(obj.citations)); }
