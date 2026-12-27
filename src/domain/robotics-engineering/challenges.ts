export const ROBOTICS_CHALLENGES = [
  {
    id: 'two-link-fk',
    title: 'Compute two-link forward kinematics',
    requirements: [
      'Use x = l1 cos(t1) + l2 cos(t1 + t2) and y = l1 sin(t1) + l2 sin(t1 + t2).',
      'Keep angles in radians inside the trigonometric functions.',
      'Separate the calculated pose from a measured robot pose.',
    ],
    evaluation: [
      'Links 1 m and 1 m at 0 deg and 90 deg place the tool at (1, 1).',
      'A teaching pose is not a measured encoder pose.',
    ],
  },
  {
    id: 'kalman-scalar',
    title: 'Run one scalar Kalman update',
    requirements: [
      'Predict the covariance with process noise.',
      'Compute the gain from predicted covariance and measurement noise.',
      'Update the estimate and the covariance.',
    ],
    evaluation: [
      'With x = 0, P = 1, Q = 0, R = 1, and z = 1, the gain is 0.5 and the estimate is 0.5.',
      'The laboratory is a scalar teaching filter, not a live localization stack.',
    ],
  },
  {
    id: 'diff-drive-odometry',
    title: 'Integrate equal-wheel odometry',
    requirements: [
      'Average the left and right wheel distances.',
      'Compute heading change from wheel difference and track width.',
      'Label the result as integrated odometry, not a map pose.',
    ],
    evaluation: [
      'Equal 1 m wheel travel with heading 0 keeps the heading and moves 1 m along x.',
      'Odometry drifts and is not a localization result by itself.',
    ],
  },
] as const;
