const LEGAL = {
  CREATED: ['AUTHORIZED', 'FAILED'],
  AUTHORIZED: ['CAPTURED', 'VOIDED'],
  CAPTURED: ['REFUNDED'],
  VOIDED: [],
  FAILED: [],
  REFUNDED: [],
};

export function createPaymentEngine() {
  const idem = new Map();
  const payments = new Map();
  return {
    create(key, id, amountCents) {
      if (idem.has(key)) return idem.get(key);
      const rec = { id, amountCents, status: 'CREATED' };
      payments.set(id, rec);
      idem.set(key, rec);
      return rec;
    },
    transition(id, next) {
      const rec = payments.get(id);
      if (!rec) throw new Error('Payment not found');
      if (!LEGAL[rec.status].includes(next)) {
        throw new Error(`Illegal transition ${rec.status} -> ${next}`);
      }
      rec.status = next;
      return rec;
    },
  };
}
