export type DoubleKind = 'real' | 'stub' | 'mock' | 'spy' | 'fake';

export interface PaymentRequest {
  amountCents: number;
  fail?: boolean;
}

export interface PaymentResult {
  ok: boolean;
  chargeId: string | null;
  calls: number;
  lastAmount: number | null;
  source: DoubleKind;
}

export function createPaymentDouble(kind: DoubleKind, injectFailure = false) {
  let calls = 0;
  let lastAmount: number | null = null;
  const ledger = new Map<string, number>();

  const charge = (request: PaymentRequest): PaymentResult => {
    calls += 1;
    lastAmount = request.amountCents;
    if (kind === 'stub') {
      return { ok: true, chargeId: 'stub-charge', calls, lastAmount, source: kind };
    }
    if (kind === 'mock') {
      const ok = request.amountCents === 2500 && !injectFailure && !request.fail;
      return { ok, chargeId: ok ? 'mock-charge' : null, calls, lastAmount, source: kind };
    }
    if (injectFailure || request.fail || request.amountCents <= 0) {
      return { ok: false, chargeId: null, calls, lastAmount, source: kind };
    }
    if (kind === 'fake') {
      const chargeId = `fake-${ledger.size + 1}`;
      ledger.set(chargeId, request.amountCents);
      return { ok: true, chargeId, calls, lastAmount, source: kind };
    }
    return { ok: true, chargeId: `real-${calls}`, calls, lastAmount, source: kind };
  };

  return {
    kind,
    charge,
    inspect: () => ({ calls, lastAmount, stored: [...ledger.entries()] }),
  };
}

export function explainDouble(kind: DoubleKind): string {
  if (kind === 'real') return 'The real dependency keeps its own rules. A failure here can be a network or service failure.';
  if (kind === 'stub') return 'A stub returns a canned success and does not prove the real dependency works.';
  if (kind === 'mock') return 'A mock checks that the caller sent the expected amount and can fail an unexpected call.';
  if (kind === 'spy') return 'A spy records calls and amounts so the test can inspect interaction without replacing all behavior.';
  return 'A fake keeps a simple in-memory ledger. It is closer to the real dependency than a stub, and still not a production payment network.';
}
