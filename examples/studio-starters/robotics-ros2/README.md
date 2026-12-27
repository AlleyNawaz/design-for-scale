# robotics-ros2

Educational starter for Design for Scale. Implement `createRoboticsRos2` so `run` and `inspect` validate input, publish a deterministic result, and keep a trace.

Project: ROS 2 Robot Architecture

This is a single-process teaching model. It does not run ROS 2, Gazebo, Webots, a physical robot, a drone, a real sensor, or a measured robot benchmark. The Design for Scale web app does not execute this project code.

Real ROS 2 examples require a sourced ROS 2 environment and are not executed here.

Python sketch:

```python
# Requires rclpy. Not executed by this course.
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import LaserScan

class ScanPub(Node):
    def __init__(self):
        super().__init__('scan_pub')
        self.pub = self.create_publisher(LaserScan, 'scan', 10)
```

C++ sketch:

```cpp
// Requires rclcpp. Not executed by this course.
auto pub = create_publisher<sensor_msgs::msg::LaserScan>("scan", 10);
```

A topic is a stream. A service is request and reply. An action reports progress until the goal ends. QoS on publisher and subscriber must be compatible. TF2 lookups need named frames and a timestamp.
