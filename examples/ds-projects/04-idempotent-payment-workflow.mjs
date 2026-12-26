// Project 04: Idempotent Payment Workflow (local simulation, zero real credentials)
export class IdempotentPaymentService {
  constructor() {
    this.keys = new Map();
    this.ledger = [];
    this.seq = 1;
  }

  charge(idempotencyKey, orderId, amountCents) {
    const existing = this.keys.get(idempotencyKey);
    if (existing) {
      if (existing.orderId !== orderId || existing.amountCents !== amountCents) {
        return { status: 409, error: 'idempotency_payload_mismatch' };
      }
      return { status: 200, replayed: true, payment: existing.response };
    }
    const payment = {
      paymentId: `pay_${this.seq++}`,
      orderId,
      amountCents,
      state: 'succeeded',
    };
    this.ledger.push(payment);
    this.keys.set(idempotencyKey, { orderId, amountCents, response: payment });
    return { status: 201, replayed: false, payment };
  }

  reconcileTotalCents() {
    return this.ledger.reduce((sum, p) => sum + p.amountCents, 0);
  }
}
