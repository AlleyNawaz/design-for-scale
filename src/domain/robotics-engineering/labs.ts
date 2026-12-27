import { roboticsFail, roboticsOk, type RoboticsLabResult } from './model';

function finite(value: number, name: string, min: number, max: number): string | null {
  if (!Number.isFinite(value)) return `${name} must be a finite number.`;
  if (value < min || value > max) return `${name} must be between ${min} and ${max}.`;
  return null;
}

function integer(value: number, name: string, min: number, max: number): string | null {
  const base = finite(value, name, min, max);
  if (base) return base;
  if (!Number.isInteger(value)) return `${name} must be an integer.`;
  return null;
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

function rotate2d(x: number, y: number, deg: number): { x: number; y: number } {
  const rad = degToRad(deg);
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return { x: c * x - s * y, y: s * x + c * y };
}

export function twoLinkForward(l1: number, l2: number, t1Deg: number, t2Deg: number): { x: number; y: number } {
  const t1 = degToRad(t1Deg);
  const t2 = degToRad(t2Deg);
  return {
    x: l1 * Math.cos(t1) + l2 * Math.cos(t1 + t2),
    y: l1 * Math.sin(t1) + l2 * Math.sin(t1 + t2),
  };
}

export function twoLinkJacobian(l1: number, l2: number, t1Deg: number, t2Deg: number) {
  const t1 = degToRad(t1Deg);
  const t12 = degToRad(t1Deg + t2Deg);
  const j11 = -l1 * Math.sin(t1) - l2 * Math.sin(t12);
  const j12 = -l2 * Math.sin(t12);
  const j21 = l1 * Math.cos(t1) + l2 * Math.cos(t12);
  const j22 = l2 * Math.cos(t12);
  return { j11, j12, j21, j22, det: j11 * j22 - j12 * j21 };
}

function inverseTwoLink(l1: number, l2: number, x: number, y: number, elbow: 'up' | 'down') {
  const r2 = x * x + y * y;
  const cos2 = (r2 - l1 * l1 - l2 * l2) / (2 * l1 * l2);
  if (cos2 < -1 - 1e-9 || cos2 > 1 + 1e-9) return null;
  const clamped = Math.min(1, Math.max(-1, cos2));
  const t2 = elbow === 'up' ? Math.acos(clamped) : -Math.acos(clamped);
  const k1 = l1 + l2 * Math.cos(t2);
  const k2 = l2 * Math.sin(t2);
  const t1 = Math.atan2(y, x) - Math.atan2(k2, k1);
  return { t1Deg: radToDeg(t1), t2Deg: radToDeg(t2), cos2: clamped };
}

const SUBSYSTEMS: Record<string, string> = {
  mechanical: 'links, joints, gearbox, chassis, and end effector',
  electrical: 'battery, power conversion, motor drivers, and wiring',
  sensing: 'encoders, IMU, cameras, LiDAR, and contact sensors',
  software: 'drivers, perception, localization, planning, and control',
  control: 'reference, feedback, error, and actuator command',
};

export function exploreAnatomy(subsystem: string): RoboticsLabResult {
  const detail = SUBSYSTEMS[subsystem];
  if (!detail) return roboticsFail('Subsystem must be mechanical, electrical, sensing, software, or control.');
  return roboticsOk(`${subsystem}: ${detail}`, [
    'A robot combines mechanical structure, electrical power, sensors, software, and control.',
    `${subsystem} covers ${detail}.`,
    'This explorer names teaching subsystems. It does not inspect a physical robot.',
  ]);
}

const FRAMES: Record<string, string> = {
  world: 'fixed teaching frame for the environment',
  base: 'frame attached to the robot chassis or manipulator base',
  joint: 'frame attached to a joint axis',
  sensor: 'frame attached to a LiDAR, IMU, or other sensing device',
  camera: 'frame attached to the camera optical center, used before a point is transformed into the base frame',
  tool: 'frame attached to the end effector',
  map: 'frame of a stored map',
  odom: 'frame that integrates wheel or visual odometry and can drift',
};

export function exploreFrames(frame: string): RoboticsLabResult {
  const detail = FRAMES[frame];
  if (!detail) return roboticsFail('Frame must be world, base, joint, sensor, camera, tool, map, or odom.');
  return roboticsOk(`${frame}: ${detail}`, [
    'A pose is meaningful only after the source frame and the target frame are named.',
    `The ${frame} frame is the ${detail}.`,
    'ROS 2 TF2 stores a tree of these frames. This explorer does not run TF2.',
  ]);
}

export function transform2dRobot(x: number, y: number, tx: number, ty: number, deg: number, scale: number): RoboticsLabResult {
  const values = [
    finite(x, 'X', -50, 50),
    finite(y, 'Y', -50, 50),
    finite(tx, 'Translate X', -50, 50),
    finite(ty, 'Translate Y', -50, 50),
    finite(deg, 'Rotation', -360, 360),
    finite(scale, 'Scale', 0.1, 10),
  ];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const sx = x * scale;
  const sy = y * scale;
  const rotated = rotate2d(sx, sy, deg);
  const outX = round(rotated.x + tx, 4);
  const outY = round(rotated.y + ty, 4);
  return roboticsOk(`(${outX}, ${outY})`, [
    'The teaching order is scale, then rotate, then translate.',
    `Scale ${scale} turns (${x}, ${y}) into (${round(sx, 4)}, ${round(sy, 4)}).`,
    `Rotation ${deg} deg then translation (${tx}, ${ty}) yields (${outX}, ${outY}).`,
    'This workbench does not command a robot.',
  ], false);
}

export function transform3dHomogeneous(x: number, y: number, z: number, tx: number, ty: number, tz: number, yawDeg: number): RoboticsLabResult {
  const values = [
    finite(x, 'X', -50, 50),
    finite(y, 'Y', -50, 50),
    finite(z, 'Z', -50, 50),
    finite(tx, 'Translate X', -50, 50),
    finite(ty, 'Translate Y', -50, 50),
    finite(tz, 'Translate Z', -50, 50),
    finite(yawDeg, 'Yaw', -360, 360),
  ];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const rotated = rotate2d(x, y, yawDeg);
  const outX = round(rotated.x + tx, 4);
  const outY = round(rotated.y + ty, 4);
  const outZ = round(z + tz, 4);
  return roboticsOk(`(${outX}, ${outY}, ${outZ})`, [
    'A homogeneous transform stores rotation and translation in one 4 by 4 matrix.',
    `Yaw ${yawDeg} deg about Z maps (${x}, ${y}, ${z}) to (${round(rotated.x, 4)}, ${round(rotated.y, 4)}, ${z}).`,
    `Translation (${tx}, ${ty}, ${tz}) yields (${outX}, ${outY}, ${outZ}).`,
    'This simulator does not publish a TF2 transform.',
  ], false);
}

export function simulateTwoLink(l1: number, l2: number, t1: number, t2: number): RoboticsLabResult {
  const values = [
    finite(l1, 'Link 1', 0.1, 5),
    finite(l2, 'Link 2', 0.1, 5),
    finite(t1, 'Joint 1', -180, 180),
    finite(t2, 'Joint 2', -180, 180),
  ];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const pose = twoLinkForward(l1, l2, t1, t2);
  return roboticsOk(`tool (${round(pose.x, 4)}, ${round(pose.y, 4)}) m`, [
    'Planar forward kinematics uses x = l1 cos(t1) + l2 cos(t1 + t2).',
    'The matching y equation uses sine of the same angles.',
    `Links ${l1} m and ${l2} m at ${t1} deg and ${t2} deg place the tool at (${round(pose.x, 4)}, ${round(pose.y, 4)}) m.`,
    'This simulator does not move a physical arm.',
  ], false);
}

export function calculateForwardKinematics(l1: number, l2: number, t1: number, t2: number): RoboticsLabResult {
  return simulateTwoLink(l1, l2, t1, t2);
}

export function calculateInverseKinematics(l1: number, l2: number, x: number, y: number, elbow: string): RoboticsLabResult {
  const values = [
    finite(l1, 'Link 1', 0.1, 5),
    finite(l2, 'Link 2', 0.1, 5),
    finite(x, 'Target X', -10, 10),
    finite(y, 'Target Y', -10, 10),
  ];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  if (elbow !== 'up' && elbow !== 'down') return roboticsFail('Elbow must be up or down.');
  const reach = Math.hypot(x, y);
  const minReach = Math.abs(l1 - l2);
  const maxReach = l1 + l2;
  if (reach < minReach - 1e-9 || reach > maxReach + 1e-9) {
    return roboticsFail(`target radius ${round(reach, 4)} m is outside [${round(minReach, 4)}, ${round(maxReach, 4)}] m`, [
      'A planar two-link arm can reach only the annulus between |l1 - l2| and l1 + l2.',
    ]);
  }
  const solved = inverseTwoLink(l1, l2, x, y, elbow);
  if (!solved) return roboticsFail('The target is unreachable for these link lengths.');
  const check = twoLinkForward(l1, l2, solved.t1Deg, solved.t2Deg);
  return roboticsOk(`t1 ${round(solved.t1Deg, 4)} deg, t2 ${round(solved.t2Deg, 4)} deg`, [
    `cos(t2) = (x^2 + y^2 - l1^2 - l2^2) / (2 l1 l2) = ${round(solved.cos2, 4)}.`,
    `Elbow ${elbow} gives t2 ${round(solved.t2Deg, 4)} deg and t1 ${round(solved.t1Deg, 4)} deg.`,
    `Forward kinematics of that solution returns (${round(check.x, 4)}, ${round(check.y, 4)}) m.`,
    'Two elbow solutions can exist. This workbench reports the requested elbow only.',
  ], false);
}

export function visualizeWorkspace(l1: number, l2: number, radius: number): RoboticsLabResult {
  const values = [finite(l1, 'Link 1', 0.1, 5), finite(l2, 'Link 2', 0.1, 5), finite(radius, 'Radius', 0, 12)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const minReach = Math.abs(l1 - l2);
  const maxReach = l1 + l2;
  const reachable = radius >= minReach - 1e-9 && radius <= maxReach + 1e-9;
  if (!reachable) {
    return roboticsFail(`radius ${radius} m is outside [${round(minReach, 4)}, ${round(maxReach, 4)}] m`, [
      'Workspace is the set of reachable tool positions.',
      `Equal or unequal links still bound reach by |l1 - l2| and l1 + l2.`,
    ]);
  }
  return roboticsOk(`reachable, annulus ${round(minReach, 4)} to ${round(maxReach, 4)} m`, [
    `Minimum reach is |${l1} - ${l2}| = ${round(minReach, 4)} m.`,
    `Maximum reach is ${l1} + ${l2} = ${round(maxReach, 4)} m.`,
    `Radius ${radius} m lies inside that annulus.`,
    'Joint limits can shrink the practical workspace. This visualizer uses link lengths only.',
  ], false);
}

export function demonstrateSingularity(l1: number, l2: number, t1: number, t2: number, qd1: number, qd2: number): RoboticsLabResult {
  const values = [
    finite(l1, 'Link 1', 0.1, 5),
    finite(l2, 'Link 2', 0.1, 5),
    finite(t1, 'Joint 1', -180, 180),
    finite(t2, 'Joint 2', -180, 180),
    finite(qd1, 'Joint 1 speed', -10, 10),
    finite(qd2, 'Joint 2 speed', -10, 10),
  ];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const jac = twoLinkJacobian(l1, l2, t1, t2);
  const vx = jac.j11 * qd1 + jac.j12 * qd2;
  const vy = jac.j21 * qd1 + jac.j22 * qd2;
  if (Math.abs(jac.det) < 1e-6) {
    return roboticsFail(`singular, det J ${round(jac.det, 6)}`, [
      'A planar two-link arm is singular when the elbow is fully stretched or fully folded.',
      'At a singularity the Jacobian loses rank and some tool velocities are unavailable.',
      'Joint speed can still be large while tool speed stays near zero along the lost direction.',
    ]);
  }
  return roboticsOk(`tool velocity (${round(vx, 4)}, ${round(vy, 4)}) m/s, det J ${round(jac.det, 4)}`, [
    'Joint velocities map to tool velocity through the Jacobian: v = J qdot.',
    `At t1 ${t1} deg and t2 ${t2} deg the determinant is ${round(jac.det, 4)}.`,
    `Joint speeds ${qd1} and ${qd2} rad/s produce (${round(vx, 4)}, ${round(vy, 4)}) m/s.`,
    'This demonstrator uses a teaching Jacobian. It does not invert a physical controller.',
  ], false);
}

export function calculateDynamics(mass: number, g: number, lc: number, thetaDeg: number): RoboticsLabResult {
  const values = [
    finite(mass, 'Mass', 0.01, 50),
    finite(g, 'Gravity', 0, 20),
    finite(lc, 'Center of mass', 0.01, 5),
    finite(thetaDeg, 'Joint angle', -180, 180),
  ];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const torque = mass * g * lc * Math.cos(degToRad(thetaDeg));
  return roboticsOk(`gravity torque ${round(torque, 4)} N.m`, [
    'The teaching convention measures the joint angle from the horizontal. Angle 0 means the link is horizontal.',
    'Gravity torque is m g lc cos(theta). Kinematics ignores mass. Dynamics does not.',
    `${mass} kg, g ${g} m/s^2, lc ${lc} m, and ${thetaDeg} deg give ${round(torque, 4)} N.m.`,
    'This calculator ignores friction, inertia coupling, and a real actuator.',
  ], false);
}

export function simulatePid(reference: number, measurement: number, kp: number, ki: number, kd: number, dt: number, integral: number, prevError: number): RoboticsLabResult {
  const values = [
    finite(reference, 'Reference', -100, 100),
    finite(measurement, 'Measurement', -100, 100),
    finite(kp, 'Kp', 0, 50),
    finite(ki, 'Ki', 0, 50),
    finite(kd, 'Kd', 0, 50),
    finite(dt, 'dt', 0.001, 1),
    finite(integral, 'Integral', -100, 100),
    finite(prevError, 'Previous error', -100, 100),
  ];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const error = reference - measurement;
  const nextIntegral = integral + error * dt;
  const derivative = (error - prevError) / dt;
  const output = kp * error + ki * nextIntegral + kd * derivative;
  return roboticsOk(`error ${round(error, 4)}, output ${round(output, 4)}`, [
    'Error is reference minus measurement.',
    `The teaching update uses integral ${round(nextIntegral, 4)} and derivative ${round(derivative, 4)}.`,
    `u = Kp e + Ki integral + Kd derivative = ${round(output, 4)}.`,
    'This simulator does not drive a motor. Units follow the learner inputs.',
  ], false);
}

export function tunePid(kp: number, ki: number, kd: number, overshoot: number, settling: number): RoboticsLabResult {
  const values = [
    finite(kp, 'Kp', 0, 50),
    finite(ki, 'Ki', 0, 50),
    finite(kd, 'Kd', 0, 50),
    finite(overshoot, 'Overshoot', 0, 100),
    finite(settling, 'Settling time', 0, 60),
  ];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  if (kp === 0 && ki === 0 && kd === 0) return roboticsFail('At least one gain must be positive.');
  const notes: string[] = [
    'Raising Kp usually speeds the response and can increase overshoot.',
    'Integral action removes steady-state error and can add overshoot or windup.',
    'Derivative action damps the response and can amplify measurement noise.',
  ];
  if (overshoot > 20) notes.push(`Overshoot ${overshoot} percent is high. Reduce Kp or raise Kd.`);
  if (settling > 5) notes.push(`Settling time ${settling} s is slow. Raise Kp if the plant stays stable.`);
  if (overshoot <= 20 && settling <= 5) notes.push('The supplied teaching metrics are inside the classroom window.');
  return roboticsOk(`Kp ${kp}, Ki ${ki}, Kd ${kd}, overshoot ${overshoot} percent, settle ${settling} s`, [
    ...notes,
    'These metrics are learner-supplied teaching values, not a measured step response.',
  ], false);
}

export function simulateSensorNoise(truth: number, noise: number, seed: number): RoboticsLabResult {
  const values = [finite(truth, 'Truth', -100, 100), finite(noise, 'Noise amplitude', 0, 20), integer(seed, 'Seed', 1, 9999)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  if (noise === 0) {
    return roboticsOk(`measurement ${round(truth, 4)}`, [
      'Zero noise returns the true teaching value.',
      'A real sensor still has bias, delay, and quantization even when this laboratory sets noise to zero.',
    ], false);
  }
  const unit = ((seed * 1103515245 + 12345) >>> 0) / 4294967296;
  const signed = unit * 2 - 1;
  const measurement = truth + signed * noise;
  return roboticsOk(`measurement ${round(measurement, 4)}`, [
    'Sensor noise is the difference between the true value and the reported value.',
    `Seed ${seed} produces a deterministic teaching offset of ${round(signed * noise, 4)}.`,
    `Measurement ${round(measurement, 4)} is synthetic. It is not a physical sensor reading.`,
  ], false);
}

export function fuseSensors(a: number, varA: number, b: number, varB: number): RoboticsLabResult {
  const values = [
    finite(a, 'Sensor A', -100, 100),
    finite(varA, 'Variance A', 0.001, 100),
    finite(b, 'Sensor B', -100, 100),
    finite(varB, 'Variance B', 0.001, 100),
  ];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const weightA = 1 / varA;
  const weightB = 1 / varB;
  const fused = (weightA * a + weightB * b) / (weightA + weightB);
  const fusedVar = 1 / (weightA + weightB);
  return roboticsOk(`fused ${round(fused, 4)}, variance ${round(fusedVar, 4)}`, [
    'Independent Gaussian measurements fuse by inverse-variance weighting.',
    `Weights are 1/${varA} and 1/${varB}.`,
    `The fused estimate is ${round(fused, 4)} with variance ${round(fusedVar, 4)}.`,
    'This demonstrator assumes independent sensors. A shared bias breaks that assumption.',
  ], false);
}

export function simulateKalman(x: number, p: number, q: number, r: number, z: number): RoboticsLabResult {
  const values = [
    finite(x, 'Estimate', -100, 100),
    finite(p, 'Covariance', 0.0001, 100),
    finite(q, 'Process noise', 0, 100),
    finite(r, 'Measurement noise', 0.0001, 100),
    finite(z, 'Measurement', -100, 100),
  ];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const predictedP = p + q;
  const gain = predictedP / (predictedP + r);
  const updated = x + gain * (z - x);
  const updatedP = (1 - gain) * predictedP;
  return roboticsOk(`gain ${round(gain, 4)}, estimate ${round(updated, 4)}, covariance ${round(updatedP, 4)}`, [
    'Predict: the teaching model keeps the state and adds process noise to covariance.',
    `Predicted covariance is ${round(predictedP, 4)}. Gain K = P / (P + R) = ${round(gain, 4)}.`,
    `Updated estimate is ${round(updated, 4)}. Updated covariance is ${round(updatedP, 4)}.`,
    'This is a scalar teaching Kalman filter. It is not a live localization stack.',
  ], false);
}

export function simulateOdometry(left: number, right: number, track: number, thetaDeg: number): RoboticsLabResult {
  const values = [
    finite(left, 'Left travel', -10, 10),
    finite(right, 'Right travel', -10, 10),
    finite(track, 'Track width', 0.05, 5),
    finite(thetaDeg, 'Heading', -360, 360),
  ];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const distance = (left + right) / 2;
  const dTheta = (right - left) / track;
  const mid = degToRad(thetaDeg) + dTheta / 2;
  const x = distance * Math.cos(mid);
  const y = distance * Math.sin(mid);
  const heading = thetaDeg + radToDeg(dTheta);
  return roboticsOk(`x ${round(x, 4)} m, y ${round(y, 4)} m, heading ${round(heading, 4)} deg`, [
    'Distance is the average of left and right wheel travel.',
    `Heading change is (right - left) / track = ${round(radToDeg(dTheta), 4)} deg.`,
    'The midpoint heading integrates the planar pose.',
    'Odometry drifts. It is not a map-based localization result.',
  ], false);
}

export function exploreOccupancy(prior: number, hit: boolean, logOddsHit: number): RoboticsLabResult {
  const values = [finite(prior, 'Prior occupancy', 0.01, 0.99), finite(logOddsHit, 'Hit log odds', 0.1, 5)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const priorLog = Math.log(prior / (1 - prior));
  const nextLog = priorLog + (hit ? logOddsHit : -logOddsHit);
  const next = 1 / (1 + Math.exp(-nextLog));
  return roboticsOk(`occupancy ${round(next, 4)}`, [
    'An occupancy grid stores a probability that a cell is occupied.',
    `Prior ${prior} has log odds ${round(priorLog, 4)}.`,
    `${hit ? 'A hit' : 'A miss'} updates the cell to occupancy ${round(next, 4)}.`,
    'This explorer is a one-cell teaching update. It does not build a live map.',
  ], false);
}

export function demonstrateSlam(poseError: number, loopClosed: boolean): RoboticsLabResult {
  const err = finite(poseError, 'Pose error', 0, 20);
  if (err) return roboticsFail(err);
  if (loopClosed) {
    const corrected = poseError * 0.2;
    return roboticsOk(`loop closed, pose error ${round(corrected, 4)} m`, [
      'SLAM estimates the robot pose while building a map.',
      'A loop closure recognizes a previously seen place and reduces accumulated drift.',
      `Teaching pose error falls from ${poseError} m to ${round(corrected, 4)} m.`,
      'This demonstrator does not run visual SLAM or LiDAR SLAM.',
    ], false);
  }
  return roboticsOk(`open loop, pose error ${round(poseError, 4)} m`, [
    'Without a loop closure, odometry drift stays in the pose estimate.',
    `Open-loop teaching pose error remains ${poseError} m.`,
    'Mapping and localization are coupled. A wrong pose writes a wrong map.',
  ], false);
}

export function exploreLidar(range: number, bearingDeg: number): RoboticsLabResult {
  const values = [finite(range, 'Range', 0.05, 50), finite(bearingDeg, 'Bearing', -180, 180)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const rad = degToRad(bearingDeg);
  const x = range * Math.cos(rad);
  const y = range * Math.sin(rad);
  return roboticsOk(`point (${round(x, 4)}, ${round(y, 4)}) m`, [
    'A polar LiDAR return converts to Cartesian coordinates by x = r cos(theta) and y = r sin(theta).',
    `Range ${range} m at ${bearingDeg} deg is (${round(x, 4)}, ${round(y, 4)}) m in the sensor frame.`,
    'This explorer uses one synthetic return. It does not read a LiDAR.',
  ], false);
}

export function demonstrateCamera(fx: number, fy: number, cx: number, cy: number, x: number, y: number, z: number): RoboticsLabResult {
  const values = [
    finite(fx, 'fx', 1, 5000),
    finite(fy, 'fy', 1, 5000),
    finite(cx, 'cx', 0, 4000),
    finite(cy, 'cy', 0, 4000),
    finite(x, 'Camera X', -20, 20),
    finite(y, 'Camera Y', -20, 20),
    finite(z, 'Camera Z', 0.05, 50),
  ];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const u = fx * (x / z) + cx;
  const v = fy * (y / z) + cy;
  return roboticsOk(`pixel (${round(u, 4)}, ${round(v, 4)})`, [
    'The pinhole model maps a camera-frame point by u = fx X/Z + cx and v = fy Y/Z + cy.',
    `Z must be positive. This point has Z ${z} m.`,
    `Pixel (${round(u, 4)}, ${round(v, 4)}) is a teaching projection, not a calibrated camera capture.`,
  ], false);
}

export function exploreVisualOdometry(dxPx: number, focal: number, depth: number): RoboticsLabResult {
  const values = [finite(dxPx, 'Pixel shift', -500, 500), finite(focal, 'Focal length', 1, 5000), finite(depth, 'Depth', 0.05, 50)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const dx = (dxPx * depth) / focal;
  return roboticsOk(`lateral motion ${round(dx, 4)} m`, [
    'A teaching visual-odometry step converts a pixel shift into meters by dx = pixelShift * depth / focal.',
    `${dxPx} px at depth ${depth} m and focal ${focal} px is ${round(dx, 4)} m.`,
    'This explorer ignores rotation, scale drift, and feature tracking failure.',
  ], false);
}

const ROS_ROLES: Record<string, string> = {
  node: 'a process participant that owns publishers, subscribers, services, or actions',
  topic: 'a named stream with a message type',
  publisher: 'a node endpoint that sends messages on a topic',
  subscriber: 'a node endpoint that receives messages on a topic',
  service: 'a request and reply interaction',
  action: 'a long-running goal with feedback and a result',
};

export function exploreRosNodes(role: string): RoboticsLabResult {
  const detail = ROS_ROLES[role];
  if (!detail) return roboticsFail('Role must be node, topic, publisher, subscriber, service, or action.');
  return roboticsOk(`${role}: ${detail}`, [
    'ROS 2 organizes robot software as nodes that communicate through topics, services, and actions.',
    `${role} is ${detail}.`,
    'This explorer does not start a ROS 2 graph. Actual execution needs a ROS 2 environment.',
  ]);
}

export function simulateRosPubSub(published: number, received: number, queue: number): RoboticsLabResult {
  const values = [integer(published, 'Published', 0, 100), integer(received, 'Received', 0, 100), integer(queue, 'Queue depth', 1, 100)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  if (received > published) return roboticsFail('Received count cannot exceed published count.');
  const dropped = Math.max(0, published - received - queue);
  return roboticsOk(`published ${published}, received ${received}, dropped ${dropped}`, [
    'A topic decouples publishers from subscribers.',
    'A queue that is too small can drop messages when the subscriber is slow.',
    `${published} published and ${received} received leave ${dropped} dropped after a queue of ${queue}.`,
    'This simulator does not create a ROS 2 publisher or subscriber.',
  ]);
}

export function exploreRosQos(pubReliability: string, subReliability: string, pubDurability: string, subDurability: string): RoboticsLabResult {
  const reliabilities = new Set(['reliable', 'best_effort']);
  const durabilities = new Set(['volatile', 'transient_local']);
  if (!reliabilities.has(pubReliability) || !reliabilities.has(subReliability)) {
    return roboticsFail('Reliability must be reliable or best_effort.');
  }
  if (!durabilities.has(pubDurability) || !durabilities.has(subDurability)) {
    return roboticsFail('Durability must be volatile or transient_local.');
  }
  if (pubReliability === 'best_effort' && subReliability === 'reliable') {
    return roboticsFail('incompatible: reliable subscriber cannot use a best_effort publisher', [
      'ROS 2 reliability is compatible when the publisher is at least as reliable as the subscriber.',
    ]);
  }
  if (pubDurability === 'volatile' && subDurability === 'transient_local') {
    return roboticsFail('incompatible: transient_local subscriber cannot use a volatile publisher', [
      'A late-joining subscriber that asks for transient local history needs a publisher that keeps that history.',
    ]);
  }
  return roboticsOk(`compatible ${pubReliability}/${subReliability} and ${pubDurability}/${subDurability}`, [
    'QoS policies include reliability, durability, history, deadline, and liveliness.',
    'A best_effort publisher can serve a best_effort subscriber. A reliable publisher can serve either subscriber reliability.',
    'This explorer checks two policies. It does not negotiate a live DDS match.',
  ]);
}

export function exploreTf2(parentX: number, childX: number): RoboticsLabResult {
  const values = [finite(parentX, 'Parent X', -50, 50), finite(childX, 'Child local X', -50, 50)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const worldX = parentX + childX;
  return roboticsOk(`world X ${round(worldX, 4)}`, [
    'TF2 composes a child pose with its parent pose.',
    `Parent X ${parentX} plus local child X ${childX} is world X ${round(worldX, 4)} on this 1D teaching tree.`,
    'A real TF2 lookup also needs timestamps and a complete frame tree. This explorer does not run TF2.',
  ], false);
}

const FSM: Record<string, Record<string, string>> = {
  idle: { start: 'navigate', estop: 'fault' },
  navigate: { arrive: 'act', blocked: 'recover', estop: 'fault' },
  act: { done: 'idle', fail: 'recover', estop: 'fault' },
  recover: { clear: 'navigate', fail: 'fault', estop: 'fault' },
  fault: { reset: 'idle' },
};

export function simulateRobotFsm(state: string, event: string): RoboticsLabResult {
  const row = FSM[state];
  if (!row) return roboticsFail('State must be idle, navigate, act, recover, or fault.');
  const next = row[event];
  if (!next) return roboticsFail(`event ${event} is illegal in state ${state}`);
  return roboticsOk(`${state} -> ${next}`, [
    'A finite state machine allows only declared transitions.',
    `Event ${event} moves the teaching robot from ${state} to ${next}.`,
    'An emergency stop forces the fault state from every active state except fault itself.',
  ]);
}

export function exploreBehaviorTree(battery: number, localized: boolean, goal: boolean): RoboticsLabResult {
  const err = finite(battery, 'Battery', 0, 100);
  if (err) return roboticsFail(err);
  if (battery < 15) {
    return roboticsOk('dock', [
      'A behavior tree ticks children and returns success, failure, or running.',
      'Low battery is a higher-priority fallback than the mission.',
      'This explorer does not run a behavior-tree library.',
    ]);
  }
  if (!localized) {
    return roboticsOk('localize', [
      'The mission sequence fails until localization succeeds.',
      'A robot that is not localized should not start navigation.',
    ]);
  }
  if (!goal) return roboticsOk('navigate', ['A localized robot without a completed goal continues navigation.']);
  return roboticsOk('act', ['Battery, localization, and goal checks passed. The teaching tree selects the act leaf.']);
}

const WALLS = new Set(['1,1', '1,2', '2,1', '3,3']);

export function findRobotPathAstar(sx: number, sy: number, gx: number, gy: number): RoboticsLabResult {
  const values = [integer(sx, 'Start X', 0, 4), integer(sy, 'Start Y', 0, 4), integer(gx, 'Goal X', 0, 4), integer(gy, 'Goal Y', 0, 4)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const start = `${sx},${sy}`;
  const goal = `${gx},${gy}`;
  if (WALLS.has(start) || WALLS.has(goal)) return roboticsFail('Start or goal is occupied.');
  const key = (x: number, y: number) => `${x},${y}`;
  const open: Array<{ x: number; y: number; g: number; f: number }> = [{ x: sx, y: sy, g: 0, f: Math.abs(gx - sx) + Math.abs(gy - sy) }];
  const came = new Map<string, string>();
  const best = new Map<string, number>([[start, 0]]);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (open.length > 0) {
    open.sort((a, b) => a.f - b.f || a.g - b.g);
    const current = open.shift()!;
    if (current.x === gx && current.y === gy) {
      const path = [goal];
      let cursor = goal;
      while (cursor !== start) {
        cursor = came.get(cursor)!;
        path.push(cursor);
      }
      path.reverse();
      return roboticsOk(`cost ${current.g}, path ${path.join(' -> ')}`, [
        'A* expands the open cell with the smallest f = g + h.',
        'This teaching grid is 5 by 5 with walls at 1,1 1,2 2,1 and 3,3. Step cost is 1. The heuristic is Manhattan distance.',
        `Path cost is ${current.g}.`,
        'This workbench does not drive a mobile robot.',
      ]);
    }
    for (const [dx, dy] of dirs) {
      const nx = current.x + dx;
      const ny = current.y + dy;
      if (nx < 0 || ny < 0 || nx > 4 || ny > 4 || WALLS.has(key(nx, ny))) continue;
      const g = current.g + 1;
      const id = key(nx, ny);
      if (g < (best.get(id) ?? Infinity)) {
        best.set(id, g);
        came.set(id, key(current.x, current.y));
        open.push({ x: nx, y: ny, g, f: g + Math.abs(gx - nx) + Math.abs(gy - ny) });
      }
    }
  }
  return roboticsFail('No path exists on the teaching grid.');
}

export function simulateRrt(seed: number, samples: number): RoboticsLabResult {
  const values = [integer(seed, 'Seed', 1, 9999), integer(samples, 'Samples', 4, 40)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  let state = seed >>> 0;
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const nodes = [{ x: 0, y: 0 }];
  for (let i = 0; i < samples; i += 1) {
    const sample = { x: next() * 4, y: next() * 4 };
    if (sample.x > 1.5 && sample.x < 2.5 && sample.y > 1.5 && sample.y < 2.5) continue;
    let nearest = nodes[0];
    let best = Infinity;
    for (const node of nodes) {
      const d = Math.hypot(node.x - sample.x, node.y - sample.y);
      if (d < best) {
        best = d;
        nearest = node;
      }
    }
    const step = Math.min(0.6, best);
    const angle = Math.atan2(sample.y - nearest.y, sample.x - nearest.x);
    nodes.push({ x: nearest.x + step * Math.cos(angle), y: nearest.y + step * Math.sin(angle) });
  }
  const last = nodes[nodes.length - 1];
  return roboticsOk(`nodes ${nodes.length}, tip (${round(last.x, 4)}, ${round(last.y, 4)})`, [
    'RRT grows a tree by sampling free space and extending the nearest node.',
    `Seed ${seed} and ${samples} samples produced ${nodes.length} nodes. The square obstacle rejects samples inside 1.5 to 2.5.`,
    'This simulator is a deterministic teaching RRT. It does not plan a physical robot path.',
  ], false);
}

export function avoidObstacle(distance: number, stop: number, slow: number): RoboticsLabResult {
  const values = [finite(distance, 'Distance', 0, 20), finite(stop, 'Stop distance', 0.05, 5), finite(slow, 'Slow distance', 0.1, 10)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  if (slow <= stop) return roboticsFail('Slow distance must be greater than stop distance.');
  if (distance <= stop) return roboticsOk('stop', ['The obstacle is inside the stop distance.', 'This simulator does not read a real range sensor.']);
  if (distance <= slow) return roboticsOk('slow', ['The obstacle is inside the slow zone and outside the stop zone.']);
  return roboticsOk('cruise', ['The obstacle is outside the slow zone. The teaching robot keeps cruise speed.']);
}

export function planTrajectory(distance: number, vmax: number, amax: number): RoboticsLabResult {
  const values = [finite(distance, 'Distance', 0.01, 50), finite(vmax, 'Max speed', 0.01, 10), finite(amax, 'Max acceleration', 0.01, 10)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const tAccelFull = vmax / amax;
  const dAccelFull = 0.5 * amax * tAccelFull * tAccelFull;
  if (2 * dAccelFull >= distance) {
    const peak = Math.sqrt(distance * amax);
    const time = 2 * (peak / amax);
    return roboticsOk(`triangular, peak ${round(peak, 4)} m/s, time ${round(time, 4)} s`, [
      'If the move is too short to reach vmax, the teaching profile is triangular.',
      `Peak speed is sqrt(distance * amax) = ${round(peak, 4)} m/s.`,
      'This workbench ignores jerk limits and a real actuator.',
    ], false);
  }
  const tCruise = (distance - 2 * dAccelFull) / vmax;
  const time = 2 * tAccelFull + tCruise;
  return roboticsOk(`trapezoid, cruise ${vmax} m/s, time ${round(time, 4)} s`, [
    'A trapezoidal profile accelerates, cruises at vmax, then decelerates.',
    `Time is ${round(time, 4)} s for ${distance} m.`,
    'This workbench does not execute a manipulator or mobile-robot trajectory.',
  ], false);
}

export function simulateDiffDrive(left: number, right: number, track: number, wheel: number): RoboticsLabResult {
  const values = [
    finite(left, 'Left speed', -20, 20),
    finite(right, 'Right speed', -20, 20),
    finite(track, 'Track width', 0.05, 5),
    finite(wheel, 'Wheel radius', 0.01, 1),
  ];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const v = wheel * (left + right) / 2;
  const omega = wheel * (right - left) / track;
  return roboticsOk(`v ${round(v, 4)} m/s, omega ${round(omega, 4)} rad/s`, [
    'Differential drive uses v = r (wl + wr) / 2 and omega = r (wr - wl) / L.',
    `Wheel speeds ${left} and ${right} rad/s give v ${round(v, 4)} m/s and omega ${round(omega, 4)} rad/s.`,
    'Equal wheel speeds drive straight. Opposite speeds spin in place.',
    'This simulator does not command motors.',
  ], false);
}

export function simulatePickPlace(objectX: number, objectY: number, l1: number, l2: number, grip: boolean): RoboticsLabResult {
  if (!grip) return roboticsFail('Gripper is open. A pick requires a closed grasp command after the pose is reached.');
  const solved = calculateInverseKinematics(l1, l2, objectX, objectY, 'up');
  if (!solved.ok) return solved;
  return roboticsOk(`pick at (${objectX}, ${objectY}), ${solved.output}`, [
    'A pick needs object localization, inverse kinematics, a collision-free approach, and a grasp.',
    solved.output,
    'This simulator does not move a physical arm or close a real gripper.',
  ], false);
}

export function coordinateMultiRobot(robots: number, tasks: number, failed: number): RoboticsLabResult {
  const values = [integer(robots, 'Robots', 1, 20), integer(tasks, 'Tasks', 1, 40), integer(failed, 'Failed robots', 0, 20)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  if (failed >= robots) return roboticsFail('Every robot has failed. The fleet cannot accept tasks.');
  const available = robots - failed;
  const assigned = Math.min(available, tasks);
  return roboticsOk(`available ${available}, assigned ${assigned}`, [
    'A fleet assigns at most one teaching task to each available robot in this simple model.',
    `${failed} failed robots leave ${available} available.`,
    `${tasks} tasks produce ${assigned} assignments.`,
    'This simulator does not run a fleet manager or a radio network.',
  ]);
}

export function demonstrateDrone(rollDeg: number, thrust: number, mass: number): RoboticsLabResult {
  const values = [finite(rollDeg, 'Roll', -30, 30), finite(thrust, 'Thrust', 0, 80), finite(mass, 'Mass', 0.1, 20)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const hover = mass * 9.81;
  const vertical = thrust * Math.cos(degToRad(rollDeg));
  if (thrust + 1e-9 < hover * 0.5) {
    return roboticsFail('thrust is too low for a safe teaching hover model', [
      'A multirotor needs enough collective thrust to oppose weight.',
      'This demonstrator is educational. It does not fly a drone or authorize a flight.',
    ]);
  }
  return roboticsOk(`hover weight ${round(hover, 4)} N, vertical thrust ${round(vertical, 4)} N`, [
    'Hover weight is mass times gravity.',
    `Roll ${rollDeg} deg reduces vertical thrust to thrust cos(roll).`,
    `Teaching vertical thrust is ${round(vertical, 4)} N against weight ${round(hover, 4)} N.`,
    'This demonstrator does not fly a drone. Do not treat it as a flight controller.',
  ], false);
}

export function calculateBattery(voltage: number, ampHours: number, watts: number): RoboticsLabResult {
  const values = [finite(voltage, 'Voltage', 1, 60), finite(ampHours, 'Amp hours', 0.1, 200), finite(watts, 'Power', 0.1, 2000)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const wattHours = voltage * ampHours;
  const hours = wattHours / watts;
  return roboticsOk(`${round(wattHours, 4)} Wh, ${round(hours, 4)} h`, [
    'Energy in watt hours is voltage times amp hours.',
    `${voltage} V times ${ampHours} Ah is ${round(wattHours, 4)} Wh.`,
    `At ${watts} W the teaching runtime is ${round(hours, 4)} h.`,
    'Real runtime is lower because of discharge limits, temperature, and aging. This is not a measured battery test.',
  ], false);
}

export function simulateRobotLatency(oneWay: number, processMs: number, hz: number): RoboticsLabResult {
  const values = [finite(oneWay, 'One-way delay', 0, 500), finite(processMs, 'Process time', 0, 500), finite(hz, 'Control rate', 1, 1000)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const period = 1000 / hz;
  const total = oneWay + processMs;
  if (total > period) {
    return roboticsFail(`latency ${round(total, 4)} ms exceeds the ${round(period, 4)} ms control period`, [
      'A control loop must finish sensing, communication, and actuation inside its period.',
    ]);
  }
  return roboticsOk(`latency ${round(total, 4)} ms within ${round(period, 4)} ms`, [
    `${hz} Hz allows ${round(period, 4)} ms per cycle.`,
    `One-way delay ${oneWay} ms plus process time ${processMs} ms is ${round(total, 4)} ms.`,
    'These delays are teaching values. They are not a captured robot network trace.',
  ], false);
}

export function recoverRobotFault(fault: string, watchdog: boolean): RoboticsLabResult {
  const known = new Set(['sensor', 'actuator', 'comms', 'none']);
  if (!known.has(fault)) return roboticsFail('Fault must be sensor, actuator, comms, or none.');
  if (fault === 'none') return roboticsOk('nominal', ['No fault is active. The teaching robot stays in the nominal state.']);
  if (!watchdog) {
    return roboticsFail(`${fault} fault with watchdog disabled`, [
      'A watchdog must expire into a safe state when a required heartbeat stops.',
    ]);
  }
  const action = fault === 'sensor' ? 'hold and request a second sensor' : fault === 'actuator' ? 'cut torque and brake' : 'stop and wait for a reconnect';
  return roboticsOk(`${fault} fault -> ${action}`, [
    'Fault recovery names the failed subsystem and the safe action.',
    `The teaching response is: ${action}.`,
    'This simulator does not certify a safety function.',
  ]);
}

export function demonstrateSafetyZone(distance: number, zone: number, speed: number): RoboticsLabResult {
  const values = [finite(distance, 'Human distance', 0, 20), finite(zone, 'Zone radius', 0.1, 10), finite(speed, 'Speed', 0, 5)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  if (distance <= zone && speed > 0) {
    return roboticsFail('human inside the safety zone while the robot is moving', [
      'A collaborative or mobile robot should stop or slow when a person enters the declared zone.',
      'This demonstrator is not a certified safety system and is not suitable for safety-critical deployment.',
    ]);
  }
  if (distance <= zone) return roboticsOk('hold, human in zone, robot stopped', ['The robot is stopped and the person is inside the teaching zone.']);
  return roboticsOk('clear, human outside zone', ['The person is outside the teaching safety zone.']);
}

export function exploreDigitalTwin(simTime: number, wallHint: number, noise: boolean): RoboticsLabResult {
  const values = [finite(simTime, 'Simulation time', 0, 1000), finite(wallHint, 'Wall-clock hint', 0, 1000)];
  const err = values.find(Boolean);
  if (err) return roboticsFail(err);
  const drift = Math.abs(simTime - wallHint);
  return roboticsOk(`sim ${simTime} s, wall hint ${wallHint} s, drift ${round(drift, 4)} s, noise ${noise ? 'on' : 'off'}`, [
    'A digital twin keeps a simulated robot model aligned with telemetry from a real or recorded system.',
    'Simulation time and wall-clock time are different clocks.',
    noise ? 'Sensor noise is enabled in the teaching model. Simulated readings are not physical measurements.' : 'Noise is off. The model is still a simulation.',
    'This explorer does not run Gazebo, Webots, or a physical robot.',
  ], false);
}
