export function hasRequiredFields(obj, fields) { return fields.every((f) => Object.prototype.hasOwnProperty.call(obj, f) && obj[f] !== undefined); }
