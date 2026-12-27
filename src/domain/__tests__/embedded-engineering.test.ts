import { describe, expect, it } from 'vitest';
import {
  DEFAULT_RMS_TASKS,
  EMB_CHALLENGES,
  EMB_COURSE_MODULES,
  EMB_LABS,
  EMB_PATHS,
  EMBEDDED_ENGINEERING_SIMULATION_LABEL,
  adcConvert,
  analyzePerformance,
  batteryLife,
  canArbitrate,
  circularBuffer,
  debounceButton,
  edgeVersusCloud,
  emptyEmbeddedEngineeringProgress,
  exploreMcu,
  filterSensor,
  gpioTransfer,
  handleInterrupt,
  i2cAddress,
  iotPath,
  logicPin,
  loraPlan,
  markEmbLab,
  memoryBudget,
  mqttDeliver,
  otaUpdate,
  priorityInversion,
  provisionDevice,
  pwmDuty,
  recoverFailure,
  rmsBound,
  rollbackImage,
  rtosTransition,
  scheduleEdf,
  scheduleFixedPriority,
  secureBoot,
  spiTransfer,
  syncPrimitive,
  timerCount,
  uartFrame,
  utilization,
} from '@/domain/embedded-engineering';

describe('embedded engineering engines', () => {
  it('lists thirty-two laboratories, twenty-two modules, and ten paths', () => {
    expect(EMB_LABS).toHaveLength(32);
    expect(EMB_COURSE_MODULES).toHaveLength(22);
    expect(EMB_PATHS).toHaveLength(10);
    expect(EMB_CHALLENGES).toHaveLength(3);
    expect(EMBEDDED_ENGINEERING_SIMULATION_LABEL).toMatch(/does not flash firmware/);
  });

  it('computes MCU, GPIO, logic, debounce, PWM, and ADC teaching results', () => {
    expect(exploreMcu(256, 64, 80).ok).toBe(true);
    expect(exploreMcu(16, 64, 80).ok).toBe(false);
    expect(gpioTransfer('output', 1, 'none').output).toBe('pin output reads 1');
    expect(gpioTransfer('input', 0, 'none').ok).toBe(false);
    expect(logicPin(1, 0, 'xor').output).toBe('XOR(1, 0) = 1');
    expect(debounceButton('00111111', 5, 20).output).toMatch(/accepted 1/);
    expect(debounceButton('01010101', 5, 20).ok).toBe(false);
    expect(pwmDuty(25, 20).output).toBe('high 5 ms, low 15 ms');
    expect(pwmDuty(140, 20).ok).toBe(false);
    expect(adcConvert(12, 3.3, 2048).output).toBe('1.65 V');
    expect(3.3 / 4096).toBeCloseTo(0.0008056640625, 12);
    expect(adcConvert(12, 3.3, 5000).ok).toBe(false);
    expect(filterSensor('21.0,21.2,21.1,21.3', 3).output).toBe('moving average 21.2');
    expect(filterSensor('21,200', 2).ok).toBe(false);
  });

  it('computes UART, SPI, I2C, CAN, interrupt, and timer results', () => {
    expect(uartFrame(9600, 8, 'N', 1).output).toBe('10 bits/frame, 960 frames/s');
    expect(1_000_000 / 9600).toBeCloseTo(104.166666, 5);
    expect(uartFrame(9600, 9, 'N', 1).ok).toBe(false);
    expect(spiTransfer(0, 8, true).ok).toBe(true);
    expect(spiTransfer(4, 8, true).ok).toBe(false);
    expect(i2cAddress(0x48, true, true).output).toBe('ACK from 0x48');
    expect(i2cAddress(0x48, true, false).ok).toBe(false);
    expect(canArbitrate(0x120, 0x080).output).toBe('ID 0x80 wins arbitration');
    expect(canArbitrate(0x100, 0x100).ok).toBe(false);
    expect(handleInterrupt(20, 1000, false).ok).toBe(true);
    expect(handleInterrupt(400, 1000, false).ok).toBe(false);
    expect(timerCount(16_000_000, 16, 1000).output).toMatch(/period 1000 us/);
    expect(timerCount(16_000_000, 0, 1000).ok).toBe(false);
  });

  it('schedules real-time tasks and computes the RMS bound', () => {
    expect(utilization(DEFAULT_RMS_TASKS)).toBeCloseTo(0.65, 5);
    expect(scheduleFixedPriority(DEFAULT_RMS_TASKS, 20).ok).toBe(true);
    expect(scheduleFixedPriority([{ name: 'T1', period: 4, execution: 5, deadline: 4 }], 8).ok).toBe(false);
    expect(Number(rmsBound(3).output)).toBeCloseTo(3 * (2 ** (1 / 3) - 1), 5);
    expect(rmsBound(0).ok).toBe(false);
    expect(scheduleEdf(DEFAULT_RMS_TASKS, 20).ok).toBe(true);
    expect(scheduleEdf([
      { name: 'A', period: 2, execution: 2, deadline: 2 },
      { name: 'B', period: 3, execution: 2, deadline: 3 },
    ], 6).ok).toBe(false);
  });

  it('models RTOS states, memory, power, IoT, security, and recovery', () => {
    expect(rtosTransition('ready', 'dispatch').output).toBe('ready -> running');
    expect(rtosTransition('blocked', 'dispatch').ok).toBe(false);
    expect(syncPrimitive('mutex', 1, 'take').output).toBe('mutex count 0');
    expect(syncPrimitive('mutex', 0, 'take').ok).toBe(false);
    expect(priorityInversion(true).ok).toBe(true);
    expect(priorityInversion(false).ok).toBe(false);
    expect(memoryBudget(120_000, 262_144, 18_000, 65_536).ok).toBe(true);
    expect(memoryBudget(120_000, 262_144, 70_000, 65_536).ok).toBe(false);
    expect(circularBuffer(3, 'put:a,put:b,get,put:c').ok).toBe(true);
    expect(circularBuffer(2, 'put:a,put:b,put:c').ok).toBe(false);
    expect(batteryLife(2000, 10, 0, 100, 1).output).toBe('200 h');
    expect(2000 / 10).toBe(200);
    expect(batteryLife(2000, 0, 0, 0, 1).ok).toBe(false);
    expect(mqttDeliver(1, true, true).ok).toBe(true);
    expect(mqttDeliver(0, false, true).ok).toBe(false);
    expect(iotPath('offline-store').output).toBe('store and forward');
    expect(loraPlan(7, 125, 12).ok).toBe(true);
    expect(loraPlan(12, 125, 40).ok).toBe(false);
    expect(provisionDevice(true, true, false).ok).toBe(true);
    expect(provisionDevice(true, true, true).ok).toBe(false);
    expect(secureBoot(true, true, false).ok).toBe(true);
    expect(secureBoot(true, false, false).ok).toBe(false);
    expect(otaUpdate('verify', false, true).ok).toBe(true);
    expect(otaUpdate('download', true, true).ok).toBe(false);
    expect(rollbackImage(3, false, true).output).toBe('rolled back to previous image');
    expect(rollbackImage(3, false, false).ok).toBe(false);
    expect(edgeVersusCloud(12, 80, false).output).toMatch(/edge/);
    expect(recoverFailure(100, 150, false).output).toBe('watchdog reset');
    expect(analyzePerformance(40, 8, 3, 8).ok).toBe(true);
    expect(analyzePerformance(40, 8, 9, 8).ok).toBe(false);
    const next = markEmbLab(emptyEmbeddedEngineeringProgress(), 'uart');
    expect(next.completedLabIds).toEqual(['uart']);
    expect(markEmbLab(next, 'uart').completedLabIds).toHaveLength(1);
  });
});
