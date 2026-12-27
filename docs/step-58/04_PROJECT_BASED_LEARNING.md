# Step 58 Project-Based Learning

## Studio projects

Eight Project Studio projects were added. The live Studio schema has no Embedded category, so the projects use Computer architecture.

| Id | Title | Difficulty | Hours |
| --- | --- | --- | --- |
| `stu-emb-env-monitor` | Environmental Monitoring Device | Beginner | 16 |
| `stu-emb-irrigation` | Smart Irrigation Controller | Beginner | 16 |
| `stu-emb-rt-scheduler` | Real-Time Task Scheduler | Intermediate | 20 |
| `stu-emb-secure-iot` | Secure IoT Device | Advanced | 24 |
| `stu-emb-smart-home` | Smart Home Device Network | Intermediate | 20 |
| `stu-emb-industrial` | Industrial Equipment Monitoring | Advanced | 24 |
| `stu-emb-low-power` | Low-Power Remote Sensor | Intermediate | 18 |
| `stu-emb-ota-recovery` | Firmware Update and Recovery System | Expert | 32 |

Each project names the required engineering topics in the problem statement, including sensors, hysteresis, scheduling, identity, MQTT, industrial local trip logic, sleep and battery estimates, or signed OTA recovery.

Each brief includes requirements, architecture notes, data flow, failure boundaries, security notes, validation commands, a testing strategy, and review prompts. Studio briefs share one template. Topic coverage is named in the problem statement rather than as a unique architecture chapter for each project.

Starters live under `examples/studio-starters/emb-*`. Each starter throws `NOT_IMPLEMENTED: run` until the learner implements it. A starter acceptance run for `emb-env-monitor` failed 3 tests with `NOT_IMPLEMENTED: run`, which is the expected scaffold state.

The web app does not execute Studio code. No physical device was constructed or tested.

Published Studio count is 299. Draft Studio project `stu-draft-video-pipeline` stays unpublished.

## Case studies

Ten hypothetical cases were added. Each title contains Hypothetical. Glossary terms come from the curriculum glossary. Practice lab ids are empty.

1. `ecs-emb-automotive-hypothetical`
2. `ecs-emb-agriculture-hypothetical`
3. `ecs-emb-industrial-hypothetical`
4. `ecs-emb-wearable-hypothetical`
5. `ecs-emb-smarthome-hypothetical`
6. `ecs-emb-battery-sensor-hypothetical`
7. `ecs-emb-edge-gateway-hypothetical`
8. `ecs-emb-energy-hypothetical`
9. `ecs-emb-telemetry-hypothetical`
10. `ecs-emb-fleet-hypothetical`

These cases are teaching scenarios. They are not documented company architectures. They distinguish the hypothetical example from any named production system.

Published case count is 203 of 204. Draft case `ecs-draft-video-pipeline` stays unpublished.

## Challenges

Three route challenges were added for UART frame budget, RMS utilization, and battery life. They point learners back to the laboratories.
