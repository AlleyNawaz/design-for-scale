# Step 58 Interactive Laboratories

## Reuse

Step 58 reuses the specialized-route laboratory pattern. Engines live in `src/domain/embedded-engineering/labs.ts`. The Embedded view renders them. No second simulator product was added.

Every laboratory frame includes an objective, an expected outcome, learner inputs or presets, a result, step text, a failure path, reset, labeled controls, and this label:

Educational simulation. This laboratory computes a bounded teaching model. It does not flash firmware, read a physical sensor, communicate with a real device, run a real RTOS, or perform a hardware benchmark.

## Laboratories

1. Microcontroller Architecture Explorer
2. GPIO Input and Output Simulator
3. Digital Logic and Pin State Simulator
4. Button Debouncing Simulator
5. PWM Signal Visualizer
6. ADC Sampling Simulator
7. UART Communication Simulator
8. SPI Communication Simulator
9. I2C Bus Communication Simulator
10. CAN Bus Message Simulator
11. Interrupt Handling Simulator
12. Timer and Counter Simulator
13. Real-Time Task Scheduler
14. Rate-Monotonic Scheduling Simulator
15. Earliest-Deadline-First Scheduler
16. RTOS Task State Explorer
17. Semaphore and Mutex Simulator
18. Priority Inversion Demonstrator
19. Embedded Memory Budget Calculator
20. Circular Buffer Explorer
21. Sensor Sampling and Filtering Lab
22. Battery Lifetime Calculator
23. MQTT Publish/Subscribe Simulator
24. IoT Device-to-Cloud Architecture Explorer
25. LoRaWAN Network Planning Exercise
26. IoT Device Provisioning Workflow
27. Secure Boot Verification Demonstrator
28. Firmware OTA Update Simulator
29. Firmware Rollback Simulator
30. Edge-versus-Cloud Processing Simulator
31. Embedded Failure Recovery Simulator
32. Embedded System Performance Analyzer

## Inputs and failure cases

Each laboratory accepts learner parameters and rejects at least one invalid or unsafe teaching case. Examples:

- MCU explorer rejects SRAM larger than flash in the teaching map.
- GPIO rejects a floating input with no pull.
- PWM rejects duty above 100.
- ADC rejects a code outside the bit width.
- UART rejects 9 data bits.
- SPI rejects mode 4.
- I2C rejects a missing ACK.
- CAN rejects identical identifiers.
- Interrupt budget rejects an ISR using more than 20 percent of the period.
- Timer rejects prescaler 0.
- Scheduler rejects execution past the deadline.
- RMS rejects zero tasks.
- EDF rejects utilization above 1.
- RTOS explorer rejects dispatch from blocked.
- Mutex take blocks when the count is 0.
- Priority inversion without inheritance reports unbounded inversion.
- Memory budget rejects SRAM overflow.
- Circular buffer rejects overflow.
- Battery calculator rejects zero average current.
- MQTT rejects a QoS 0 duplicate flag.
- LoRa planner rejects a long SF12 payload.
- Provisioning rejects a reused fleet secret.
- Secure boot rejects a bad signature.
- OTA rejects power loss during download and keeps the previous image.
- Rollback rejects disabled rollback after unconfirmed boots.
- Performance analyzer rejects queue overflow.

## Bounds

- The I2C model checks address and ACK only. It does not model clock stretching or multi-controller arbitration.
- The LoRaWAN planner uses a teaching symbol time and a simplified airtime model. It is not the LoRaWAN airtime formula and not a measured link budget.
- The schedulers are discrete teaching models on a default three-task set. Learners can change the horizon. They cannot edit an arbitrary task list in the current view.
- Secure boot uses teaching flags. It does not verify a real signature.
- MQTT does not connect to a broker.
- Edge times and performance percentages are learner-supplied teaching values.

## Tests

`validate:embedded` passed 2 files and 8 tests. Engine tests cover the 32 laboratories. Journey tests cover representative laboratories, PWM input changes, and a CAN identifier change.

Three interview challenges were added: UART 9600 8N1, RMS for three tasks, and battery duty cycle.
