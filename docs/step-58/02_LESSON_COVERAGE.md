# Step 58 Embedded Systems Lesson Coverage

## Approach

Step 58 did not publish new LessonV2 records. The 22 route modules are teaching notes inside the embedded route. They are not LessonV2 search records.

The modules connect to published hardware, programming, operating-system, networking, security, and availability lessons.

## Module coverage

### Introduction to embedded systems

The module defines dedicated-purpose computing, standalone, networked, mobile, and real-time devices, hard, firm, and soft deadlines, resource limits, common applications, and the development lifecycle. Examples include automotive, smart home, industrial, consumer, agriculture, and medical devices.

### Microcontroller architecture

The module separates a microcontroller from a microprocessor and names CPU parts, flash, SRAM, EEPROM, clocks, reset, GPIO, interrupts, timers, watchdogs, ADC, DAC, and memory-mapped registers. It introduces ARM Cortex-M and names AVR, PIC, STM32, and ESP32 without inventing a datasheet.

### Embedded C and C++ programming

The module covers fixed-width types, pointers, masks, volatile, stack and heap, endianness, alignment, undefined behavior, MISRA C ideas, RAII, and static allocation. Code sketches teach register concepts. The browser does not access physical hardware.

### Digital electronics and hardware interfaces

The module covers digital and analog signals, logic levels, pull resistors, debounce, PWM, ADC, noise, electrical limits, grounding, schematics, and protection.

### Sensors and actuators

The module covers common sensors and actuators, sampling, calibration, accuracy, resolution, filtering, conditioning, and sensor fusion. Examples include an environmental monitor and an irrigation controller.

### Embedded communication protocols

The module compares UART, SPI, I2C, CAN, LIN, RS-232, RS-485, USB, Modbus RTU, Modbus TCP, one-wire, BLE, and Wi-Fi. It explains baud, duplex, addressing, arbitration, timeouts, and controller and peripheral roles.

### Interrupts, timers, and event-driven firmware

The module compares polling and interrupts, names priority and latency, and explains short ISRs, timers, PWM, event queues, shared variables, and critical sections.

### Real-time computing

The module defines WCET, response time, jitter, utilization, RMS, deadline-monotonic scheduling, and EDF. The three-task RMS bound is taught as about 0.779 and as sufficient, not necessary.

### Real-time operating systems

The module compares bare metal and an RTOS, names task states, mutexes, semaphores, queues, stacks, deadlock, and priority inversion. FreeRTOS and Zephyr are introduced as concepts. The browser does not run a real RTOS.

### Memory management and resource optimization

The module covers static allocation, fragmentation, circular buffers, pools, DMA buffers, flash wear, and a teaching memory budget.

### Firmware architecture and development

The module covers HAL, BSP, drivers, startup, vector tables, linker scripts, cross-compilation, debug versus release builds, and versioning.

### Embedded debugging and testing

The module covers JTAG, SWD, breakpoints, logs, logic analyzers, oscilloscopes, unit tests, HIL, fault injection, and watchdog recovery. It does not claim a probe session occurred.

### Power management and low-power computing

The module covers sleep, wake sources, duty cycle, radio cost, and battery estimates. 2000 mAh at 10 mA is taught as 200 ideal hours.

### Internet of Things architecture

The module covers device, gateway, and cloud roles, identity, provisioning, telemetry, commands, registries, digital twins, fleets, and store-and-forward.

### IoT communication and messaging

The module covers MQTT topics, QoS, retain, last will, CoAP, HTTP, WebSockets, AMQP, JSON, Protocol Buffers, CBOR, reconnects, and idempotent handlers.

### Wireless and low-power IoT networks

The module compares Wi-Fi, BLE, Zigbee, Thread, Matter, LoRaWAN, NB-IoT, LTE-M, and 5G IoT by range, bandwidth, power, and cost.

### Embedded and IoT security

The module is defensive. It covers threat modeling, secure boot, identity, key storage, TLS, debug protection, signed OTA, replay, and decommissioning. It does not teach unauthorized access.

### Firmware updates and device lifecycle management

The module covers bootloaders, signed packages, A/B partitions, interrupted updates, rollback, canaries, and retirement.

### Edge computing and industrial IoT

The module compares edge and cloud processing and introduces PLC, SCADA, OPC UA, and Modbus at a teaching level. Local control stays available when the cloud is down.

### Embedded reliability and safety engineering

The module covers fault models, watchdogs, brownout, fail-safe outputs, MTBF, MTTR, and simple availability. The course is not certification or regulatory approval.

### Embedded performance engineering

The module covers CPU load, ISR load, queue sizing, latency, and the difference between a teaching check and a hardware benchmark.

### Advanced embedded system design

The module covers multicore, DMA, DSP, TinyML at a teaching level, embedded Linux, device trees, and fleet gateways. It separates MCU firmware from embedded Linux.

## Publication

No incomplete LessonV2 module was marked published to raise a completion percentage. Route modules remain teaching notes.
