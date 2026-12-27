# Step 60 Practical Projects and Case Studies

## Studio projects

Ten Project Studio projects were added. The live Studio schema has no Robotics category, so the projects use existing categories.

| Id | Title | Difficulty | Hours | Category |
| --- | --- | --- | --- | --- |
| `stu-robotics-two-link` | Two-Link Robotic Arm | Beginner | 16 | Algorithm engineering |
| `stu-robotics-pid` | PID-Controlled Robot | Beginner | 14 | Computer architecture |
| `stu-robotics-mobile` | Autonomous Mobile Robot | Intermediate | 22 | Algorithm engineering |
| `stu-robotics-ros2` | ROS 2 Robot Architecture | Intermediate | 20 | Distributed systems |
| `stu-robotics-localization` | Robot Localization and Mapping | Advanced | 24 | Algorithm engineering |
| `stu-robotics-warehouse` | Autonomous Warehouse Robot | Advanced | 26 | Distributed systems |
| `stu-robotics-pick-place` | Robotic Pick-and-Place System | Advanced | 24 | Algorithm engineering |
| `stu-robotics-multirobot` | Multi-Robot Coordination | Expert | 30 | Distributed systems |
| `stu-robotics-drone` | Autonomous Drone Simulation | Expert | 28 | Distributed systems |
| `stu-robotics-twin` | Robotic Digital Twin | Expert | 28 | Infrastructure engineering |

Each brief includes a problem statement, learning objectives, requirements, architecture notes, data flow, mathematical notes in the problem text, failure boundaries, safety notes, validation commands, a testing strategy, and review prompts. Studio briefs share one template. Topic coverage is named in the problem statement.

Each project has six phases. Beginner hours are 14 and 16. Intermediate hours are 20 and 22. Advanced hours are 24 and 26. Expert hours are 28 and 30. Related exercise ids reuse `rwe-lab-04`.

Starters live under `examples/studio-starters/robotics-*`. Each starter throws `NOT_IMPLEMENTED: run` until the learner implements it. A starter acceptance run for `robotics-two-link` failed 3 tests with `NOT_IMPLEMENTED: run`, which is the expected scaffold state.

The web app does not execute Studio code. No physical robot, ROS 2 graph, drone flight, or measured benchmark was produced.

Published Studio count is 319. All Studio projects: 320. Draft Studio project `stu-draft-video-pipeline` stays unpublished.

## Case studies

Ten hypothetical cases were added. Each title contains Hypothetical. Glossary terms come from the curriculum glossary. Practice lab ids are empty. Related path ids exist in the learning catalog.

1. `ecs-robotics-warehouse-hypothetical`: a warehouse robot trusts a drifted pose
2. `ecs-robotics-arm-hypothetical`: an industrial arm ignores a stretched singularity
3. `ecs-robotics-cobot-hypothetical`: a collaborative cell keeps moving near a person
4. `ecs-robotics-agri-hypothetical`: an agricultural robot ignores GNSS loss
5. `ecs-robotics-delivery-hypothetical`: an indoor delivery robot skips obstacle recovery
6. `ecs-robotics-fleet-hypothetical`: a robot fleet assigns one aisle twice
7. `ecs-robotics-drone-hypothetical`: a drone planner ignores battery fail-safe
8. `ecs-robotics-inspection-hypothetical`: an inspection robot trusts one failed camera
9. `ecs-robotics-humanoid-hypothetical`: a humanoid controller skips balance fault isolation
10. `ecs-robotics-explore-hypothetical`: an exploration team maps without a shared time rule

Each case names requirements, hardware limits, software layers, sensors, control, perception, localization, planning, communication, reliability, safety, scaling, failure, and trade-offs. Constraints state that no live robot is contacted.

No reliable primary source was used for a named company architecture, so the cases stay hypothetical. They are teaching scenarios. They are not documented company architectures.

Published case count is 223. All cases: 224. Draft case `ecs-draft-video-pipeline` stays unpublished.
