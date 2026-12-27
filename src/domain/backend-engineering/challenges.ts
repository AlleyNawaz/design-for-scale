export const BACKEND_CHALLENGES = [
  {
    id: 'idor-invoice',
    title: 'Stop an invoice IDOR on a backend API',
    requirements: [
      'Authenticate the caller on the server.',
      'Authorize the invoice against the caller tenant or owner.',
      'Return 404 or 403 without leaking another tenant record.',
    ],
    evaluation: [
      'Client route guards are not treated as the security boundary.',
      'The laboratory result is labeled educational.',
      'No live identity provider is claimed.',
    ],
  },
  {
    id: 'payment-idempotency',
    title: 'Make a payment retry safe after a timeout',
    requirements: [
      'Treat a timeout as an unknown outcome.',
      'Reuse the same idempotency key on retry.',
      'Return the first stored result for a repeated key.',
    ],
    evaluation: [
      'A second charge is rejected.',
      'The model does not claim a real payment processor ran.',
    ],
  },
  {
    id: 'pool-exhaustion',
    title: 'Recover from database connection pool exhaustion',
    requirements: [
      'Name the pool size and wait timeout.',
      'Fail new checkouts when the wait queue is full.',
      'Return connections after the request ends.',
    ],
    evaluation: [
      'The answer does not invent a production pool measurement.',
      'A leaked checkout is treated as a failure, not as spare capacity.',
    ],
  },
] as const;
