# Step 60 Technical Diagram Coverage

## Approach

Each route module includes a numbered teaching diagram. The diagram is an ordered list of the technical sequence for that module. The view exposes it as an ordered list with an accessible name.

There is no dedicated diagram validator in `package.json`.

## Diagrams

| Module | Sequence |
| --- | --- |
| Introduction | Sense the world, estimate state, plan an action, control actuators, check safety |
| Mathematics | Name the source frame, write the point, apply rotation, apply translation, name the target frame |
| Kinematics | Joint angles, link frames, forward kinematics, tool pose, reach and singularity check |
| Dynamics | Joint pose and speed, mass and inertia, gravity and friction, required torque, actuator limit |
| Sensors | Read sensor, apply calibration, attach timestamp and frame, estimate uncertainty, fuse or reject |
| Actuators | Command, driver, motor, gearbox, joint or wheel, encoder feedback |
| Control | Reference, error, PID, actuator command, plant, measurement |
| Real-time | Sensor sample, estimate, control compute, actuator write, deadline check |
| ROS 2 | Node, publisher, topic, subscriber, QoS match, callback |
| Architecture | Drivers, perception, localization, planning, control, behavior, diagnostics |
| Frames | Map, odom, base, sensor, tool |
| Localization | Motion model, predict, sensor update, pose and covariance, failure check |
| Mapping | Scan, pose estimate, update map, detect loop, optimize pose graph |
| Navigation | Goal, global path, local plan, trajectory, control, collision check |
| Behavior | Check safety, check battery, check localization, navigate, act, recover |
| Vision | Image, calibrate, detect or track, estimate depth, publish pose in a named frame |
| Manipulation | Detect object, estimate pose, plan grasp, inverse kinematics, approach, close gripper, verify |
| Mobile | Wheel speeds, odometry, localization, map, plan, avoid, dock or charge |
| Aerial | IMU, attitude estimate, flight controller, position control, fail-safe |
| Simulation | Robot model, simulated sensors, controller under test, telemetry, validation, sim-to-real limit |
| Communication | Robot node, serialize, network, peer or fleet, timeout, safe state |
| Safety | Monitor, detect fault or person, stop or slow, hold safe state, require reset |
| Industrial | Conveyor, fixture, robot, vision, PLC, safety stop |
| Human-robot interaction | Person intent, robot state, feedback, motion, stop or supervise |
| Multi-robot | Discover robots, share state, allocate tasks, avoid collision, recover failed robot |
| AI | Observation, model, action, safety filter, actuator, evaluation |
| Advanced | Sensors, estimator, planner or policy, whole-body or fleet control, independent safety monitor |

These sequences name the data flow for the module. They are teaching sequences. They are not SVG robot, ROS 2, or SLAM drawings.

## Limits

The prompt asked for diagrams of robot architecture, coordinate frames, kinematics, dynamics, PID, ROS 2, DDS, TF2, sensor fusion, localization, mapping, planning, behavior trees, manipulation, mobile robots, drones, digital twins, multi-robot coordination, and safety. Those relationships are covered by the numbered sequences above. A later step could add SVG drawings if they are designed and validated.
