export const GAME_CHALLENGES = [
  {
    id: 'frame-budget-60',
    title: 'Compute a 60 FPS frame-time budget',
    requirements: [
      'Convert frames per second to milliseconds per frame.',
      'Compare CPU and GPU teaching times with that budget.',
      'Separate the calculated budget from a measured frame trace.',
    ],
    evaluation: [
      '60 FPS allows about 16.667 ms per frame.',
      'A teaching budget is not a GPU profiler capture.',
    ],
  },
  {
    id: 'fixed-timestep-120',
    title: 'Separate render rate from simulation rate',
    requirements: [
      'Name the fixed simulation step.',
      'Show that 120 rendered frames do not require 120 physics steps.',
      'Explain interpolation between simulation states.',
    ],
    evaluation: [
      'A 1/60 s step simulates 60 times per second.',
      'A 120 FPS renderer can draw twice per simulation step.',
    ],
  },
  {
    id: 'snapshot-bandwidth',
    title: 'Estimate snapshot bandwidth from tick rate and payload',
    requirements: [
      'Multiply players, bytes per snapshot, and ticks per second.',
      'Convert the product to a bit rate.',
      'Label the result as an estimate.',
    ],
    evaluation: [
      '32 players, 200 bytes, and 20 ticks produce 128000 bytes per second.',
      'The estimate is not a captured packet trace.',
    ],
  },
] as const;
