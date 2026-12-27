# Step 60 Mathematical Accuracy Review

## Conventions used

- Angles enter trigonometric functions in radians. Learner inputs that name degrees are converted first.
- The 2D teaching order is scale, then rotate, then translate.
- The 3D teaching model is yaw about Z, then translation. Z stays unchanged by yaw.
- Two-link angles are measured from the positive x axis. The base is at the origin.
- Gravity torque uses the teaching convention that angle 0 means the link is horizontal.
- Occupancy uses natural log odds. Prior 0.5 has log odds 0.
- PID uses `error = reference - measurement`, then updates integral by `error * dt`.
- Differential drive uses wheel speed in rad/s and radius in meters.
- Pinhole projection uses `u = fx X/Z + cx` with Z greater than 0.
- Battery energy is voltage times amp hours. Ideal runtime is energy divided by power.
- Hover weight is mass times 9.81 m/s^2. This is an educational calculation.

## Independently checked values

Engine tests and independent recalculation matched:

- 2D transform `(3, 6)`
- 3D yaw `(2, 4, 0)`
- Two-link forward kinematics `(1, 1)` m
- Inverse kinematics for target `(1, 1)` with 1 m links and elbow up: t1 0 deg, t2 90 deg
- Jacobian at that pose about `[[-1, -1], [1, 0]]`. Joint speed `(1, 0)` rad/s gives tool velocity `(-1, 1)` m/s
- Stretched elbow `t2 = 0` is singular
- Gravity torque `4.905` N.m
- PID output `1.83`
- Scalar Kalman gain `0.5`, estimate `0.5`, covariance `0.5`
- Occupancy after prior 0.5 and hit log odds 1: `0.7310585786300049`, displayed as `0.7311`
- Occupancy after the same prior and a miss of log odds 1: about `0.2689`
- Pinhole pixel u `420`
- Visual odometry `0.04` m
- Differential drive `0.5` m/s and `0` rad/s
- A* teaching cost `3` from `(0, 0)` to `(0, 3)`
- Trapezoid time `3` s for 2 m, vmax 1 m/s, amax 1 m/s^2
- Battery `120` Wh and `3` h
- Hover weight `14.715` N
- Latency `7` ms inside a `10` ms period
- TF2 teaching compose `world X 13`

A numerical result is listed here only if a test or independent recalculation checked it.

## Frame and unit rules

Every worked example in the modules names a frame or a unit where the calculation depends on one. Position, orientation, velocity, and acceleration stay distinct. Kinematics ignores mass. Dynamics includes mass and torque. Localization estimates pose. Mapping records the world. Odometry drifts and is labeled as integrated motion.

## Honesty limits

Laboratories do not run ROS 2, Gazebo, Webots, a physical robot, a drone, or a real sensor.

Teaching numbers are classroom calculations. They are not measured robot traces.

The 3D workbench is yaw and translate. The TF2 explorer is one-dimensional. The Kalman laboratory is scalar. Occupancy is a one-cell update. A* uses a fixed 5 by 5 grid. RRT uses a seeded teaching square. SLAM loop closure reduces a teaching pose error to 20 percent of the open-loop error.

## Remaining accuracy limits

Route modules are shorter than textbook chapters. Denavit-Hartenberg parameters are explained as a convention and are not solved as a full 6-axis chain in a laboratory. Dynamics covers a single-link gravity model. Inverse kinematics reports one requested elbow. Visual odometry ignores rotation and tracking failure. The camera laboratory is an undistorted pinhole model.
