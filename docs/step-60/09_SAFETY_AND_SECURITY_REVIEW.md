# Step 60 Safety and Security Review

## Safety teaching

The safety module covers emergency stop, safety zones, collision avoidance, fail-safe states, sensor failure, actuator failure, communication failure, watchdogs, redundancy, and human-robot safety.

ISO 10218, ISO 13849, and ISO 13482 are introduced at a conceptual level. The course states that educational software is not certified and is not suitable for safety-critical deployment.

The safety-zone laboratory rejects a moving robot when a person is inside the declared zone. Distance 0.5 m, zone 1 m, and speed 0.4 m/s is rejected. The demonstrator says it is not a certified safety system.

The fault-recovery laboratory requires a watchdog. A sensor fault holds and requests a second sensor. An actuator fault cuts torque and brakes. A communication fault stops and waits for reconnect.

## Drone teaching

The aerial module and drone laboratory stay educational. Hover weight for 1.5 kg is 14.715 N. The laboratory rejects thrust that is far below the hover model. The text says the examples do not authorize a flight and do not encourage unauthorized or unsafe autonomous operation.

The drone case and Studio project are simulations. They do not fly a drone.

## Security teaching

Security content stays defensive. It covers trust boundaries, command authorization, update integrity, and physical security. Threat modeling reuses LES-114. Question Bank items `sec-0089` through `sec-0094` discuss robot security without attack procedures against a live system.

Cases and Studio constraints say not to contact a live robot, drone, or fleet.

## Simulation honesty

Simulated sensor readings are labeled as synthetic. The digital-twin laboratory distinguishes simulation time from a wall-clock hint. A twin that treats simulated sensors as hardware measurements is described as a teaching failure.

## Limits

No safety certification, cell commissioning, or real emergency-stop hardware was tested. The laboratories are classroom checks. They are not a safety function.
