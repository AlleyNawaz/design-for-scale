import type { StudioCategory, StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface RobotStudioSpec {
  id: string;
  title: string;
  shortDescription: string;
  difficulty: StudioDifficulty;
  hours: number;
  folder: string;
  exportName: string;
  problem: string;
  caseId: string;
  skill: string;
  lessons: string[];
  category: StudioCategory;
  phaseFocus: string[];
}

function buildProject(spec: RobotStudioSpec): StudioProject {
  const path = `examples/studio-starters/${spec.folder}`;
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category: spec.category,
    projectType: 'simulation',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      `Turn the ${spec.title.toLowerCase()} brief into a deterministic teaching model.`,
      'Keep results labeled as local educational models.',
      'Reject invalid input without inventing ROS 2, Gazebo, or a physical robot run.',
      'Name the units, frame, equation, safety reject, and remaining limitation in the project report.',
      'State that the starter does not run ROS 2, Gazebo, Webots, a physical robot, a drone, a real sensor, or a measured robot benchmark.',
    ],
    prerequisites: spec.lessons.slice(0, 2),
    requiredSkills: [spec.skill, 'Deterministic validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: `${spec.problem} The model must keep units, frames, and a safety reject. A happy result that skips those checks is not a completed robot design.`,
    educationalShortcuts: [
      'The starter keeps the teaching robot model in one process. It does not run ROS 2, Gazebo, Webots, a physical robot, a drone, a real sensor, or a measured robot benchmark.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Publish a deterministic result for valid input.',
        'Reject invalid input.',
        'Keep a decision trace.',
        spec.problem,
      ],
      nonFunctional: [
        'The same input always publishes the same output.',
        'An invalid input is rejected.',
        'The published result stays deterministic and labeled as a local educational model.',
        'No ROS 2 graph or physical robot is claimed.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter ran ROS 2 or a physical robot.',
        'A valid input publishes.',
        'The README says this is not ROS 2, Gazebo, or a physical robot.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates the robot rule, applies the named equation or decision, and publishes a small result with a trace. ${spec.problem}`,
      whyThisShape: 'An in-memory model is enough to teach the robot rule, the reject path, and the safety limit without pretending hardware or ROS 2 is attached.',
      alternatives: [
        { name: 'Accept every input', limitation: 'Invalid input is published as if it were valid.' },
        { name: 'Talk to a real robot or ROS 2 graph from the course', limitation: 'The course would claim execution it does not have.' },
      ],
      dataFlow: ['Validate the input.', 'Apply the robot rule.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`, 'Valid input returns ok true.', 'Invalid input returns ok false.'],
      dataDesign: ['Teaching records keep the input, the result, and the trace.'],
      failureBoundaries: ['Invalid input is rejected.', 'A fault path must not invent a physical robot result.'],
      security: ['Use synthetic input only.', 'Do not contact a live robot, drone, or fleet.'],
      scaling: ['Keep the teaching input bounded.', 'Do not claim a measured robot benchmark.'],
      tradeoffs: ['In-memory state is easy to test and disappears when the process exits.', 'Unit test the valid path and the reject path.'],
    },
    phases: spec.phaseFocus.map((focus, index) =>
      phase(
        index + 1,
        `${spec.folder}-${index + 1}`,
        focus,
        [`Complete the ${focus.toLowerCase()} step for ${spec.title}.`],
        [
          `Write the ${focus.toLowerCase()} behavior for ${spec.id}.`,
          `Keep the ${spec.folder} records synthetic and deterministic.`,
          `Record one invalid input that ${focus.toLowerCase()} must reject.`,
        ],
        `A ${focus.toLowerCase()} note or implementation for ${spec.title}.`,
        index === 3 ? [`${path}/starter.mjs`] : [`docs/${spec.folder}-${index + 1}.md`],
        [`The ${focus.toLowerCase()} step has a named success and failure result.`],
        [`Skipping validation or evidence in ${spec.folder}.`],
        [`A reviewer can explain the ${focus.toLowerCase()} decision.`],
      ),
    ),
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not run ROS 2, Gazebo, Webots, a physical robot, a drone, a real sensor, or a measured robot benchmark.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid input is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not ROS 2, Gazebo, or a physical robot.',
      'Tests use synthetic input only.',
      'Which robot rule was implemented?',
      'Which input was rejected?',
      'What does this starter not do?',
    ],
    extensions: [
      { id: 'ext-failure', title: 'Add a second failure case', whenUseful: 'The design needs a negative path.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one invalid example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: [
      'Which robot rule was implemented?',
      'Which input was rejected?',
      'What does this starter not do?',
      'Which units, frame, or equation did the model use?',
      'Which safety or failure case did the tests cover?',
      'How would you discuss this design in an interview without claiming a physical robot ran?',
    ],
    relatedLessonIds: spec.lessons,
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: RobotStudioSpec[] = [
  { id: 'stu-robotics-two-link', title: 'Two-Link Robotic Arm', shortDescription: 'Model link lengths, joint angles, forward and inverse kinematics, workspace, and a stretched singularity.', difficulty: 'Beginner', hours: 16, folder: 'robotics-two-link', exportName: 'createRoboticsTwoLink', problem: 'A teaching arm accepts an unreachable target and never checks the workspace. Cover link lengths, joint angles, forward kinematics, inverse kinematics, workspace, joint limits, end-effector position, singularities, and movement visualization. This is a software model, not a physical arm.', caseId: 'ecs-robotics-arm-hypothetical', skill: 'Two-link kinematics', lessons: ['LES-022', 'LES-019'], category: 'Algorithm engineering', phaseFocus: ['Link contract', 'Forward rule', 'Inverse rule', 'Core implementation', 'Unreachable reject', 'Review and report'] },
  { id: 'stu-robotics-mobile', title: 'Autonomous Mobile Robot', shortDescription: 'Model differential drive, odometry, localization, mapping, planning, obstacle avoidance, and failure recovery.', difficulty: 'Intermediate', hours: 22, folder: 'robotics-mobile', exportName: 'createRoboticsMobile', problem: 'A teaching mobile robot keeps driving after localization fails. Cover differential drive, wheel odometry, sensor inputs, localization, mapping, path planning, obstacle avoidance, navigation, and failure recovery. This is not a physical robot.', caseId: 'ecs-robotics-warehouse-hypothetical', skill: 'Mobile robot navigation', lessons: ['LES-032', 'LES-023'], category: 'Algorithm engineering', phaseFocus: ['Drive contract', 'Odometry rule', 'Localization rule', 'Core implementation', 'Lost pose reject', 'Review and report'] },
  { id: 'stu-robotics-ros2', title: 'ROS 2 Robot Architecture', shortDescription: 'Describe nodes, topics, services, actions, parameters, launch, TF2, logging, and diagnostics as teaching architecture.', difficulty: 'Intermediate', hours: 20, folder: 'robotics-ros2', exportName: 'createRoboticsRos2', problem: 'A teaching ROS 2 architecture mixes a service and a topic and never names QoS. Cover nodes, publishers, subscribers, services, actions, parameters, launch configuration, TF2, logging, and diagnostics. Real ROS 2 source examples require a ROS 2 environment. This starter does not run ROS 2.', caseId: 'ecs-robotics-inspection-hypothetical', skill: 'ROS 2 architecture', lessons: ['LES-016', 'LES-037'], category: 'Distributed systems', phaseFocus: ['Graph contract', 'Topic rule', 'QoS rule', 'Core implementation', 'Incompatible QoS reject', 'Review and report'] },
  { id: 'stu-robotics-localization', title: 'Robot Localization and Mapping', shortDescription: 'Model sensor noise, odometry, occupancy updates, fusion, pose uncertainty, and loop-closure concepts.', difficulty: 'Advanced', hours: 24, folder: 'robotics-localization', exportName: 'createRoboticsLocalization', problem: 'A teaching mapper writes cells from a drifted pose and never records uncertainty. Cover sensor models, odometry, occupancy grids, sensor fusion, pose estimation, mapping, localization uncertainty, and loop closure concepts.', caseId: 'ecs-robotics-warehouse-hypothetical', skill: 'Localization and mapping', lessons: ['LES-023', 'LES-032'], category: 'Algorithm engineering', phaseFocus: ['Sensor contract', 'Odometry rule', 'Map rule', 'Core implementation', 'Untrusted pose reject', 'Review and report'] },
  { id: 'stu-robotics-pid', title: 'PID-Controlled Robot', shortDescription: 'Model reference, feedback, error, PID gains, overshoot, settling, stability, and tuning.', difficulty: 'Beginner', hours: 14, folder: 'robotics-pid', exportName: 'createRoboticsPid', problem: 'A teaching controller ignores integral windup and never reports overshoot. Cover reference position, sensor feedback, error calculation, proportional gain, integral gain, derivative gain, control output, overshoot, settling time, stability, and parameter tuning.', caseId: 'ecs-robotics-arm-hypothetical', skill: 'PID control', lessons: ['LES-036', 'LES-023'], category: 'Computer architecture', phaseFocus: ['Error contract', 'Gain rule', 'Stability rule', 'Core implementation', 'Zero dt reject', 'Review and report'] },
  { id: 'stu-robotics-warehouse', title: 'Autonomous Warehouse Robot', shortDescription: 'Model map management, navigation, task allocation, fleet communication, charging, and failure handling.', difficulty: 'Advanced', hours: 26, folder: 'robotics-warehouse', exportName: 'createRoboticsWarehouse', problem: 'A teaching warehouse system assigns a task from a stale robot status. Cover map management, navigation, task allocation, fleet communication, collision avoidance, charging stations, task prioritization, fleet monitoring, and failure handling.', caseId: 'ecs-robotics-fleet-hypothetical', skill: 'Warehouse fleet design', lessons: ['LES-096', 'LES-032'], category: 'Distributed systems', phaseFocus: ['Map contract', 'Task rule', 'Charge rule', 'Core implementation', 'Stale status reject', 'Review and report'] },
  { id: 'stu-robotics-pick-place', title: 'Robotic Pick-and-Place System', shortDescription: 'Model object pose, grasp planning, inverse kinematics, trajectory, gripper control, and verification.', difficulty: 'Advanced', hours: 24, folder: 'robotics-pick-place', exportName: 'createRoboticsPickPlace', problem: 'A teaching pick closes the gripper before inverse kinematics succeeds. Cover object detection, object localization, grasp planning, inverse kinematics, trajectory planning, gripper control, collision avoidance, and verification.', caseId: 'ecs-robotics-arm-hypothetical', skill: 'Pick and place', lessons: ['LES-022', 'LES-126'], category: 'Algorithm engineering', phaseFocus: ['Object contract', 'Grasp rule', 'IK rule', 'Core implementation', 'Open gripper reject', 'Review and report'] },
  { id: 'stu-robotics-multirobot', title: 'Multi-Robot Coordination', shortDescription: 'Model discovery, task allocation, shared maps, communication, collision avoidance, and fleet monitoring.', difficulty: 'Expert', hours: 30, folder: 'robotics-multirobot', exportName: 'createRoboticsMultirobot', problem: 'A teaching fleet keeps assigning tasks after every robot has failed. Cover robot discovery, task allocation, shared maps, communication, coordination, collision avoidance, failure recovery, and fleet-level monitoring.', caseId: 'ecs-robotics-explore-hypothetical', skill: 'Multi-robot coordination', lessons: ['LES-071', 'LES-032'], category: 'Distributed systems', phaseFocus: ['Fleet contract', 'Allocation rule', 'Map rule', 'Core implementation', 'Total failure reject', 'Review and report'] },
  { id: 'stu-robotics-drone', title: 'Autonomous Drone Simulation', shortDescription: 'Model flight state, frames, IMU teaching values, waypoints, obstacles, battery reserve, and fail-safe states.', difficulty: 'Expert', hours: 28, folder: 'robotics-drone', exportName: 'createRoboticsDrone', problem: 'A teaching drone continues waypoints after battery reserve is gone. Cover flight state, coordinate frames, IMU, position estimation, waypoint planning, obstacle awareness, battery constraints, and fail-safe states. This is a simulation and does not authorize a flight.', caseId: 'ecs-robotics-drone-hypothetical', skill: 'Drone fail-safe design', lessons: ['LES-036', 'LES-096'], category: 'Distributed systems', phaseFocus: ['Flight contract', 'Battery rule', 'Fail-safe rule', 'Core implementation', 'Low reserve reject', 'Review and report'] },
  { id: 'stu-robotics-twin', title: 'Robotic Digital Twin', shortDescription: 'Model robot state, sensor models, telemetry, fault injection, validation, and sim-to-real limits.', difficulty: 'Expert', hours: 28, folder: 'robotics-twin', exportName: 'createRoboticsTwin', problem: 'A teaching twin treats simulated sensor readings as hardware measurements. Cover robot model, sensor model, state synchronization, telemetry, simulation, real-time monitoring concepts, fault injection, model validation, and sim-to-real limitations.', caseId: 'ecs-robotics-inspection-hypothetical', skill: 'Digital twin validation', lessons: ['LES-018', 'LES-096'], category: 'Infrastructure engineering', phaseFocus: ['Twin contract', 'Clock rule', 'Sensor rule', 'Core implementation', 'Unlabeled sensor reject', 'Review and report'] },
];

export const STUDIO_ROBOTICS_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
