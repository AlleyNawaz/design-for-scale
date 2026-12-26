import crypto from 'node:crypto';
import path from 'node:path';

const ALLOWED = new Set(['.png', '.pdf']);
const MAGIC_PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

export function createFileService(signingSecret) {
  return {
    validate(filename, bytes, maxBytes = 10_000_000) {
      const ext = path.extname(path.basename(filename)).toLowerCase();
      if (!ALLOWED.has(ext)) return { ok: false, error: 'disallowed_ext' };
      if (!bytes.length || bytes.length > maxBytes) return { ok: false, error: 'invalid_size' };
      if (ext === '.png' && !bytes.subarray(0, 4).equals(MAGIC_PNG)) return { ok: false, error: 'bad_magic' };
      return { ok: true, objectKey: `${crypto.randomUUID()}${ext}` };
    },
    signDownload(key, expSec) {
      const sig = crypto.createHmac('sha256', signingSecret).update(`${key}:${expSec}`).digest('hex');
      return { key, expSec, sig };
    },
    verifyDownload({ key, expSec, sig }, nowSec) {
      if (nowSec > expSec) return false;
      const expected = Buffer.from(crypto.createHmac('sha256', signingSecret).update(`${key}:${expSec}`).digest('hex'), 'hex');
      const actual = Buffer.from(sig, 'hex');
      return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
    },
  };
}
