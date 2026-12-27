export const EMB_CHALLENGES = [
  {
    id: 'uart-9600-frame',
    title: 'Compute a 9600 baud 8N1 UART frame budget',
    requirements: [
      'Name start, data, parity, and stop bits.',
      'Compute bits per frame and frames per second.',
      'Separate the teaching baud rate from a measured serial capture.',
    ],
    evaluation: [
      '8N1 uses 10 bits per frame.',
      '9600 baud gives 960 frames per second in the ideal teaching model.',
    ],
  },
  {
    id: 'rms-three-tasks',
    title: 'Apply the rate-monotonic utilization bound to three periodic tasks',
    requirements: [
      'Compute each utilization as execution time divided by period.',
      'Compare the sum with n(2^(1/n) - 1).',
      'State that the bound is sufficient, not necessary.',
    ],
    evaluation: [
      'For three tasks the bound is about 0.779.',
      'A set above the bound is not automatically unschedulable.',
    ],
  },
  {
    id: 'battery-duty-cycle',
    title: 'Estimate battery life from capacity and average current',
    requirements: [
      'Convert capacity and current to matching units.',
      'Compute ideal hours as capacity divided by average current.',
      'Name a derating factor and a connectivity current spike.',
    ],
    evaluation: [
      '2000 mAh at 10 mA is 200 ideal hours.',
      'The laboratory result is not a measured battery discharge.',
    ],
  },
] as const;
