export const MATH_CHALLENGES = [
  {
    id: 'loop-invariant-sum',
    title: 'Prove a loop that sums an array',
    requirements: [
      'State the precondition and postcondition.',
      'Name the loop invariant.',
      'Show initialization, maintenance, and termination.',
    ],
    evaluation: [
      'The invariant mentions the partial sum already accumulated.',
      'The proof does not claim a measured runtime.',
    ],
  },
  {
    id: 'birthday-bound-ids',
    title: 'Estimate collision risk for random identifiers',
    requirements: [
      'Name the identifier space size.',
      'Use the birthday approximation or an exact product.',
      'Separate the theoretical probability from an empirical sample.',
    ],
    evaluation: [
      'The answer does not treat a probability as certainty.',
      'The teaching sample is labeled as a sample.',
    ],
  },
  {
    id: 'float-money',
    title: 'Reject binary floating point for a money total',
    requirements: [
      'Show that 0.1 + 0.2 is not exactly 0.3 in binary64.',
      'Recommend integer minor units or a decimal type.',
      'State the rounding limitation.',
    ],
    evaluation: [
      'The laboratory result is labeled as a floating-point observation.',
      'The answer does not invent a currency rounding rule that was not specified.',
    ],
  },
] as const;
