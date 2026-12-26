import crypto from 'node:crypto';

export function signAndVerifyEd25519(message, tamperedMessage = message) {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
  const sig = crypto.sign(null, Buffer.from(message), privateKey);
  const verified = crypto.verify(null, Buffer.from(tamperedMessage), publicKey, sig);
  return { verified, sha256: crypto.createHash('sha256').update(tamperedMessage).digest('hex') };
}
