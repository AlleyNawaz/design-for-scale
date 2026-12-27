export const EMBEDDED_ENGINEERING_SIMULATION_LABEL =
  'Educational simulation. This laboratory computes a bounded teaching model. It does not flash firmware, read a physical sensor, communicate with a real device, run a real RTOS, or perform a hardware benchmark.';

export const EMB_LABS = [
  { id: 'mcu-architecture', title: 'Microcontroller Architecture Explorer', section: 'MCU' },
  { id: 'gpio', title: 'GPIO Input and Output Simulator', section: 'MCU' },
  { id: 'digital-logic', title: 'Digital Logic and Pin State Simulator', section: 'MCU' },
  { id: 'debounce', title: 'Button Debouncing Simulator', section: 'MCU' },
  { id: 'pwm', title: 'PWM Signal Visualizer', section: 'Analog' },
  { id: 'adc', title: 'ADC Sampling Simulator', section: 'Analog' },
  { id: 'sensor-filter', title: 'Sensor Sampling and Filtering Lab', section: 'Analog' },
  { id: 'uart', title: 'UART Communication Simulator', section: 'Buses' },
  { id: 'spi', title: 'SPI Communication Simulator', section: 'Buses' },
  { id: 'i2c', title: 'I2C Bus Communication Simulator', section: 'Buses' },
  { id: 'can', title: 'CAN Bus Message Simulator', section: 'Buses' },
  { id: 'interrupts', title: 'Interrupt Handling Simulator', section: 'Time' },
  { id: 'timers', title: 'Timer and Counter Simulator', section: 'Time' },
  { id: 'rt-scheduler', title: 'Real-Time Task Scheduler', section: 'Realtime' },
  { id: 'rms', title: 'Rate-Monotonic Scheduling Simulator', section: 'Realtime' },
  { id: 'edf', title: 'Earliest-Deadline-First Scheduler', section: 'Realtime' },
  { id: 'rtos-states', title: 'RTOS Task State Explorer', section: 'RTOS' },
  { id: 'semaphore-mutex', title: 'Semaphore and Mutex Simulator', section: 'RTOS' },
  { id: 'priority-inversion', title: 'Priority Inversion Demonstrator', section: 'RTOS' },
  { id: 'memory-budget', title: 'Embedded Memory Budget Calculator', section: 'Memory' },
  { id: 'circular-buffer', title: 'Circular Buffer Explorer', section: 'Memory' },
  { id: 'battery', title: 'Battery Lifetime Calculator', section: 'Power' },
  { id: 'mqtt', title: 'MQTT Publish/Subscribe Simulator', section: 'IoT' },
  { id: 'iot-cloud', title: 'IoT Device-to-Cloud Architecture Explorer', section: 'IoT' },
  { id: 'lorawan', title: 'LoRaWAN Network Planning Exercise', section: 'IoT' },
  { id: 'provisioning', title: 'IoT Device Provisioning Workflow', section: 'IoT' },
  { id: 'secure-boot', title: 'Secure Boot Verification Demonstrator', section: 'Security' },
  { id: 'ota', title: 'Firmware OTA Update Simulator', section: 'Security' },
  { id: 'rollback', title: 'Firmware Rollback Simulator', section: 'Security' },
  { id: 'edge-cloud', title: 'Edge-versus-Cloud Processing Simulator', section: 'Reliability' },
  { id: 'failure-recovery', title: 'Embedded Failure Recovery Simulator', section: 'Reliability' },
  { id: 'perf-analyzer', title: 'Embedded System Performance Analyzer', section: 'Reliability' },
] as const;

export type EmbLabId = (typeof EMB_LABS)[number]['id'];

export interface EmbLabResult {
  ok: boolean;
  exact: boolean;
  output: string;
  steps: string[];
  error?: string;
}

export function embOk(output: string, steps: string[], exact = true): EmbLabResult {
  return { ok: true, exact, output, steps };
}

export function embFail(error: string, steps: string[] = []): EmbLabResult {
  return { ok: false, exact: true, output: '', steps, error };
}
