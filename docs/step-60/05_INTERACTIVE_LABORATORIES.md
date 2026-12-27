# Step 60 Interactive Laboratories

## Reuse

Step 60 reuses the specialized-route laboratory pattern. Engines live in `src/domain/robotics-engineering/labs.ts`. The Robotics view renders them.

Every laboratory frame includes an objective, an expected outcome, learner inputs or presets, a result, step text, a failure path, reset, labeled controls, and this label:

Educational simulation. This laboratory computes a bounded teaching model. It does not run ROS 2, Gazebo, Webots, a physical robot, a drone, a real sensor, or a measured robot benchmark.

## Laboratories

1. Robot Anatomy Explorer
2. Robot Coordinate Frame Explorer
3. 2D Coordinate Transformation Workbench
4. 3D Homogeneous Transformation Simulator
5. Two-Link Robotic Arm Simulator
6. Forward Kinematics Calculator
7. Inverse Kinematics Workbench
8. Robot Workspace Visualizer
9. Robot Singularity Demonstrator
10. Robot Dynamics Calculator
11. PID Controller Simulator
12. PID Tuning Workbench
13. Sensor Noise Simulator
14. Sensor Fusion Demonstrator
15. Kalman Filter Simulator
16. Robot Odometry Simulator
17. Occupancy Grid Mapping Explorer
18. SLAM Concept Demonstrator
19. A* Robot Navigation Workbench
20. RRT Path Planning Simulator
21. Obstacle Avoidance Simulator
22. Robot Trajectory Planning Workbench
23. ROS 2 Node and Topic Explorer
24. ROS 2 Publisher/Subscriber Simulator
25. ROS 2 QoS Explorer
26. TF2 Coordinate Transformation Explorer
27. Robot State Machine Simulator
28. Behavior Tree Explorer
29. Differential Drive Robot Simulator
30. Robotic Arm Pick-and-Place Simulator
31. LiDAR Point Cloud Explorer
32. Camera Calibration Demonstrator
33. Visual Odometry Explorer
34. Multi-Robot Coordination Simulator
35. Drone Flight Dynamics Demonstrator
36. Robot Battery and Energy Calculator
37. Robot Communication Latency Simulator
38. Robot Fault Recovery Simulator
39. Robot Safety Zone Demonstrator
40. Digital Twin and Simulation Explorer

## Failure cases

Laboratories reject an unknown subsystem, an unknown frame, a zero 2D scale, an unreachable inverse-kinematics target, a radius outside the workspace, a stretched singularity, a non-positive dynamics mass, dt 0, all-zero PID gains, seed 0, zero sensor variance, R 0, a tiny odometry track, prior occupancy 1, range 0, camera Z 0, an occupied A* start, too few RRT samples, slow distance not above stop distance, distance 0 for a trajectory, an open gripper, every robot failed, thrust too low for the hover model, latency above the control period, a fault with the watchdog disabled, and a person inside a moving safety zone.

## Tests

`validate:robotics` passed 2 files and 7 tests. Engine tests cover the 40 laboratory engines with independently checked values. Journey tests cover representative laboratories, a reset, and the Sources honesty text.

Journey tests do not click every laboratory control. Engine tests cover all 40 laboratories.

## Limits

Laboratories are bounded teaching models. The 3D workbench is yaw and translate. The TF2 explorer is one-dimensional. Kalman is scalar. Occupancy is one cell. A* uses a fixed 5 by 5 grid. RRT is a seeded teaching tree. SLAM is a teaching pose-error reduction. The camera laboratory is an undistorted pinhole model. The drone laboratory is a hover-weight check.
