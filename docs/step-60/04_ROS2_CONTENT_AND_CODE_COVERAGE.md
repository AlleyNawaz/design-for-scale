# Step 60 ROS 2 Content and Code Coverage

## Concepts covered

The ROS 2 module explains:

- nodes, topics, publishers, subscribers, services, and actions
- parameters, launch files, packages, and workspaces
- message types and custom messages
- executors and callback groups
- lifecycle nodes and component composition
- discovery and DDS
- QoS reliability, durability, history, deadline, and liveliness

The frames module introduces TF2 as a transform tree. The communication module connects ROS 2 middleware to latency, jitter, packet loss, teleoperation, and fleet failure.

## Laboratories

- ROS 2 Node and Topic Explorer names a conceptual role. It does not start a graph.
- ROS 2 Publisher/Subscriber Simulator counts published, received, and dropped teaching messages.
- ROS 2 QoS Explorer rejects a reliable subscriber on a best-effort publisher, and a transient-local subscriber on a volatile publisher.
- TF2 Coordinate Transformation Explorer composes parent X 10 and local child X 3 to world X 13. A real TF2 lookup also needs timestamps and a complete tree.

## Code examples

The ROS 2 module includes labeled Python `rclpy` and C++ `rclcpp` sketches. The comments state that a sourced ROS 2 environment is required and that the route does not execute the sketches.

The Studio starter `examples/studio-starters/robotics-ros2/README.md` includes the same labeled sketches. The starter itself is a Node teaching model. It does not run ROS 2.

Question Bank item `pl-0073` states that a ROS 2 Python example needs a ROS 2 runtime.

## What was not executed

ROS 2, DDS, TF2, Gazebo, and Webots are not installed as project dependencies and were not run. No live node, topic, service, action, or transform lookup was verified.

Conceptual browser demonstrations stay labeled as educational simulations.
