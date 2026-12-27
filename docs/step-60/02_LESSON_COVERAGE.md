# Step 60 Robotics Lesson Coverage

## Approach

Step 60 did not publish new LessonV2 records. The 27 route modules are teaching notes inside the robotics route. They are not LessonV2 search records.

The modules connect to published hardware, programming, mathematics, algorithm, operating-system, networking, requirements, security, and AI lessons.

## Module coverage

### Introduction to robotics engineering

The module classifies industrial, mobile, manipulator, autonomous, collaborative, service, humanoid, aerial, and underwater robots. It separates mechanical, electrical, sensing, software, and control subsystems. It distinguishes open-loop from closed-loop control, and autonomous from remotely operated systems.

### Mathematical foundations for robotics

The module covers Cartesian and polar coordinates, vectors, matrices, rotation, translation, homogeneous transforms, trigonometry, probability, and numerical methods. Point `(1, 0)`, scale 2, rotate 90 deg, translate `(3, 4)` becomes `(3, 6)`. Point `(1, 0, 0)`, yaw 90 deg, translate `(2, 3, 0)` becomes `(2, 4, 0)`.

### Robot kinematics

The module covers forward kinematics, inverse kinematics, joints, links, Denavit-Hartenberg conventions, workspace, singularities, and redundant manipulators. Links 1 m and 1 m at 0 deg and 90 deg place the tool at `(1, 1)` m.

### Robot dynamics

The module separates kinematics from dynamics and computes gravity torque `m g lc cos(theta)`. Mass 1 kg, g 9.81 m/s^2, center of mass 0.5 m, and angle 0 deg from horizontal give 4.905 N.m.

### Sensors and robot perception

The module covers encoders, IMUs, LiDAR, radar, ultrasonic and infrared sensors, cameras, force and tactile sensors, GNSS, noise, calibration, sampling, resolution, and uncertainty. Independent sensors 0 and 2 with equal variance 1 fuse to 1 with variance 0.5.

### Actuators and robot hardware

The module covers DC, servo, stepper, brushless, linear, hydraulic, and pneumatic actuators, PWM, gearboxes, power, and thermal limits. It connects to the Step 58 embedded route. A 12 V, 10 Ah battery stores 120 Wh. At 40 W the ideal runtime is 3 h.

### Robot control systems

The module covers feedback, PID, overshoot, settling time, feedforward, cascade, state-space, model predictive, and adaptive control. Reference 1, measurement 0.4, Kp 2, Ki 0.5, Kd 0.1, and dt 0.1 s give output 1.83.

### Real-time robotics software

The module covers loop frequency, deadlines, jitter, deadline misses, threading, shared state, priority inversion, and failure recovery. At 100 Hz the period is 10 ms. Delay 4 ms plus process 3 ms fits. These delays are teaching values.

### Robot Operating System 2

The module covers nodes, topics, services, actions, parameters, launch, executors, lifecycle nodes, DDS, and QoS. The sketches require a sourced ROS 2 environment. The route does not execute them.

### Remaining modules

Software architecture, frames, localization, mapping, navigation, behavior, vision, manipulation, mobile robots, aerial robots, simulation, communication, safety, industrial automation, human-robot interaction, multi-robot systems, robot AI, and advanced methods are covered in the following Step 60 documents:

- `03_MATHEMATICAL_ACCURACY_REVIEW.md`
- `04_ROS2_CONTENT_AND_CODE_COVERAGE.md`
- `05_INTERACTIVE_LABORATORIES.md`
- `08_TECHNICAL_DIAGRAM_COVERAGE.md`
- `09_SAFETY_AND_SECURITY_REVIEW.md`

Those documents record the actual module text and numerical checks. The modules remain shorter than textbook chapters.

## Honesty

Route modules are teaching notes. They do not run ROS 2, Gazebo, Webots, a physical robot, a drone, or a real sensor. Educational content is not certification and is not suitable for safety-critical deployment.
