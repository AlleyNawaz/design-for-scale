export const ROBOTICS_ENGINEERING_SIMULATION_LABEL =
  'Educational simulation. This laboratory computes a bounded teaching model. It does not run ROS 2, Gazebo, Webots, a physical robot, a drone, a real sensor, or a measured robot benchmark.';

export const ROBOTICS_LABS = [
  { id: 'anatomy', title: 'Robot Anatomy Explorer', section: 'Math' },
  { id: 'frames', title: 'Robot Coordinate Frame Explorer', section: 'Math' },
  { id: 'transform-2d', title: '2D Coordinate Transformation Workbench', section: 'Math' },
  { id: 'transform-3d', title: '3D Homogeneous Transformation Simulator', section: 'Math' },
  { id: 'two-link', title: 'Two-Link Robotic Arm Simulator', section: 'Kin' },
  { id: 'fk', title: 'Forward Kinematics Calculator', section: 'Kin' },
  { id: 'ik', title: 'Inverse Kinematics Workbench', section: 'Kin' },
  { id: 'workspace', title: 'Robot Workspace Visualizer', section: 'Kin' },
  { id: 'singularity', title: 'Robot Singularity Demonstrator', section: 'Kin' },
  { id: 'dynamics', title: 'Robot Dynamics Calculator', section: 'Kin' },
  { id: 'pid', title: 'PID Controller Simulator', section: 'Ctrl' },
  { id: 'pid-tune', title: 'PID Tuning Workbench', section: 'Ctrl' },
  { id: 'sensor-noise', title: 'Sensor Noise Simulator', section: 'Sense' },
  { id: 'sensor-fusion', title: 'Sensor Fusion Demonstrator', section: 'Sense' },
  { id: 'kalman', title: 'Kalman Filter Simulator', section: 'Sense' },
  { id: 'odometry', title: 'Robot Odometry Simulator', section: 'Sense' },
  { id: 'occupancy', title: 'Occupancy Grid Mapping Explorer', section: 'Sense' },
  { id: 'slam', title: 'SLAM Concept Demonstrator', section: 'Sense' },
  { id: 'lidar', title: 'LiDAR Point Cloud Explorer', section: 'Sense' },
  { id: 'camera-calib', title: 'Camera Calibration Demonstrator', section: 'Sense' },
  { id: 'visual-odom', title: 'Visual Odometry Explorer', section: 'Sense' },
  { id: 'ros-nodes', title: 'ROS 2 Node and Topic Explorer', section: 'ROS' },
  { id: 'ros-pubsub', title: 'ROS 2 Publisher/Subscriber Simulator', section: 'ROS' },
  { id: 'ros-qos', title: 'ROS 2 QoS Explorer', section: 'ROS' },
  { id: 'tf2', title: 'TF2 Coordinate Transformation Explorer', section: 'ROS' },
  { id: 'state-machine', title: 'Robot State Machine Simulator', section: 'ROS' },
  { id: 'behavior-tree', title: 'Behavior Tree Explorer', section: 'ROS' },
  { id: 'astar', title: 'A* Robot Navigation Workbench', section: 'Plan' },
  { id: 'rrt', title: 'RRT Path Planning Simulator', section: 'Plan' },
  { id: 'obstacle', title: 'Obstacle Avoidance Simulator', section: 'Plan' },
  { id: 'trajectory', title: 'Robot Trajectory Planning Workbench', section: 'Plan' },
  { id: 'diff-drive', title: 'Differential Drive Robot Simulator', section: 'Plan' },
  { id: 'pick-place', title: 'Robotic Arm Pick-and-Place Simulator', section: 'Plan' },
  { id: 'multi-robot', title: 'Multi-Robot Coordination Simulator', section: 'Robot' },
  { id: 'drone', title: 'Drone Flight Dynamics Demonstrator', section: 'Robot' },
  { id: 'battery', title: 'Robot Battery and Energy Calculator', section: 'Robot' },
  { id: 'latency', title: 'Robot Communication Latency Simulator', section: 'Robot' },
  { id: 'fault', title: 'Robot Fault Recovery Simulator', section: 'Robot' },
  { id: 'safety-zone', title: 'Robot Safety Zone Demonstrator', section: 'Robot' },
  { id: 'digital-twin', title: 'Digital Twin and Simulation Explorer', section: 'Robot' },
] as const;

export type RoboticsLabId = (typeof ROBOTICS_LABS)[number]['id'];

export interface RoboticsLabResult {
  ok: boolean;
  exact: boolean;
  output: string;
  steps: string[];
  error?: string;
}

export function roboticsOk(output: string, steps: string[], exact = true): RoboticsLabResult {
  return { ok: true, exact, output, steps };
}

export function roboticsFail(error: string, steps: string[] = []): RoboticsLabResult {
  return { ok: false, exact: true, output: '', steps, error };
}
