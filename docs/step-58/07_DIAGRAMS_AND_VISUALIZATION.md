# Step 58 Diagrams and Visualization

## Approach

Each route module includes a numbered teaching sequence. The Embedded view renders that sequence as an ordered list labeled Teaching diagram. These sequences explain a data flow or control flow. They are not decorative images.

No new SVG StructuredDiagram records were added to LessonV2. There is no dedicated diagram validator in `package.json`.

## Teaching sequences

- Microcontroller execution: reset, fetch, flash instruction, register or SRAM, peripheral register
- Memory and build: source, compiler, object files, linker script, flash image
- GPIO: switch, pull resistor, input, debounce, firmware state
- Sensors: physical quantity, sensor, conditioning, sample and filter, control decision
- Buses: driver, peripheral, wires or radio, peer, timeout or ACK
- Interrupts: event, controller, ISR, queue or flag, main or task
- Real-time schedule: release, ready, run, complete or miss, next period
- RTOS states: ready, running, blocked, ready, running
- Memory map: flash image, SRAM data, stack, heap or pools, DMA buffer
- Firmware startup: reset vector, startup, drivers, state machine, application
- Debug: fault, log or probe, reproduce, fix, regression test
- Power: wake, sample, transmit or store, sleep, repeat
- IoT: device, gateway, broker or cloud, registry, operator
- MQTT: publisher, broker, topic, subscriber, optional retain
- Wireless: device radio, gateway or phone, network server, application
- Secure boot: immutable boot, signature check, application, TLS session, signed update
- OTA: download, verify, write slot B, reboot, confirm or rollback
- Industrial edge: sensor, PLC or MCU, edge gateway, SCADA or cloud, operator
- Reliability: fault, detect, safe output, reset or degrade, report
- Performance: ISR, queue, task, driver, actuator or radio
- Advanced design: MCU firmware, or bootloader, Linux kernel, user space gateway

## Laboratory visualization

Laboratories show numeric or state results and a step list. PWM, ADC, UART, timer, RMS, battery, LoRa, and scheduler laboratories compute teaching values. They do not draw a captured waveform or a live bus trace.

## Limits

The diagrams are numbered sequences, not circuit drawings, timing scopes, or packet captures. A learner still needs a schematic and a datasheet for a real board.
