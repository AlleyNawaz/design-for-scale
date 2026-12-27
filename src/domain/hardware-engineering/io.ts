/** Polling, interrupt, and DMA teaching model. */

export type IoMode = 'polling' | 'interrupt' | 'dma';

export interface IoStep {
  tick: number;
  cpuBusy: boolean;
  deviceBusy: boolean;
  bytesMoved: number;
  note: string;
}

export interface IoResult {
  ok: boolean;
  error: string | null;
  mode: IoMode;
  steps: IoStep[];
  cpuBusyTicks: number;
  completion: string;
}

export function simulateIo(mode: IoMode, bytes: number, pollEvery = 2): IoResult {
  if (!Number.isInteger(bytes) || bytes < 1 || bytes > 16) {
    return { ok: false, error: 'Transfer size must be 1 to 16 teaching bytes.', mode, steps: [], cpuBusyTicks: 0, completion: '' };
  }
  const steps: IoStep[] = [];
  if (mode === 'polling') {
    for (let tick = 1; tick <= bytes * pollEvery; tick += 1) {
      const ready = tick % pollEvery === 0;
      const moved = ready ? tick / pollEvery : Math.floor(tick / pollEvery);
      steps.push({
        tick,
        cpuBusy: true,
        deviceBusy: moved < bytes,
        bytesMoved: moved,
        note: ready ? 'CPU polled the device and copied one byte.' : 'CPU polled and found the device not ready.',
      });
    }
    return { ok: true, error: null, mode, steps, cpuBusyTicks: steps.length, completion: 'Polling kept the CPU busy until every byte arrived.' };
  }
  if (mode === 'interrupt') {
    steps.push({ tick: 1, cpuBusy: true, deviceBusy: true, bytesMoved: 0, note: 'CPU started the device and continued other work.' });
    for (let i = 1; i <= bytes; i += 1) {
      steps.push({
        tick: i + 1,
        cpuBusy: true,
        deviceBusy: i < bytes,
        bytesMoved: i,
        note: `Device raised an interrupt. CPU copied byte ${i}.`,
      });
    }
    return { ok: true, error: null, mode, steps, cpuBusyTicks: steps.length, completion: 'Interrupts notified the CPU after each device event. The CPU still copied every byte.' };
  }
  steps.push({ tick: 1, cpuBusy: true, deviceBusy: true, bytesMoved: 0, note: 'CPU programmed the DMA controller with address and length.' });
  for (let i = 1; i <= bytes; i += 1) {
    steps.push({
      tick: i + 1,
      cpuBusy: false,
      deviceBusy: i < bytes,
      bytesMoved: i,
      note: `DMA moved byte ${i} between the device and memory.`,
    });
  }
  steps.push({
    tick: bytes + 2,
    cpuBusy: true,
    deviceBusy: false,
    bytesMoved: bytes,
    note: 'DMA raised a completion interrupt. The CPU handled the notification only.',
  });
  return { ok: true, error: null, mode, steps, cpuBusyTicks: 2, completion: 'DMA moved the bytes. The CPU set up the transfer and handled completion.' };
}
