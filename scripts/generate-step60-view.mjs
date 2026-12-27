#!/usr/bin/env node
import fs from 'node:fs';

const labs = [
  ['Math', 'anatomy', 'Robot Anatomy Explorer', 'exploreAnatomy', "readInput('rob-anatomy', 'mechanical')", 'mechanical', 'Name one robot subsystem.', 'Mechanical covers links, joints, and the end effector.', [['Subsystem', 'rob-anatomy', 'select', 'mechanical', ['mechanical', 'electrical', 'sensing', 'software', 'control']]], 'Show mechanical subsystem', "exploreAnatomy('mechanical')", 'Reject unknown subsystem', "exploreAnatomy('laser')"],
  ['Math', 'frames', 'Robot Coordinate Frame Explorer', 'exploreFrames', "readInput('rob-frame', 'base')", 'base', 'Name a robot coordinate frame.', 'The base frame is attached to the chassis or manipulator base.', [['Frame', 'rob-frame', 'select', 'base', ['world', 'base', 'joint', 'sensor', 'tool', 'map', 'odom']]], 'Show base frame', "exploreFrames('base')", 'Reject unknown frame', "exploreFrames('camera')"],
  ['Math', 'transform-2d', '2D Coordinate Transformation Workbench', 'transform2dRobot', "num('rob-2d-x','1'), num('rob-2d-y','0'), num('rob-2d-tx','3'), num('rob-2d-ty','4'), num('rob-2d-deg','90'), num('rob-2d-scale','2')", '', 'Scale, rotate, then translate a 2D point.', 'Point (1, 0) scaled by 2, rotated 90 degrees, and translated by (3, 4) becomes (3, 6).', [['X','rob-2d-x','text','1'],['Y','rob-2d-y','text','0'],['TX','rob-2d-tx','text','3'],['TY','rob-2d-ty','text','4'],['Degrees','rob-2d-deg','text','90'],['Scale','rob-2d-scale','text','2']], 'Transform worked example', 'transform2dRobot(1, 0, 3, 4, 90, 2)', 'Reject tiny scale', 'transform2dRobot(1, 0, 0, 0, 0, 0.01)'],
  ['Math', 'transform-3d', '3D Homogeneous Transformation Simulator', 'transform3dHomogeneous', "num('rob-3d-x','1'), num('rob-3d-y','0'), num('rob-3d-z','0'), num('rob-3d-tx','2'), num('rob-3d-ty','3'), num('rob-3d-tz','0'), num('rob-3d-yaw','90')", '', 'Yaw about Z, then translate a 3D point.', 'Point (1, 0, 0) yawed 90 degrees and translated by (2, 3, 0) becomes (2, 4, 0).', [['X','rob-3d-x','text','1'],['Y','rob-3d-y','text','0'],['Z','rob-3d-z','text','0'],['TX','rob-3d-tx','text','2'],['TY','rob-3d-ty','text','3'],['TZ','rob-3d-tz','text','0'],['Yaw','rob-3d-yaw','text','90']], 'Transform worked example', 'transform3dHomogeneous(1, 0, 0, 2, 3, 0, 90)', 'Reject out-of-range yaw', 'transform3dHomogeneous(1, 0, 0, 0, 0, 0, 400)'],
  ['Kin', 'two-link', 'Two-Link Robotic Arm Simulator', 'simulateTwoLink', "num('rob-arm-l1','1'), num('rob-arm-l2','1'), num('rob-arm-t1','0'), num('rob-arm-t2','90')", '', 'Compute the tool pose of a planar two-link arm.', 'Links 1 m and 1 m at 0 deg and 90 deg place the tool at (1, 1) m.', [['L1','rob-arm-l1','text','1'],['L2','rob-arm-l2','text','1'],['T1','rob-arm-t1','text','0'],['T2','rob-arm-t2','text','90']], 'Pose at 0 and 90', 'simulateTwoLink(1, 1, 0, 90)', 'Reject zero link', 'simulateTwoLink(0, 1, 0, 90)'],
  ['Kin', 'fk', 'Forward Kinematics Calculator', 'calculateForwardKinematics', "num('rob-fk-l1','1'), num('rob-fk-l2','1'), num('rob-fk-t1','0'), num('rob-fk-t2','90')", '', 'Calculate forward kinematics for a two-link arm.', 'The worked example returns tool (1, 1) m.', [['L1','rob-fk-l1','text','1'],['L2','rob-fk-l2','text','1'],['T1','rob-fk-t1','text','0'],['T2','rob-fk-t2','text','90']], 'Calculate worked FK', 'calculateForwardKinematics(1, 1, 0, 90)', 'Reject long link', 'calculateForwardKinematics(9, 1, 0, 90)'],
  ['Kin', 'ik', 'Inverse Kinematics Workbench', 'calculateInverseKinematics', "num('rob-ik-l1','1'), num('rob-ik-l2','1'), num('rob-ik-x','1'), num('rob-ik-y','1'), readInput('rob-ik-elbow','up')", '', 'Solve inverse kinematics for a reachable target.', 'Target (1, 1) with 1 m links and elbow up returns t1 0 deg and t2 90 deg.', [['L1','rob-ik-l1','text','1'],['L2','rob-ik-l2','text','1'],['X','rob-ik-x','text','1'],['Y','rob-ik-y','text','1'],['Elbow','rob-ik-elbow','select','up',['up','down']]], 'Solve worked IK', "calculateInverseKinematics(1, 1, 1, 1, 'up')", 'Reject unreachable target', "calculateInverseKinematics(1, 1, 3, 0, 'up')"],
  ['Kin', 'workspace', 'Robot Workspace Visualizer', 'visualizeWorkspace', "num('rob-ws-l1','1'), num('rob-ws-l2','1'), num('rob-ws-r','1.5')", '', 'Check whether a radius lies in the two-link annulus.', 'Equal 1 m links reach from 0 m to 2 m. Radius 1.5 m is reachable.', [['L1','rob-ws-l1','text','1'],['L2','rob-ws-l2','text','1'],['Radius','rob-ws-r','text','1.5']], 'Check radius 1.5', 'visualizeWorkspace(1, 1, 1.5)', 'Reject radius 3', 'visualizeWorkspace(1, 1, 3)'],
  ['Kin', 'singularity', 'Robot Singularity Demonstrator', 'demonstrateSingularity', "num('rob-sg-l1','1'), num('rob-sg-l2','1'), num('rob-sg-t1','0'), num('rob-sg-t2','90'), num('rob-sg-q1','1'), num('rob-sg-q2','0')", '', 'Map joint speed through the Jacobian and detect a singularity.', 'At 0 deg and 90 deg, joint speed (1, 0) rad/s gives tool velocity (-1, 1) m/s. A stretched elbow is singular.', [['L1','rob-sg-l1','text','1'],['L2','rob-sg-l2','text','1'],['T1','rob-sg-t1','text','0'],['T2','rob-sg-t2','text','90'],['Q1','rob-sg-q1','text','1'],['Q2','rob-sg-q2','text','0']], 'Map worked Jacobian', 'demonstrateSingularity(1, 1, 0, 90, 1, 0)', 'Show stretched singularity', 'demonstrateSingularity(1, 1, 0, 0, 1, 0)'],
  ['Kin', 'dynamics', 'Robot Dynamics Calculator', 'calculateDynamics', "num('rob-dy-m','1'), num('rob-dy-g','9.81'), num('rob-dy-lc','0.5'), num('rob-dy-th','0')", '', 'Compute a gravity torque for a horizontal link.', '1 kg, g 9.81, lc 0.5 m, and 0 deg give 4.905 N.m.', [['Mass','rob-dy-m','text','1'],['g','rob-dy-g','text','9.81'],['lc','rob-dy-lc','text','0.5'],['Theta','rob-dy-th','text','0']], 'Compute 4.905 N.m', 'calculateDynamics(1, 9.81, 0.5, 0)', 'Reject zero mass', 'calculateDynamics(0, 9.81, 0.5, 0)'],
  ['Ctrl', 'pid', 'PID Controller Simulator', 'simulatePid', "num('rob-pid-ref','1'), num('rob-pid-meas','0.4'), num('rob-pid-kp','2'), num('rob-pid-ki','0.5'), num('rob-pid-kd','0.1'), num('rob-pid-dt','0.1'), num('rob-pid-i','0'), num('rob-pid-pe','0')", '', 'Compute one PID update from reference and measurement.', 'Reference 1, measurement 0.4, Kp 2, Ki 0.5, Kd 0.1, and dt 0.1 produce output 1.83.', [['Ref','rob-pid-ref','text','1'],['Meas','rob-pid-meas','text','0.4'],['Kp','rob-pid-kp','text','2'],['Ki','rob-pid-ki','text','0.5'],['Kd','rob-pid-kd','text','0.1'],['dt','rob-pid-dt','text','0.1']], 'Run worked PID', 'simulatePid(1, 0.4, 2, 0.5, 0.1, 0.1, 0, 0)', 'Reject zero dt', 'simulatePid(1, 0.4, 2, 0.5, 0.1, 0, 0, 0)'],
  ['Ctrl', 'pid-tune', 'PID Tuning Workbench', 'tunePid', "num('rob-tune-kp','2'), num('rob-tune-ki','0.2'), num('rob-tune-kd','0.1'), num('rob-tune-os','8'), num('rob-tune-st','1.2')", '', 'Review teaching PID gains and supplied step metrics.', 'Overshoot 8 percent and settling 1.2 s sit inside the classroom window.', [['Kp','rob-tune-kp','text','2'],['Ki','rob-tune-ki','text','0.2'],['Kd','rob-tune-kd','text','0.1'],['Overshoot','rob-tune-os','text','8'],['Settle','rob-tune-st','text','1.2']], 'Review stable tune', 'tunePid(2, 0.2, 0.1, 8, 1.2)', 'Reject zero gains', 'tunePid(0, 0, 0, 8, 1.2)'],
  ['Sense', 'sensor-noise', 'Sensor Noise Simulator', 'simulateSensorNoise', "num('rob-sn-t','1'), num('rob-sn-n','0.2'), num('rob-sn-s','7')", '', 'Add deterministic teaching noise to a true value.', 'Zero noise returns the true value. A seeded offset is synthetic, not a sensor reading.', [['Truth','rob-sn-t','text','1'],['Noise','rob-sn-n','text','0.2'],['Seed','rob-sn-s','text','7']], 'Show zero noise', 'simulateSensorNoise(1, 0, 7)', 'Reject bad seed', 'simulateSensorNoise(1, 0.2, 0)'],
  ['Sense', 'sensor-fusion', 'Sensor Fusion Demonstrator', 'fuseSensors', "num('rob-fu-a','0'), num('rob-fu-va','1'), num('rob-fu-b','2'), num('rob-fu-vb','1')", '', 'Fuse two independent measurements by inverse variance.', 'Equal variances 1 and readings 0 and 2 fuse to 1 with variance 0.5.', [['A','rob-fu-a','text','0'],['Var A','rob-fu-va','text','1'],['B','rob-fu-b','text','2'],['Var B','rob-fu-vb','text','1']], 'Fuse 0 and 2', 'fuseSensors(0, 1, 2, 1)', 'Reject zero variance', 'fuseSensors(0, 0, 2, 1)'],
  ['Sense', 'kalman', 'Kalman Filter Simulator', 'simulateKalman', "num('rob-kf-x','0'), num('rob-kf-p','1'), num('rob-kf-q','0'), num('rob-kf-r','1'), num('rob-kf-z','1')", '', 'Run one scalar Kalman predict and update.', 'x 0, P 1, Q 0, R 1, and z 1 produce gain 0.5 and estimate 0.5.', [['x','rob-kf-x','text','0'],['P','rob-kf-p','text','1'],['Q','rob-kf-q','text','0'],['R','rob-kf-r','text','1'],['z','rob-kf-z','text','1']], 'Run worked Kalman', 'simulateKalman(0, 1, 0, 1, 1)', 'Reject zero R', 'simulateKalman(0, 1, 0, 0, 1)'],
  ['Sense', 'odometry', 'Robot Odometry Simulator', 'simulateOdometry', "num('rob-od-l','1'), num('rob-od-r','1'), num('rob-od-t','0.5'), num('rob-od-h','0')", '', 'Integrate differential-drive wheel travel.', 'Equal 1 m wheel travel at heading 0 moves 1 m along x.', [['Left','rob-od-l','text','1'],['Right','rob-od-r','text','1'],['Track','rob-od-t','text','0.5'],['Heading','rob-od-h','text','0']], 'Integrate equal wheels', 'simulateOdometry(1, 1, 0.5, 0)', 'Reject tiny track', 'simulateOdometry(1, 1, 0.01, 0)'],
  ['Sense', 'occupancy', 'Occupancy Grid Mapping Explorer', 'exploreOccupancy', "num('rob-oc-p','0.5'), true, num('rob-oc-l','1')", '', 'Update one occupancy cell with a hit or a miss.', 'Prior 0.5 and a hit with log odds 1 raise occupancy above 0.5.', [['Prior','rob-oc-p','text','0.5'],['Log odds','rob-oc-l','text','1']], 'Apply a hit', 'exploreOccupancy(0.5, true, 1)', 'Reject prior 1', 'exploreOccupancy(1, true, 1)'],
  ['Sense', 'slam', 'SLAM Concept Demonstrator', 'demonstrateSlam', "num('rob-sl-e','5'), true", '', 'Show open-loop drift and a teaching loop closure.', 'A loop closure reduces teaching pose error from 5 m to 1 m.', [['Error','rob-sl-e','text','5']], 'Close the loop', 'demonstrateSlam(5, true)', 'Keep open loop', 'demonstrateSlam(5, false)'],
  ['Sense', 'lidar', 'LiDAR Point Cloud Explorer', 'exploreLidar', "num('rob-li-r','2'), num('rob-li-b','90')", '', 'Convert one polar return to Cartesian coordinates.', 'Range 2 m at 90 deg is (0, 2) m in the sensor frame.', [['Range','rob-li-r','text','2'],['Bearing','rob-li-b','text','90']], 'Convert 2 m at 90', 'exploreLidar(2, 90)', 'Reject zero range', 'exploreLidar(0, 90)'],
  ['Sense', 'camera-calib', 'Camera Calibration Demonstrator', 'demonstrateCamera', "num('rob-cam-fx','500'), num('rob-cam-fy','500'), num('rob-cam-cx','320'), num('rob-cam-cy','240'), num('rob-cam-x','0.2'), num('rob-cam-y','0'), num('rob-cam-z','1')", '', 'Project a camera-frame point with the pinhole model.', 'fx 500, X 0.2 m, Z 1 m, and cx 320 produce pixel u 420.', [['fx','rob-cam-fx','text','500'],['fy','rob-cam-fy','text','500'],['cx','rob-cam-cx','text','320'],['cy','rob-cam-cy','text','240'],['X','rob-cam-x','text','0.2'],['Y','rob-cam-y','text','0'],['Z','rob-cam-z','text','1']], 'Project worked pixel', 'demonstrateCamera(500, 500, 320, 240, 0.2, 0, 1)', 'Reject zero depth', 'demonstrateCamera(500, 500, 320, 240, 0.2, 0, 0)'],
  ['Sense', 'visual-odom', 'Visual Odometry Explorer', 'exploreVisualOdometry', "num('rob-vo-dx','10'), num('rob-vo-f','500'), num('rob-vo-z','2')", '', 'Convert a pixel shift into a teaching lateral motion.', '10 px at depth 2 m and focal 500 px is 0.04 m.', [['Pixels','rob-vo-dx','text','10'],['Focal','rob-vo-f','text','500'],['Depth','rob-vo-z','text','2']], 'Convert 10 px', 'exploreVisualOdometry(10, 500, 2)', 'Reject zero focal', 'exploreVisualOdometry(10, 0, 2)'],
  ['ROS', 'ros-nodes', 'ROS 2 Node and Topic Explorer', 'exploreRosNodes', "readInput('rob-ros-role','topic')", 'topic', 'Name a ROS 2 graph role.', 'A topic is a named stream with a message type. This does not start ROS 2.', [['Role','rob-ros-role','select','topic',['node','topic','publisher','subscriber','service','action']]], 'Show topic role', "exploreRosNodes('topic')", 'Reject unknown role', "exploreRosNodes('timer')"],
  ['ROS', 'ros-pubsub', 'ROS 2 Publisher/Subscriber Simulator', 'simulateRosPubSub', "num('rob-ps-p','10'), num('rob-ps-r','8'), num('rob-ps-q','2')", '', 'Count published, received, and dropped teaching messages.', '10 published, 8 received, and queue 2 drop 0 messages.', [['Published','rob-ps-p','text','10'],['Received','rob-ps-r','text','8'],['Queue','rob-ps-q','text','2']], 'Count worked messages', 'simulateRosPubSub(10, 8, 2)', 'Reject extra receives', 'simulateRosPubSub(4, 5, 2)'],
  ['ROS', 'ros-qos', 'ROS 2 QoS Explorer', 'exploreRosQos', "readInput('rob-qos-pr','reliable'), readInput('rob-qos-sr','best_effort'), readInput('rob-qos-pd','volatile'), readInput('rob-qos-sd','volatile')", '', 'Check reliability and durability compatibility.', 'A reliable publisher can serve a best_effort subscriber. A best_effort publisher cannot serve a reliable subscriber.', [['Pub rel','rob-qos-pr','select','reliable',['reliable','best_effort']],['Sub rel','rob-qos-sr','select','best_effort',['reliable','best_effort']],['Pub dur','rob-qos-pd','select','volatile',['volatile','transient_local']],['Sub dur','rob-qos-sd','select','volatile',['volatile','transient_local']]], 'Check compatible QoS', "exploreRosQos('reliable', 'best_effort', 'volatile', 'volatile')", 'Reject incompatible QoS', "exploreRosQos('best_effort', 'reliable', 'volatile', 'volatile')"],
  ['ROS', 'tf2', 'TF2 Coordinate Transformation Explorer', 'exploreTf2', "num('rob-tf-p','10'), num('rob-tf-c','3')", '', 'Compose a child local X with a parent X.', 'Parent 10 and local 3 produce world X 13. This does not run TF2.', [['Parent','rob-tf-p','text','10'],['Child','rob-tf-c','text','3']], 'Compose 10 and 3', 'exploreTf2(10, 3)', 'Reject out-of-range parent', 'exploreTf2(80, 1)'],
  ['ROS', 'state-machine', 'Robot State Machine Simulator', 'simulateRobotFsm', "readInput('rob-fsm-s','idle'), readInput('rob-fsm-e','start')", '', 'Apply one legal robot-state transition.', 'idle plus start becomes navigate. An illegal event is rejected.', [['State','rob-fsm-s','select','idle',['idle','navigate','act','recover','fault']],['Event','rob-fsm-e','select','start',['start','arrive','blocked','done','fail','clear','estop','reset','lose']]], 'Start from idle', "simulateRobotFsm('idle', 'start')", 'Reject illegal event', "simulateRobotFsm('idle', 'arrive')"],
  ['ROS', 'behavior-tree', 'Behavior Tree Explorer', 'exploreBehaviorTree', "num('rob-bt-b','80'), true, false", '', 'Tick a teaching behavior tree.', 'Battery 80, localized, and no completed goal selects navigate. Battery below 15 selects dock.', [['Battery','rob-bt-b','text','80']], 'Navigate when localized', 'exploreBehaviorTree(80, true, false)', 'Dock on low battery', 'exploreBehaviorTree(10, true, false)'],
  ['Plan', 'astar', 'A* Robot Navigation Workbench', 'findRobotPathAstar', "num('rob-as-sx','0'), num('rob-as-sy','0'), num('rob-as-gx','0'), num('rob-as-gy','3')", '', 'Search a 5 by 5 teaching grid with A star.', 'From (0, 0) to (0, 3) the path cost is 3.', [['SX','rob-as-sx','text','0'],['SY','rob-as-sy','text','0'],['GX','rob-as-gx','text','0'],['GY','rob-as-gy','text','3']], 'Path to 0,3', 'findRobotPathAstar(0, 0, 0, 3)', 'Reject occupied start', 'findRobotPathAstar(1, 1, 0, 3)'],
  ['Plan', 'rrt', 'RRT Path Planning Simulator', 'simulateRrt', "num('rob-rrt-s','7'), num('rob-rrt-n','12')", '', 'Grow a deterministic teaching RRT.', 'Seed 7 and 12 samples grow a tree. This does not plan a physical robot.', [['Seed','rob-rrt-s','text','7'],['Samples','rob-rrt-n','text','12']], 'Grow seed 7', 'simulateRrt(7, 12)', 'Reject few samples', 'simulateRrt(7, 2)'],
  ['Plan', 'obstacle', 'Obstacle Avoidance Simulator', 'avoidObstacle', "num('rob-ob-d','0.4'), num('rob-ob-st','0.3'), num('rob-ob-sl','0.8')", '', 'Choose cruise, slow, or stop from a teaching distance.', 'Distance 0.4 m with stop 0.3 m and slow 0.8 m selects slow.', [['Distance','rob-ob-d','text','0.4'],['Stop','rob-ob-st','text','0.3'],['Slow','rob-ob-sl','text','0.8']], 'Slow at 0.4 m', 'avoidObstacle(0.4, 0.3, 0.8)', 'Stop at 0.2 m', 'avoidObstacle(0.2, 0.3, 0.8)'],
  ['Plan', 'trajectory', 'Robot Trajectory Planning Workbench', 'planTrajectory', "num('rob-tr-d','2'), num('rob-tr-v','1'), num('rob-tr-a','1')", '', 'Build a trapezoidal or triangular teaching profile.', '2 m, vmax 1 m/s, and amax 1 m/s^2 produce a trapezoid of 3 s.', [['Distance','rob-tr-d','text','2'],['Vmax','rob-tr-v','text','1'],['Amax','rob-tr-a','text','1']], 'Plan 2 m trapezoid', 'planTrajectory(2, 1, 1)', 'Reject zero distance', 'planTrajectory(0, 1, 1)'],
  ['Plan', 'diff-drive', 'Differential Drive Robot Simulator', 'simulateDiffDrive', "num('rob-dd-l','10'), num('rob-dd-r','10'), num('rob-dd-t','0.5'), num('rob-dd-w','0.05')", '', 'Convert wheel speeds into body velocity.', 'Equal 10 rad/s wheels, radius 0.05 m, give v 0.5 m/s and omega 0.', [['Left','rob-dd-l','text','10'],['Right','rob-dd-r','text','10'],['Track','rob-dd-t','text','0.5'],['Radius','rob-dd-w','text','0.05']], 'Drive straight', 'simulateDiffDrive(10, 10, 0.5, 0.05)', 'Reject tiny wheel', 'simulateDiffDrive(10, 10, 0.5, 0)'],
  ['Plan', 'pick-place', 'Robotic Arm Pick-and-Place Simulator', 'simulatePickPlace', "num('rob-pp-x','1'), num('rob-pp-y','1'), num('rob-pp-l1','1'), num('rob-pp-l2','1'), true", '', 'Solve a teaching pick after a closed grasp command.', 'Object (1, 1) with 1 m links and a closed gripper returns the elbow-up IK solution.', [['X','rob-pp-x','text','1'],['Y','rob-pp-y','text','1'],['L1','rob-pp-l1','text','1'],['L2','rob-pp-l2','text','1']], 'Pick worked object', 'simulatePickPlace(1, 1, 1, 1, true)', 'Reject open gripper', 'simulatePickPlace(1, 1, 1, 1, false)'],
  ['Robot', 'multi-robot', 'Multi-Robot Coordination Simulator', 'coordinateMultiRobot', "num('rob-mr-r','4'), num('rob-mr-t','3'), num('rob-mr-f','1')", '', 'Assign teaching tasks to available robots.', '4 robots, 3 tasks, and 1 failure assign 3 tasks.', [['Robots','rob-mr-r','text','4'],['Tasks','rob-mr-t','text','3'],['Failed','rob-mr-f','text','1']], 'Assign 3 tasks', 'coordinateMultiRobot(4, 3, 1)', 'Reject total failure', 'coordinateMultiRobot(2, 2, 2)'],
  ['Robot', 'drone', 'Drone Flight Dynamics Demonstrator', 'demonstrateDrone', "num('rob-dr-r','0'), num('rob-dr-t','20'), num('rob-dr-m','1.5')", '', 'Compare teaching thrust with hover weight. This does not fly a drone.', 'Mass 1.5 kg has hover weight 14.715 N. The laboratory does not authorize a flight.', [['Roll','rob-dr-r','text','0'],['Thrust','rob-dr-t','text','20'],['Mass','rob-dr-m','text','1.5']], 'Show hover weight', 'demonstrateDrone(0, 20, 1.5)', 'Reject low thrust', 'demonstrateDrone(0, 2, 1.5)'],
  ['Robot', 'battery', 'Robot Battery and Energy Calculator', 'calculateBattery', "num('rob-ba-v','12'), num('rob-ba-a','10'), num('rob-ba-w','40')", '', 'Compute watt hours and a teaching runtime.', '12 V times 10 Ah is 120 Wh. At 40 W the teaching runtime is 3 h.', [['Voltage','rob-ba-v','text','12'],['Ah','rob-ba-a','text','10'],['Watts','rob-ba-w','text','40']], 'Compute 3 h runtime', 'calculateBattery(12, 10, 40)', 'Reject zero power', 'calculateBattery(12, 10, 0)'],
  ['Robot', 'latency', 'Robot Communication Latency Simulator', 'simulateRobotLatency', "num('rob-la-d','4'), num('rob-la-p','3'), num('rob-la-h','100')", '', 'Compare teaching latency with a control period.', '100 Hz allows 10 ms. 4 ms delay plus 3 ms process time fits.', [['Delay','rob-la-d','text','4'],['Process','rob-la-p','text','3'],['Hz','rob-la-h','text','100']], 'Check 100 Hz budget', 'simulateRobotLatency(4, 3, 100)', 'Reject missed period', 'simulateRobotLatency(8, 5, 100)'],
  ['Robot', 'fault', 'Robot Fault Recovery Simulator', 'recoverRobotFault', "readInput('rob-fa-f','sensor'), true", '', 'Choose a safe teaching response to a robot fault.', 'A sensor fault with the watchdog enabled holds and requests a second sensor.', [['Fault','rob-fa-f','select','sensor',['sensor','actuator','comms','none']]], 'Recover sensor fault', "recoverRobotFault('sensor', true)", 'Reject disabled watchdog', "recoverRobotFault('sensor', false)"],
  ['Robot', 'safety-zone', 'Robot Safety Zone Demonstrator', 'demonstrateSafetyZone', "num('rob-sz-d','2'), num('rob-sz-z','1'), num('rob-sz-s','0.4')", '', 'Check a teaching safety zone. This is not a certified safety system.', 'A person 2 m away from a 1 m zone is clear. A moving robot with a person inside the zone is rejected.', [['Distance','rob-sz-d','text','2'],['Zone','rob-sz-z','text','1'],['Speed','rob-sz-s','text','0.4']], 'Check clear zone', 'demonstrateSafetyZone(2, 1, 0.4)', 'Reject occupied moving zone', 'demonstrateSafetyZone(0.5, 1, 0.4)'],
  ['Robot', 'digital-twin', 'Digital Twin and Simulation Explorer', 'exploreDigitalTwin', "num('rob-tw-s','10'), num('rob-tw-w','10.2'), true", '', 'Compare simulation time with a wall-clock hint.', 'Simulation time 10 s and wall hint 10.2 s show 0.2 s drift. Simulated readings are not hardware.', [['Sim','rob-tw-s','text','10'],['Wall','rob-tw-w','text','10.2']], 'Compare clocks', 'exploreDigitalTwin(10, 10.2, true)', 'Reject negative time', 'exploreDigitalTwin(-1, 10, false)'],
];

const imports = [...new Set(labs.map((lab) => lab[3]))].sort();

function control(spec) {
  const [label, id, kind, value, options] = spec;
  if (kind === 'select') {
    return `<label className="text-xs">${label}<select className="ml-2 rounded border px-2 py-1" defaultValue="${value}" id="${id}" aria-label="${label}">${options.map((opt) => `<option value="${opt}">${opt}</option>`).join('')}</select></label>`;
  }
  return `<label className="text-xs">${label}<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="${value}" id="${id}" aria-label="${label}" /></label>`;
}

const sections = ['Math', 'Kin', 'Ctrl', 'Sense', 'ROS', 'Plan', 'Robot'];
const sectionFns = sections.map((section) => {
  const items = labs.filter((lab) => lab[0] === section);
  const states = items.map((lab) => `  const [${lab[1].replace(/-/g, '_')}, set_${lab[1].replace(/-/g, '_')}] = useState<RoboticsLabResult | null>(null);`).join('\n');
  const frames = items.map((lab) => {
    const id = lab[1].replace(/-/g, '_');
    const controls = lab[8].map(control).join('\n        ');
    return `      <LabFrame title="${lab[2]}" objective="${lab[6]}" expected="${lab[7]}" result={${id}} onReset={() => set_${id}(null)}>
        ${controls}
        <Button size="sm" variant="secondary" onClick={() => { set_${id}(${lab[3]}(${lab[4]})); onComplete('${lab[1]}'); }}>Run ${lab[2]}</Button>
        <Button size="sm" onClick={() => { set_${id}(${lab[10]}); onComplete('${lab[1]}'); }}>${lab[9]}</Button>
        <Button size="sm" variant="secondary" onClick={() => set_${id}(${lab[12]})}>${lab[11]}</Button>
      </LabFrame>`;
  }).join('\n');
  return `function ${section}Labs({ onComplete }: { onComplete: (id: RoboticsLabId) => void }) {
${states}
  return (
    <>
${frames}
    </>
  );
}`;
}).join('\n\n');

const file = `import { useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ROBOTICS_CHALLENGES,
  ROBOTICS_COURSE_MODULES,
  ROBOTICS_ENGINEERING_SIMULATION_LABEL,
  ROBOTICS_JOURNEY,
  ROBOTICS_LABS,
  ROBOTICS_LESSON_LINKS,
  ROBOTICS_PATHS,
  ${imports.join(',\n  ')},
  loadRoboticsEngineeringProgress,
  markRoboticsLab,
  masteryFromRoboticsEngineering,
  saveRoboticsEngineeringProgress,
  type RoboticsEngineeringProgress,
  type RoboticsLabId,
  type RoboticsLabResult,
} from '@/domain/robotics-engineering';

const SECTIONS = ['Learn', 'Math', 'Kin', 'Ctrl', 'Sense', 'ROS', 'Plan', 'Robot', 'Paths', 'Interview', 'Sources'] as const;
type Section = (typeof SECTIONS)[number];

function LabFrame({ title, objective, expected, children, result, onReset }: { title: string; objective: string; expected: string; children: ReactNode; result: RoboticsLabResult | null; onReset: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="mt-1 max-w-[72ch] text-xs text-[var(--text-secondary)]">{objective}</p>
          <p className="mt-1 max-w-[72ch] text-xs text-[var(--text-muted)]">Expected: {expected}</p>
        </div>
        <Button size="sm" variant="secondary" onClick={onReset} aria-label={\`Reset \${title}\`}>Reset</Button>
      </div>
      <p className="mt-2 text-xs text-[var(--text-muted)]">{ROBOTICS_ENGINEERING_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
      {result ? (
        <div className="mt-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3 text-xs" role="status">
          <p className="font-medium">{result.ok ? result.output : result.error}</p>
          <p className="mt-1 text-[var(--text-muted)]">{result.exact ? 'Exact teaching result.' : 'Approximate or derived teaching result. Not a measured robot, ROS 2, or sensor capture.'}</p>
          <ol className="mt-2 list-decimal pl-4">{result.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        </div>
      ) : null}
    </section>
  );
}

function readInput(id: string, fallback: string): string {
  return (document.getElementById(id) as HTMLInputElement | HTMLSelectElement | null)?.value ?? fallback;
}

function num(id: string, fallback: string): number {
  return Number(readInput(id, fallback));
}

export function RoboticsEngineeringView({
  onOpenLesson, onOpenCase, onOpenStudio, onOpenHardware, onOpenOs, onOpenNetwork, onOpenAlgorithms, onOpenEmbedded, onOpenMath, onOpenAi, onOpenSecurity, onOpenNotes, onOpenCurriculum, onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenHardware: () => void;
  onOpenOs: () => void;
  onOpenNetwork: () => void;
  onOpenAlgorithms: () => void;
  onOpenEmbedded: () => void;
  onOpenMath: () => void;
  onOpenAi: () => void;
  onOpenSecurity: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [moduleId, setModuleId] = useState(ROBOTICS_COURSE_MODULES[0].id);
  const [progress, setProgress] = useState<RoboticsEngineeringProgress>(() => loadRoboticsEngineeringProgress());
  const mastery = masteryFromRoboticsEngineering(progress);
  const persist = (next: RoboticsEngineeringProgress) => { setProgress(next); saveRoboticsEngineeringProgress(next); };
  const complete = (id: RoboticsLabId) => persist(markRoboticsLab(progress, id));
  const active = ROBOTICS_COURSE_MODULES.find((item) => item.id === moduleId) ?? ROBOTICS_COURSE_MODULES[0];

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Robotics Engineering: From Robot Fundamentals to Autonomous Intelligent Systems</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">Study robot mathematics, kinematics, sensing, control, ROS 2 concepts, localization, planning, and safety. {ROBOTICS_ENGINEERING_SIMULATION_LABEL}</p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Robotics sections">
          {SECTIONS.map((item) => (
            <button key={item} type="button" role="tab" aria-selected={section === item} onClick={() => setSection(item)} className={\`pressable rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium \${section === item ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]' : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'}\`}>{item}</button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-4 text-sm">
          {section === 'Learn' ? (
            <>
              <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <h2 className="text-sm font-semibold">Learning journey</h2>
                <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">{ROBOTICS_JOURNEY.map((item) => <li key={item}>{item}</li>)}</ul>
                <div className="mt-3 flex flex-wrap gap-2">
                  {ROBOTICS_COURSE_MODULES.map((item) => (
                    <Button key={item.id} size="sm" variant={item.id === moduleId ? 'primary' : 'secondary'} onClick={() => setModuleId(item.id)}>{item.title}</Button>
                  ))}
                </div>
              </section>
              <article className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <h2 className="text-base font-semibold">{active.title}</h2>
                <p className="mt-2 text-[var(--text-secondary)]">{active.simple}</p>
                {active.technical.split('\\n\\n').map((paragraph) => <p key={paragraph} className="mt-2 max-w-[80ch] text-[var(--text-secondary)]">{paragraph}</p>)}
                <p className="mt-3 text-xs font-medium">Teaching diagram</p>
                <ol className="mt-1 flex flex-wrap gap-2" aria-label={\`\${active.title} diagram\`}>
                  {active.diagram.map((step, index) => <li key={\`\${step}-\${index}\`} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2 py-1 font-mono text-xs">{index + 1}. {step}</li>)}
                </ol>
                <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{active.code}</pre>
                <p className="mt-2 text-xs">Example: {active.example}</p>
                <p className="mt-1 text-xs">Use case: {active.useCase}</p>
                <ol className="mt-1 list-decimal pl-5 text-xs text-[var(--text-secondary)]">{active.steps.map((item) => <li key={item}>{item}</li>)}</ol>
                <p className="mt-2 text-xs">Exercise: {active.exercise}</p>
                <p className="mt-1 text-xs">Check: {active.assessment}</p>
                <p className="mt-1 text-xs">Interview: {active.interview}</p>
                <p className="mt-1 text-xs">Reading: {active.reading}</p>
                <p className="mt-1 text-xs">Connections: {active.connections}</p>
                <div className="mt-3 flex flex-wrap gap-2">{active.prerequisites.map((id) => <Button key={id} size="sm" variant="secondary" onClick={() => onOpenLesson(id)}>{id}</Button>)}</div>
              </article>
              <div className="flex flex-wrap gap-2">
                {ROBOTICS_LESSON_LINKS.map((lesson) => <Button key={lesson.id} size="sm" variant="secondary" onClick={() => onOpenLesson(lesson.id)}>{lesson.id} {lesson.title}</Button>)}
                <Button size="sm" variant="secondary" onClick={onOpenHardware}>Hardware route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenOs}>OS route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenNetwork}>Network route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenAlgorithms}>Algorithms route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenEmbedded}>Embedded route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenMath}>Math route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenAi}>AI route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenSecurity}>Security route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenCurriculum}>Curriculum</Button>
                <Button size="sm" variant="secondary" onClick={onOpenNotes}>Notes</Button>
              </div>
            </>
          ) : null}
          {section === 'Math' ? <MathLabs onComplete={complete} /> : null}
          {section === 'Kin' ? <KinLabs onComplete={complete} /> : null}
          {section === 'Ctrl' ? <CtrlLabs onComplete={complete} /> : null}
          {section === 'Sense' ? <SenseLabs onComplete={complete} /> : null}
          {section === 'ROS' ? <ROSLabs onComplete={complete} /> : null}
          {section === 'Plan' ? <PlanLabs onComplete={complete} /> : null}
          {section === 'Robot' ? <RobotLabs onComplete={complete} /> : null}
          {section === 'Paths' ? (
            <ul className="grid gap-2">{ROBOTICS_PATHS.map((path) => <li key={path.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3 text-xs"><p className="font-medium">{path.title}</p><p>{path.lessonIds.join(', ')}</p></li>)}</ul>
          ) : null}
          {section === 'Interview' ? (
            <div className="grid gap-3">
              {ROBOTICS_CHALLENGES.map((challenge) => <section key={challenge.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4"><h2 className="text-sm font-semibold">{challenge.title}</h2><ul className="mt-2 list-disc pl-5 text-xs">{challenge.requirements.map((item) => <li key={item}>{item}</li>)}</ul></section>)}
              <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Open interviews</Button>
              <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-robotics-warehouse-hypothetical')}>Open a robotics case</Button>
              <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Studio</Button>
            </div>
          ) : null}
          {section === 'Sources' ? (
            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4 text-xs">
              <h2 className="text-sm font-semibold">Sources and limits</h2>
              <p className="mt-2">Published lessons LES-001, LES-016, LES-018, LES-019, LES-022, LES-023, LES-032, LES-035, LES-036, LES-037, LES-071, LES-073, LES-096, LES-114, LES-126, and LES-127 remain the canonical hardware, programming, mathematics, algorithm, OS, networking, HLD, security, and AI lessons. The embedded, math, hardware, OS, network, algorithm, AI, and security routes stay in place.</p>
              <p className="mt-2">Laboratories do not run ROS 2, Gazebo, Webots, a physical robot, a drone, a real sensor, or a measured robot benchmark. Educational content is not certification and is not suitable for safety-critical deployment. Drone examples stay educational and do not authorize a flight.</p>
              <p className="mt-2">Implemented laboratories: {ROBOTICS_LABS.length}.</p>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

${sectionFns}
`;

fs.mkdirSync(new URL('../src/components/robotics-engineering', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../src/components/robotics-engineering/robotics-engineering-view.tsx', import.meta.url), file);
console.log('wrote view', labs.length);
