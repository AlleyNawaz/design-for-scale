import { describe, expect, it } from 'vitest';
import {
  ROBOTICS_CHALLENGES,
  ROBOTICS_COURSE_MODULES,
  ROBOTICS_ENGINEERING_SIMULATION_LABEL,
  ROBOTICS_LABS,
  ROBOTICS_PATHS,
  avoidObstacle,
  calculateBattery,
  calculateDynamics,
  calculateForwardKinematics,
  calculateInverseKinematics,
  coordinateMultiRobot,
  demonstrateCamera,
  demonstrateDrone,
  demonstrateSafetyZone,
  demonstrateSingularity,
  demonstrateSlam,
  emptyRoboticsEngineeringProgress,
  exploreAnatomy,
  exploreBehaviorTree,
  exploreDigitalTwin,
  exploreFrames,
  exploreLidar,
  exploreOccupancy,
  exploreRosNodes,
  exploreRosQos,
  exploreTf2,
  exploreVisualOdometry,
  findRobotPathAstar,
  fuseSensors,
  markRoboticsLab,
  masteryFromRoboticsEngineering,
  planTrajectory,
  recoverRobotFault,
  simulateDiffDrive,
  simulateKalman,
  simulateOdometry,
  simulatePickPlace,
  simulatePid,
  simulateRobotFsm,
  simulateRobotLatency,
  simulateRosPubSub,
  simulateRrt,
  simulateSensorNoise,
  simulateTwoLink,
  transform2dRobot,
  transform3dHomogeneous,
  tunePid,
  twoLinkForward,
  visualizeWorkspace,
} from '@/domain/robotics-engineering';

describe('robotics engineering engines', () => {
  it('lists forty laboratories, twenty-seven modules, and ten paths', () => {
    expect(ROBOTICS_LABS).toHaveLength(40);
    expect(ROBOTICS_COURSE_MODULES).toHaveLength(27);
    expect(ROBOTICS_PATHS).toHaveLength(10);
    expect(ROBOTICS_CHALLENGES).toHaveLength(3);
    expect(ROBOTICS_ENGINEERING_SIMULATION_LABEL).toMatch(/does not run ROS 2/);
    expect(ROBOTICS_COURSE_MODULES.map((item) => item.id)).toContain('advanced');
    expect(ROBOTICS_COURSE_MODULES.every((item) => item.technical.length > 400)).toBe(true);
    expect(ROBOTICS_COURSE_MODULES.every((item) => item.diagram.length >= 4)).toBe(true);
  });

  it('computes frames, transforms, kinematics, and dynamics', () => {
    expect(exploreAnatomy('mechanical').output).toMatch(/links/);
    expect(exploreAnatomy('laser').ok).toBe(false);
    expect(exploreFrames('base').output).toMatch(/base/);
    expect(exploreFrames('camera').output).toMatch(/camera/);
    expect(exploreFrames('laser').ok).toBe(false);
    expect(transform2dRobot(1, 0, 3, 4, 90, 2).output).toBe('(3, 6)');
    expect(transform2dRobot(1, 0, 0, 0, 0, 0.01).ok).toBe(false);
    expect(transform3dHomogeneous(1, 0, 0, 2, 3, 0, 90).output).toBe('(2, 4, 0)');
    const pose = twoLinkForward(1, 1, 0, 90);
    expect(pose.x).toBeCloseTo(1, 10);
    expect(pose.y).toBeCloseTo(1, 10);
    expect(simulateTwoLink(1, 1, 0, 90).output).toBe('tool (1, 1) m');
    expect(calculateForwardKinematics(1, 1, 0, 90).output).toBe('tool (1, 1) m');
    expect(calculateInverseKinematics(1, 1, 1, 1, 'up').output).toMatch(/t1 0 deg, t2 90 deg/);
    expect(calculateInverseKinematics(1, 1, 3, 0, 'up').ok).toBe(false);
    expect(visualizeWorkspace(1, 1, 1.5).output).toMatch(/reachable/);
    expect(visualizeWorkspace(1, 1, 3).ok).toBe(false);
    expect(demonstrateSingularity(1, 1, 0, 90, 1, 0).output).toMatch(/tool velocity \(-1, 1\)/);
    expect(demonstrateSingularity(1, 1, 0, 0, 1, 0).ok).toBe(false);
    expect(calculateDynamics(1, 9.81, 0.5, 0).output).toBe('gravity torque 4.905 N.m');
    expect(1 * 9.81 * 0.5 * Math.cos(0)).toBeCloseTo(4.905, 10);
    expect(calculateDynamics(0, 9.81, 0.5, 0).ok).toBe(false);
  });

  it('computes control, sensing, mapping, and planning', () => {
    expect(simulatePid(1, 0.4, 2, 0.5, 0.1, 0.1, 0, 0).output).toBe('error 0.6, output 1.83');
    expect(simulatePid(1, 0.4, 2, 0.5, 0.1, 0, 0, 0).ok).toBe(false);
    expect(tunePid(2, 0.2, 0.1, 8, 1.2).ok).toBe(true);
    expect(tunePid(0, 0, 0, 8, 1.2).ok).toBe(false);
    expect(simulateSensorNoise(1, 0, 7).output).toBe('measurement 1');
    expect(simulateSensorNoise(1, 0.2, 0).ok).toBe(false);
    expect(fuseSensors(0, 1, 2, 1).output).toBe('fused 1, variance 0.5');
    expect(fuseSensors(0, 0, 2, 1).ok).toBe(false);
    expect(simulateKalman(0, 1, 0, 1, 1).output).toBe('gain 0.5, estimate 0.5, covariance 0.5');
    expect(simulateKalman(0, 1, 0, 0, 1).ok).toBe(false);
    expect(simulateOdometry(1, 1, 0.5, 0).output).toMatch(/x 1 m, y 0 m, heading 0 deg/);
    expect(simulateOdometry(1, 1, 0.01, 0).ok).toBe(false);
    expect(exploreOccupancy(0.5, true, 1).output).toMatch(/occupancy 0\.7311/);
    expect(exploreOccupancy(1, true, 1).ok).toBe(false);
    expect(demonstrateSlam(5, true).output).toBe('loop closed, pose error 1 m');
    expect(demonstrateSlam(5, false).output).toBe('open loop, pose error 5 m');
    expect(exploreLidar(2, 90).output).toBe('point (0, 2) m');
    expect(exploreLidar(0, 90).ok).toBe(false);
    expect(demonstrateCamera(500, 500, 320, 240, 0.2, 0, 1).output).toMatch(/pixel \(420,/);
    expect(demonstrateCamera(500, 500, 320, 240, 0.2, 0, 0).ok).toBe(false);
    expect(exploreVisualOdometry(10, 500, 2).output).toBe('lateral motion 0.04 m');
    expect(10 * 2 / 500).toBe(0.04);
    expect(findRobotPathAstar(0, 0, 0, 3).output).toMatch(/cost 3/);
    expect(findRobotPathAstar(1, 1, 0, 3).ok).toBe(false);
    expect(simulateRrt(7, 12).ok).toBe(true);
    expect(simulateRrt(7, 12).output).toBe(simulateRrt(7, 12).output);
    expect(simulateRrt(7, 2).ok).toBe(false);
    expect(avoidObstacle(0.4, 0.3, 0.8).output).toBe('slow');
    expect(avoidObstacle(0.2, 0.3, 0.8).output).toBe('stop');
    expect(planTrajectory(2, 1, 1).output).toBe('trapezoid, cruise 1 m/s, time 3 s');
    expect(planTrajectory(0, 1, 1).ok).toBe(false);
  });

  it('computes ROS 2 concepts, robots, safety, and power', () => {
    expect(exploreRosNodes('topic').output).toMatch(/topic/);
    expect(exploreRosNodes('timer').ok).toBe(false);
    expect(simulateRosPubSub(10, 8, 2).output).toBe('published 10, received 8, dropped 0');
    expect(simulateRosPubSub(4, 5, 2).ok).toBe(false);
    expect(exploreRosQos('reliable', 'best_effort', 'volatile', 'volatile').ok).toBe(true);
    expect(exploreRosQos('best_effort', 'reliable', 'volatile', 'volatile').ok).toBe(false);
    expect(exploreTf2(10, 3).output).toBe('world X 13');
    expect(simulateRobotFsm('idle', 'start').output).toBe('idle -> navigate');
    expect(simulateRobotFsm('idle', 'arrive').ok).toBe(false);
    expect(exploreBehaviorTree(80, true, false).output).toBe('navigate');
    expect(exploreBehaviorTree(10, true, false).output).toBe('dock');
    expect(simulateDiffDrive(10, 10, 0.5, 0.05).output).toBe('v 0.5 m/s, omega 0 rad/s');
    expect(simulatePickPlace(1, 1, 1, 1, true).ok).toBe(true);
    expect(simulatePickPlace(1, 1, 1, 1, false).ok).toBe(false);
    expect(coordinateMultiRobot(4, 3, 1).output).toBe('available 3, assigned 3');
    expect(coordinateMultiRobot(2, 2, 2).ok).toBe(false);
    expect(demonstrateDrone(0, 20, 1.5).output).toMatch(/hover weight 14\.715 N/);
    expect(1.5 * 9.81).toBeCloseTo(14.715, 10);
    expect(demonstrateDrone(0, 2, 1.5).ok).toBe(false);
    expect(calculateBattery(12, 10, 40).output).toBe('120 Wh, 3 h');
    expect(12 * 10).toBe(120);
    expect(120 / 40).toBe(3);
    expect(simulateRobotLatency(4, 3, 100).output).toMatch(/latency 7 ms within 10 ms/);
    expect(simulateRobotLatency(8, 5, 100).ok).toBe(false);
    expect(recoverRobotFault('sensor', true).output).toMatch(/sensor fault/);
    expect(recoverRobotFault('sensor', false).ok).toBe(false);
    expect(demonstrateSafetyZone(2, 1, 0.4).output).toMatch(/clear/);
    expect(demonstrateSafetyZone(0.5, 1, 0.4).ok).toBe(false);
    expect(exploreDigitalTwin(10, 10.2, true).output).toMatch(/drift 0\.2 s/);
    expect(exploreDigitalTwin(-1, 10, false).ok).toBe(false);
  });

  it('records laboratory evidence without inventing mastery', () => {
    const empty = emptyRoboticsEngineeringProgress();
    expect(masteryFromRoboticsEngineering(empty).score).toBe(0);
    const next = markRoboticsLab(empty, 'anatomy');
    expect(next.completedLabIds).toEqual(['anatomy']);
    expect(markRoboticsLab(next, 'anatomy').completedLabIds).toEqual(['anatomy']);
  });
});
