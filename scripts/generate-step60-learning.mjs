#!/usr/bin/env node
import fs from 'node:fs';

const modules = [
  ['intro', 'Introduction to robotics engineering', ['LES-001'], 'A robot senses, decides, and acts in the physical world. Software, electronics, and mechanics must work together.', 'Robotics engineering covers industrial arms, mobile robots, manipulators, autonomous robots, collaborative robots, service robots, humanoids, aerial robots, and underwater robots. An open-loop robot follows a command without checking the result. A closed-loop robot measures the result and corrects error. An autonomous robot decides locally. A remotely operated robot waits for a person.'],
  ['math', 'Mathematical foundations for robotics', ['LES-019', 'LES-022'], 'Robot motion is written in coordinates, vectors, matrices, and probability.', 'Cartesian and polar coordinates describe the same point in different numbers. A 2D rotation uses cosine and sine. A homogeneous transform stores rotation and translation together. Vectors support dot products and cross products. Probability describes sensor uncertainty. Units and frame names must stay explicit.'],
  ['kinematics', 'Robot kinematics', ['LES-022'], 'Kinematics relates joint values to tool pose and ignores mass.', 'Forward kinematics maps joint angles to the end-effector pose. Inverse kinematics maps a desired pose back to joint angles. Revolute joints rotate. Prismatic joints slide. Denavit-Hartenberg parameters are one convention for chaining link frames. Workspace is the reachable set. A singularity is a pose where the robot loses a motion direction.'],
  ['dynamics', 'Robot dynamics', ['LES-001'], 'Dynamics relates forces and torques to motion.', 'Mass, inertia, gravity, friction, and actuator limits decide the torque a joint needs. Newton-Euler and Lagrangian methods are two ways to write the same rigid-body equations. Gravity compensation holds a link against its weight. Kinematics can place a pose that dynamics cannot hold.'],
  ['sensors', 'Sensors and robot perception', ['LES-023'], 'A robot never sees the world directly. It sees sensor measurements with noise and delay.', 'Encoders measure joint or wheel motion. An IMU combines accelerometers and gyroscopes, and often a magnetometer. LiDAR, radar, ultrasonic, infrared, RGB, depth, and stereo sensors measure the environment. Force, torque, and tactile sensors measure contact. GPS and GNSS measure outdoor position. Calibration, sampling rate, resolution, and uncertainty decide what a measurement means.'],
  ['actuators', 'Actuators and robot hardware', ['LES-001'], 'Actuators turn electrical or fluid energy into motion.', 'DC, servo, stepper, and brushless motors need drivers. Linear, hydraulic, and pneumatic actuators move along a line or with high force. Gearboxes trade speed for torque. PWM is a common motor command. Batteries, thermal limits, and hardware safety bound what the software may ask for. This module connects to the embedded route.'],
  ['control', 'Robot control systems', ['LES-036'], 'A controller reduces the error between a reference and a measurement.', 'Open-loop control sends a command and hopes. Closed-loop control measures the result. PID control adds proportional, integral, and derivative terms. Tuning changes overshoot, settling time, and steady-state error. Feedforward, cascaded loops, state-space control, model predictive control, and adaptive control appear when PID is not enough.'],
  ['realtime', 'Real-time robotics software', ['LES-035', 'LES-037'], 'A robot controller is late if it misses its deadline, even when the answer is correct.', 'Control loops, sensor updates, and actuator updates have frequencies. Scheduling, jitter, priority inversion, shared state, and deadline misses decide whether the loop is deterministic. Real-time debugging looks at timestamps, not only logs. This module reuses operating-system lessons.'],
  ['ros2', 'Robot Operating System 2', ['LES-016', 'LES-037'], 'ROS 2 is a middleware and tool set for robot software. A browser laboratory is not a ROS 2 process.', 'Nodes communicate through topics, services, and actions. Packages live in a workspace. Launch files start graphs. DDS discovery and QoS policies decide whether a publisher and subscriber can match. Executors, callback groups, lifecycle nodes, and composition organize callbacks. Python and C++ examples in this course require a real ROS 2 environment to run.'],
  ['architecture', 'Robot software architecture', ['LES-096'], 'A large robot application is easier to maintain when hardware, perception, planning, behavior, and control stay separate.', 'Drivers hide devices. Middleware moves messages. Perception estimates the world. Planning chooses motion. Behavior chooses tasks. State machines and behavior trees organize decisions. Fault isolation keeps one failed node from becoming a whole-robot failure.'],
  ['frames', 'Coordinate frames and transformations', ['LES-022'], 'A number without a frame is not a pose.', 'World, base, joint, sensor, camera, tool, map, and odometry frames describe different viewpoints. Rotation matrices, Euler angles, and quaternions represent orientation. Frame composition and inversion convert a point from one frame to another. TF2 is the ROS 2 library that stores this tree. Timestamps matter because frames move.'],
  ['localization', 'Robot localization and state estimation', ['LES-023'], 'Localization estimates where the robot is. It is not the same as mapping.', 'Dead reckoning and wheel odometry integrate motion and drift. Visual odometry, inertial navigation, GNSS, and landmarks add other evidence. Sensor fusion combines measurements. Kalman filters, extended and unscented variants, and particle filters are common estimators. Covariance records uncertainty.'],
  ['mapping', 'Mapping and simultaneous localization and mapping', ['LES-032'], 'Mapping builds a model of the environment. SLAM estimates pose and map together.', 'Occupancy grids, metric maps, topological maps, point clouds, and voxel maps store space differently. Scan matching and features align observations. Visual SLAM, LiDAR SLAM, and graph SLAM are families of methods. Loop closure recognizes a revisited place and reduces drift.'],
  ['navigation', 'Robot navigation and motion planning', ['LES-032'], 'Navigation chooses a safe path and follows it.', 'Global planning searches a map. Local planning reacts to nearby obstacles. Configuration space treats the robot as a point after growing obstacles by the robot footprint. A star, Dijkstra, RRT, RRT star, and potential fields are planning families. Trajectory planning adds time, speed, and acceleration.'],
  ['behavior', 'Robot operating behaviors and decision systems', ['LES-019'], 'A robot task needs decisions, not only a path.', 'Finite state machines allow declared transitions. Behavior trees tick children and return success, failure, or running. Task planning, recovery, reactive planning, and human supervision decide what to do when a plan fails. Navigation, perception, and control cooperate to finish a mission.'],
  ['vision', 'Computer vision for robotics', ['LES-126'], 'Vision turns pixels into measurements a robot can use.', 'A camera model and calibration map a 3D point to a pixel. Distortion, features, matching, optical flow, detection, tracking, segmentation, depth, stereo, visual odometry, visual servoing, and reconstruction are the main tools. This module reuses AI lessons and stays focused on robot geometry.'],
  ['manipulation', 'Manipulation and robotic arms', ['LES-022'], 'Manipulation moves objects, not only the arm.', 'End effectors and grippers contact the object. Grasp planning, contact models, force control, impedance, and compliance decide whether a grasp holds. Pick and place needs object pose, inverse kinematics, trajectory planning, and collision checks. Human-robot interaction adds speed and force limits.'],
  ['mobile', 'Autonomous mobile robots', ['LES-032', 'LES-036'], 'A mobile robot must localize, map, plan, and recover on a moving chassis.', 'Differential drive, Ackermann steering, and omnidirectional bases have different kinematics. Warehouse robots add docking, battery management, and fleet rules. Obstacle avoidance and path following must tolerate a changing aisle.'],
  ['aerial', 'Autonomous aerial robotics and drones', ['LES-036'], 'A drone is an unstable flying robot. Teaching stays safety-conscious.', 'A multirotor uses rotor thrust and torque to control attitude and position. IMU integration, flight control, altitude hold, waypoint navigation, GPS, vision, battery limits, telemetry, and fail-safe states are the core topics. This course does not authorize a flight or encourage unsafe autonomous operation.'],
  ['simulation', 'Robotic simulation and digital twins', ['LES-018'], 'Simulation lets engineers test robot software before hardware is available.', 'URDF, Xacro, and SDF describe robot models. Gazebo and Webots are common simulators. Virtual sensors, collision geometry, simulation time, noise models, domain randomization, and sim-to-real transfer all have limits. A digital twin synchronizes a model with telemetry. Simulated sensor readings are not physical measurements.'],
  ['communication', 'Robot communication and distributed systems', ['LES-071', 'LES-073'], 'Robots, sensors, and fleet services exchange messages over imperfect networks.', 'ROS 2 uses DDS. Discovery, serialization, latency, jitter, packet loss, and QoS decide whether a message arrives on time. Multi-robot communication, edge computing, cloud robotics, teleoperation, and fleet management add more hops. Network failure needs a safe local fallback.'],
  ['safety', 'Robot safety, reliability, and security', ['LES-114'], 'A robot can hurt a person or damage a process. Teaching is not certification.', 'Emergency stops, safety zones, fail-safe states, watchdogs, redundancy, and fault recovery are reliability tools. Cybersecurity covers authentication, authorization, updates, and threat modeling. ISO 10218, ISO 13849, and ISO 13482 are introduced only at a conceptual level. This educational implementation is not certified.'],
  ['industrial', 'Industrial robotics and automation', ['LES-096'], 'A factory robot works inside a cell with other machines.', 'Industrial arms, PLCs, SCADA, conveyors, machine vision, and industrial networks coordinate a workcell. Repeatability, accuracy, and cycle time are different numbers. Collaborative robots share space with people under stricter limits. Predictive maintenance watches wear.'],
  ['hri', 'Human-robot interaction', ['LES-114'], 'A robot that shares space with people must be understandable.', 'Shared workspaces, cobots, gestures, voice, teleoperation, intent, supervision, trust, usability, and accessibility all affect whether a person can predict the next action. Unpredictable motion is a safety problem, not only a user-interface problem.'],
  ['swarm', 'Multi-robot systems and swarm robotics', ['LES-032'], 'Several robots must share tasks, maps, and space.', 'Coordination can be centralized or decentralized. Swarm methods use local rules. Formation control, task allocation, cooperative localization, distributed mapping, consensus, and leader-follower rules are common tools. Communication loss is a coordination failure.'],
  ['ai', 'AI and machine learning in robotics', ['LES-126', 'LES-127'], 'Learned models can perceive and sometimes act. They still need robot constraints.', 'Detection, semantic understanding, learned navigation, reinforcement learning, imitation learning, and manipulation policies are trained in data or simulation. Domain randomization and sim-to-real transfer remain hard. Edge inference has a latency budget. A policy must stay inside safety limits.'],
  ['advanced', 'Advanced robotics engineering', ['LES-126', 'LES-032'], 'Advanced methods add capability and also add assumptions.', 'Visual-inertial odometry, factor graphs, whole-body control, contact-rich manipulation, dexterous hands, humanoids, legged locomotion, learned control, foundation models, vision-language-action models, fleets, cloud robotics, edge AI, and real-time safety architecture are current research and engineering topics. Each one has limits.'],
];

function esc(value) {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

const body = modules.map(([id, title, prereqs, simple, technical], index) => {
  const next = modules[(index + 1) % modules.length][1];
  return `  courseModule({
    id: '${id}',
    title: '${esc(title)}',
    objectives: ['Explain the core idea in easy English.', 'Name one calculation, interface, or failure.', 'Separate a teaching model from robot hardware.'],
    prerequisites: [${prereqs.map((item) => `'${item}'`).join(', ')}],
    simple: '${esc(simple)}',
    technical: technical([
      '${esc(technical)}',
      'Every numerical example in this module names its assumptions and units. Position, orientation, velocity, and acceleration stay distinct. A laboratory result is a teaching calculation, not a measured robot trace.',
      'This route reuses published lessons and does not republish them. ROS 2, Gazebo, a physical robot, a drone, and a real sensor are not running in the browser.',
      'The next module is ${esc(next)}. Keep the same honesty rule there: label simulations, and do not claim certification or safety-critical suitability.',
    ]),
    terms: [{ term: '${esc(title.split(' ')[0])}', meaning: '${esc(simple)}' }, { term: 'Teaching model', meaning: 'A bounded calculation that does not execute robot hardware or ROS 2.' }],
    diagram: ['Name the frame or subsystem', 'Apply the robot rule', 'Check the failure case', 'Record the limitation'],
    example: '${esc(simple)}',
    steps: ['Name the inputs and units.', 'Apply the robot rule.', 'Check reachability, timing, or safety.', 'State what the model does not do.'],
    useCase: 'A team copies a teaching result into a hardware claim and later cannot explain a failed motion or a missed deadline.',
    code: 'pose = forwardKinematics(joints);\\nassertFrame(pose, "base");',
    mistakes: ['Treating a teaching laboratory as ROS 2, Gazebo, or a physical robot.', 'Mixing frames, units, or kinematics with dynamics.'],
    exercise: 'Write the inputs, the rule, one failure case, and the remaining limitation for ${esc(title.toLowerCase())}.',
    assessment: 'What does this module refuse to claim about robot hardware or ROS 2?',
    interview: 'Explain ${esc(title.toLowerCase())} and one common mistake.',
    reading: 'Published prerequisites and the matching robotics laboratory.',
    connections: 'Mathematics, embedded, operating systems, networking, algorithms, AI, and game routes where those foundations already exist.',
  })`;
}).join(',\n');

const file = `export const ROBOTICS_JOURNEY = [
  'Name the coordinate frame before interpreting a pose.',
  'Separate kinematics from dynamics, and localization from mapping.',
  'Keep control, perception, and planning on a real-time budget.',
  'Treat a teaching laboratory as a model, not as ROS 2, Gazebo, or a physical robot.',
] as const;

export const ROBOTICS_LESSON_LINKS = [
  { id: 'LES-001', title: 'How CPU, RAM, Storage and Peripherals Run a Program' },
  { id: 'LES-016', title: 'Pointers, References, Stack vs Heap and Garbage Collection Basics' },
  { id: 'LES-018', title: 'Error Handling, Modules, File I/O, Debugging and Basic Testing' },
  { id: 'LES-019', title: 'Propositional Logic, Boolean Algebra and De Morgan Laws' },
  { id: 'LES-022', title: 'Graphs, Trees, DAGs, Connectivity and Real Engineering Models' },
  { id: 'LES-023', title: 'Probability, Bayes Rule and the Birthday Paradox in Distributed IDs' },
  { id: 'LES-032', title: 'Graph Traversal (BFS, DFS), Topological Sort and Shortest Paths' },
  { id: 'LES-035', title: 'Kernel Space, User Space, System Calls, Processes and Threads' },
  { id: 'LES-036', title: 'CPU Scheduling Algorithms, Preemption and Throughput vs Latency' },
  { id: 'LES-037', title: 'Concurrency vs Parallelism, Race Conditions, Mutexes and Semaphores' },
  { id: 'LES-071', title: 'UDP, QUIC Basics and Network Socket Programming' },
  { id: 'LES-073', title: 'Long Polling, Server-Sent Events (SSE) and WebSockets' },
  { id: 'LES-096', title: 'Scoping Functional, Non-Functional Requirements and Constraints' },
  { id: 'LES-114', title: 'CIA Triad, STRIDE Threat Modeling and Trust Boundaries' },
  { id: 'LES-126', title: 'Supervised/Unsupervised ML, Training, Evaluation and Overfitting' },
  { id: 'LES-127', title: 'Neural Networks, Transformers, Tokenization, Attention and Context Windows' },
] as const;

export interface RoboticsCourseModule {
  id: string;
  title: string;
  objectives: string[];
  prerequisites: string[];
  simple: string;
  technical: string;
  terms: Array<{ term: string; meaning: string }>;
  diagram: string[];
  example: string;
  steps: string[];
  useCase: string;
  code: string;
  mistakes: string[];
  exercise: string;
  assessment: string;
  interview: string;
  reading: string;
  connections: string;
}

function courseModule(input: RoboticsCourseModule): RoboticsCourseModule {
  return input;
}

function technical(paragraphs: string[]): string {
  return paragraphs.join('\\n\\n');
}

export const ROBOTICS_COURSE_MODULES: RoboticsCourseModule[] = [
${body},
];

export const ROBOTICS_PATHS = [
  { id: 'path-robotics-foundations', title: 'Robotics foundations', lessonIds: ['LES-001', 'LES-019'] },
  { id: 'path-robotics-kinematics', title: 'Kinematics and frames', lessonIds: ['LES-022', 'LES-019'] },
  { id: 'path-robotics-control', title: 'Control and real-time software', lessonIds: ['LES-036', 'LES-037'] },
  { id: 'path-robotics-perception', title: 'Sensors and perception', lessonIds: ['LES-023', 'LES-126'] },
  { id: 'path-robotics-localization', title: 'Localization and mapping', lessonIds: ['LES-023', 'LES-032'] },
  { id: 'path-robotics-navigation', title: 'Navigation and planning', lessonIds: ['LES-032', 'LES-036'] },
  { id: 'path-robotics-ros', title: 'ROS 2 and robot software', lessonIds: ['LES-016', 'LES-037'] },
  { id: 'path-robotics-mobile', title: 'Mobile, aerial, and industrial robots', lessonIds: ['LES-032', 'LES-096'] },
  { id: 'path-robotics-safety', title: 'Robot safety and security', lessonIds: ['LES-114', 'LES-096'] },
  { id: 'path-robotics-interview', title: 'Robotics interview preparation', lessonIds: ['LES-022', 'LES-032', 'LES-036'] },
] as const;
`;

fs.writeFileSync(new URL('../src/domain/robotics-engineering/learning.ts', import.meta.url), file);
console.log('wrote learning.ts', modules.length);
