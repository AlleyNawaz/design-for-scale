import crypto from 'node:crypto';

const MAGIC = { '.png': '89504e47', '.pdf': '25504446' };

export function validateUpload({ originalExt, headerHex, sizeBytes, maxBytes }) {
  const ext = String(originalExt).toLowerCase();
  if (!Object.hasOwn(MAGIC, ext)) return { ok: false, error: 'extension_denied' };
  if (!String(headerHex).toLowerCase().startsWith(MAGIC[ext])) return { ok: false, error: 'magic_mismatch' };
  if (sizeBytes > maxBytes || sizeBytes <= 0) return { ok: false, error: 'size_invalid' };
  return { ok: true, storageKey: `${crypto.randomUUID()}${ext}` };
}
