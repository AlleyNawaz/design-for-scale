import { embFail, embOk, type EmbLabResult } from './model';

function finite(value: number, name: string, min: number, max: number): string | null {
  if (!Number.isFinite(value)) return `${name} must be a finite number.`;
  if (value < min || value > max) return `${name} must be between ${min} and ${max}.`;
  return null;
}

function round(value: number, digits = 6): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function exploreMcu(flashKb: number, sramKb: number, clockMhz: number): EmbLabResult {
  const flashErr = finite(flashKb, 'Flash', 8, 2048);
  const sramErr = finite(sramKb, 'SRAM', 1, 1024);
  const clockErr = finite(clockMhz, 'Clock', 1, 480);
  if (flashErr || sramErr || clockErr) return embFail(flashErr ?? sramErr ?? clockErr ?? 'Invalid MCU values.');
  if (sramKb > flashKb) return embFail('SRAM larger than flash is rejected in this teaching map. A real part can differ; this laboratory keeps a conservative check.');
  return embOk(`flash ${flashKb} KB, SRAM ${sramKb} KB, clock ${clockMhz} MHz`, [
    'A microcontroller combines a CPU, flash, SRAM, and peripherals on one chip.',
    'Flash usually holds firmware. SRAM holds stacks, heaps, and runtime data.',
    `At ${clockMhz} MHz one clock period is ${round(1000 / clockMhz, 3)} ns in the ideal teaching model.`,
    'This explorer does not read a physical chip.',
  ]);
}

export function gpioTransfer(direction: 'input' | 'output', level: 0 | 1, pull: 'none' | 'up' | 'down'): EmbLabResult {
  if (direction !== 'input' && direction !== 'output') return embFail('Direction must be input or output.');
  if (level !== 0 && level !== 1) return embFail('Level must be 0 or 1.');
  if (direction === 'output' && pull !== 'none') return embFail('An output pin should not rely on a pull resistor as its driven level.');
  if (direction === 'input' && pull === 'none' && level === 0) {
    return embFail('A floating input with no pull can read an unstable level. Add a pull-up or pull-down.');
  }
  const read = direction === 'input' && pull === 'up' && level === 0 ? 0 : level;
  return embOk(`pin ${direction} reads ${read}`, [
    'GPIO is a digital pin the firmware can configure as input or output.',
    direction === 'output' ? `Firmware drives the pin to ${level}.` : `Firmware samples the pin as ${read}.`,
    pull === 'none' ? 'No internal pull is selected.' : `A pull-${pull} biases an input when nothing else drives it.`,
    'This simulator does not toggle a real pin.',
  ]);
}

export function logicPin(a: 0 | 1, b: 0 | 1, op: 'and' | 'or' | 'xor' | 'nand'): EmbLabResult {
  if (![0, 1].includes(a) || ![0, 1].includes(b)) return embFail('Inputs must be 0 or 1.');
  if (!['and', 'or', 'xor', 'nand'].includes(op)) return embFail('Unknown logic operator.');
  const value = op === 'and' ? a & b : op === 'or' ? a | b : op === 'xor' ? a ^ b : (a & b) ^ 1;
  return embOk(`${op.toUpperCase()}(${a}, ${b}) = ${value}`, [
    'Digital logic treats a pin as high or low after the voltage is classified by the logic family.',
    `${op} combines the two teaching inputs.`,
    'A real board still needs valid voltage levels, ground, and current limits.',
  ]);
}

export function debounceButton(samples: string, windowMs: number, stableMs: number): EmbLabResult {
  const windowErr = finite(windowMs, 'Sample interval', 1, 50);
  const stableErr = finite(stableMs, 'Stable time', 5, 200);
  if (windowErr || stableErr) return embFail(windowErr ?? stableErr ?? 'Invalid debounce values.');
  const bits = samples.replace(/[^01]/g, '');
  if (bits.length < 4 || bits.length > 40) return embFail('Provide 4 to 40 binary samples.');
  if (stableMs < windowMs * 2) return embFail('Stable time shorter than two samples cannot debounce bounce in this model.');
  const needed = Math.ceil(stableMs / windowMs);
  let run = 1;
  let accepted: string | null = null;
  for (let i = 1; i < bits.length; i += 1) {
    run = bits[i] === bits[i - 1] ? run + 1 : 1;
    if (run >= needed) accepted = bits[i];
  }
  if (accepted === null) return embFail('The samples never stayed stable long enough. Bounce is still present.', [
    `Need ${needed} equal samples.`,
    `Samples: ${bits}`,
  ]);
  return embOk(`accepted ${accepted} after ${needed} stable samples`, [
    'A mechanical switch can bounce between 0 and 1 for a few milliseconds.',
    `Sample interval ${windowMs} ms and stable time ${stableMs} ms require ${needed} matching samples.`,
    `Raw samples: ${bits}`,
    'This laboratory does not read a physical button.',
  ]);
}

export function pwmDuty(dutyPercent: number, periodMs: number): EmbLabResult {
  const dutyErr = finite(dutyPercent, 'Duty', 0, 100);
  const periodErr = finite(periodMs, 'Period', 0.1, 1000);
  if (dutyErr || periodErr) return embFail(dutyErr ?? periodErr ?? 'Invalid PWM values.');
  const high = round((dutyPercent / 100) * periodMs, 4);
  const low = round(periodMs - high, 4);
  return embOk(`high ${high} ms, low ${low} ms`, [
    'PWM is a repeating digital pulse. Duty cycle is the high time divided by the period.',
    `Period ${periodMs} ms at ${dutyPercent}% duty gives ${high} ms high.`,
    dutyPercent === 0 || dutyPercent === 100 ? 'A 0% or 100% duty is a constant level, not a useful pulse train.' : 'An LED or motor driver averages this pulse if the period is short enough.',
    'This visualizer does not drive a real pin or measure a real waveform.',
  ]);
}

export function adcConvert(bits: number, vref: number, code: number): EmbLabResult {
  if (![8, 10, 12, 16].includes(bits)) return embFail('This teaching ADC supports 8, 10, 12, or 16 bits.');
  const vrefErr = finite(vref, 'Reference', 0.5, 5);
  if (vrefErr) return embFail(vrefErr);
  const maxCode = 2 ** bits - 1;
  const codeErr = finite(code, 'Code', 0, maxCode);
  if (codeErr) return embFail(`Code must be an integer from 0 to ${maxCode}.`);
  if (!Number.isInteger(code)) return embFail('ADC code must be an integer.');
  const lsb = vref / 2 ** bits;
  const volts = code * lsb;
  return embOk(`${round(volts, 6)} V`, [
    `A ${bits}-bit ADC has ${2 ** bits} codes from 0 to ${maxCode}.`,
    `LSB uses Vref / 2^n = ${vref} / ${2 ** bits} = ${round(lsb, 9)} V.`,
    `Code ${code} maps to ${round(volts, 6)} V under that convention. Code ${maxCode} stays one LSB below Vref.`,
    'This simulator does not sample a physical pin.',
  ], false);
}

export function filterSensor(samples: string, window: number): EmbLabResult {
  const windowErr = finite(window, 'Window', 1, 8);
  if (windowErr) return embFail(windowErr);
  if (!Number.isInteger(window)) return embFail('Window must be an integer.');
  const values = samples.split(',').map((item) => Number(item.trim()));
  if (values.length < 3 || values.length > 16) return embFail('Provide 3 to 16 comma-separated samples.');
  if (values.some((value) => !Number.isFinite(value))) return embFail('Every sample must be a finite number.');
  if (values.some((value) => value < -40 || value > 125)) return embFail('A teaching temperature sample outside -40 C to 125 C is rejected.');
  if (window > values.length) return embFail('Window cannot exceed the sample count.');
  const slice = values.slice(-window);
  const mean = slice.reduce((sum, value) => sum + value, 0) / slice.length;
  const spike = Math.max(...values) - Math.min(...values) > 20;
  return embOk(`moving average ${round(mean, 3)}`, [
    `Samples: ${values.join(', ')}`,
    `Window ${window} uses the last ${slice.join(', ')}.`,
    spike ? 'A jump larger than 20 units is present. Filtering reduces noise and can also hide a real step.' : 'The samples stay within a 20 unit span.',
    'This laboratory does not read a physical sensor.',
  ], false);
}

export function uartFrame(baud: number, dataBits: number, parity: 'N' | 'E' | 'O', stopBits: number): EmbLabResult {
  const baudErr = finite(baud, 'Baud', 300, 921600);
  if (baudErr) return embFail(baudErr);
  if (![7, 8].includes(dataBits)) return embFail('Data bits must be 7 or 8 in this model.');
  if (!['N', 'E', 'O'].includes(parity)) return embFail('Parity must be N, E, or O.');
  if (![1, 2].includes(stopBits)) return embFail('Stop bits must be 1 or 2.');
  const bits = 1 + dataBits + (parity === 'N' ? 0 : 1) + stopBits;
  const frames = baud / bits;
  const bitUs = 1_000_000 / baud;
  return embOk(`${bits} bits/frame, ${round(frames, 3)} frames/s`, [
    'UART is asynchronous. Both sides must agree on baud, data bits, parity, and stop bits.',
    `Start bit 1 + data ${dataBits} + parity ${parity === 'N' ? 0 : 1} + stop ${stopBits} = ${bits} bits.`,
    `Bit time is ${round(bitUs, 3)} us at ${baud} baud.`,
    'A baud mismatch produces framing errors. This simulator does not open a serial port.',
  ], false);
}

export function spiTransfer(mode: number, bits: number, msbFirst: boolean): EmbLabResult {
  if (![0, 1, 2, 3].includes(mode)) return embFail('SPI mode must be 0, 1, 2, or 3.');
  const bitErr = finite(bits, 'Word size', 8, 16);
  if (bitErr || !Number.isInteger(bits)) return embFail('Word size must be 8 or 16.');
  if (bits !== 8 && bits !== 16) return embFail('Word size must be 8 or 16.');
  const cpol = mode >= 2 ? 1 : 0;
  const cpha = mode % 2;
  return embOk(`mode ${mode}, CPOL ${cpol}, CPHA ${cpha}, ${bits}-bit ${msbFirst ? 'MSB' : 'LSB'} first`, [
    'SPI is a clocked full-duplex bus with a controller clock and a chip select.',
    'Mode names the idle clock polarity and the sampling edge.',
    'Controller and peripheral terminology is preferred. Older master/slave wording still appears in some datasheets.',
    'This simulator does not clock a real SPI device.',
  ]);
}

export function i2cAddress(address: number, sevenBit: boolean, ack: boolean): EmbLabResult {
  const max = sevenBit ? 0x7f : 0x3ff;
  if (!Number.isInteger(address) || address < 0 || address > max) {
    return embFail(sevenBit ? '7-bit address must be 0x00 to 0x7F.' : '10-bit address must be 0x000 to 0x3FF.');
  }
  if ([0x00, 0x01, 0x02, 0x03, 0x78, 0x79, 0x7a, 0x7b, 0x7c, 0x7d, 0x7e, 0x7f].includes(address) && sevenBit) {
    return embFail('This teaching model rejects reserved 7-bit I2C addresses.');
  }
  if (!ack) return embFail('No ACK means the addressed device did not respond. Check address, pull-ups, and power.', [
    `Address 0x${address.toString(16)} was sent.`,
    'SDA must be released so the device can pull it low for ACK.',
  ]);
  return embOk(`ACK from 0x${address.toString(16)}`, [
    'I2C uses open-drain SDA and SCL with pull-up resistors.',
    sevenBit ? 'The 7-bit address is shifted and combined with the R/W bit on the wire.' : 'A 10-bit address uses the 11110xx prefix.',
    'Clock stretching and multi-controller arbitration are real I2C behaviors. This model only checks address and ACK.',
    'This simulator does not drive a real I2C bus.',
  ]);
}

export function canArbitrate(idA: number, idB: number): EmbLabResult {
  if (!Number.isInteger(idA) || !Number.isInteger(idB) || idA < 0 || idB < 0 || idA > 0x7ff || idB > 0x7ff) {
    return embFail('Standard CAN IDs must be integers from 0 to 0x7FF.');
  }
  if (idA === idB) return embFail('Two nodes transmitting the same ID at the same time is an error in this teaching model.');
  const winner = Math.min(idA, idB);
  return embOk(`ID 0x${winner.toString(16)} wins arbitration`, [
    'CAN is a multi-drop bus. A dominant 0 overwrites a recessive 1.',
    'The numerically lower identifier wins because its leading bits stay dominant longer.',
    `Nodes sent 0x${idA.toString(16)} and 0x${idB.toString(16)}.`,
    'This simulator does not transmit a real CAN frame.',
  ]);
}

export function handleInterrupt(isrUs: number, periodUs: number, nested: boolean): EmbLabResult {
  const isrErr = finite(isrUs, 'ISR time', 1, 10000);
  const periodErr = finite(periodUs, 'Period', 10, 1_000_000);
  if (isrErr || periodErr) return embFail(isrErr ?? periodErr ?? 'Invalid interrupt timing.');
  if (isrUs >= periodUs) return embFail('An ISR longer than the event period will miss later interrupts in this model.');
  if (isrUs > periodUs * 0.2) {
    return embFail('The ISR uses more than 20 percent of the period. Defer work to a task or main loop.', [
      `ISR ${isrUs} us, period ${periodUs} us.`,
      'A long ISR delays every lower-priority interrupt.',
    ]);
  }
  return embOk(`latency budget ok, ISR load ${round((isrUs / periodUs) * 100, 2)}%`, [
    'An interrupt service routine should acknowledge the source and finish quickly.',
    nested ? 'Nested interrupts can reduce latency for a higher-priority source and increase stack use.' : 'Without nesting, a second interrupt waits until this ISR returns.',
    'Shared data needs a critical section or an interrupt-safe queue.',
    'This simulator does not take a real hardware interrupt.',
  ], false);
}

export function timerCount(clockHz: number, prescaler: number, reload: number): EmbLabResult {
  const clockErr = finite(clockHz, 'Clock', 1000, 200_000_000);
  const preErr = finite(prescaler, 'Prescaler', 1, 65536);
  const reloadErr = finite(reload, 'Reload', 1, 65536);
  if (clockErr || preErr || reloadErr) return embFail(clockErr ?? preErr ?? reloadErr ?? 'Invalid timer values.');
  if (![clockHz, prescaler, reload].every(Number.isInteger)) return embFail('Clock, prescaler, and reload must be integers.');
  const tickHz = clockHz / prescaler;
  const periodUs = (reload / tickHz) * 1_000_000;
  return embOk(`tick ${round(tickHz, 3)} Hz, period ${round(periodUs, 3)} us`, [
    'A hardware timer divides the clock, counts ticks, and raises an event at reload.',
    `Timer clock ${clockHz} / prescaler ${prescaler} = ${round(tickHz, 3)} Hz.`,
    `Reload ${reload} gives a period of ${round(periodUs, 3)} us.`,
    'This laboratory does not program a real timer peripheral.',
  ], false);
}

export interface PeriodicTask {
  name: string;
  period: number;
  execution: number;
  deadline: number;
}

function validateTasks(tasks: PeriodicTask[]): string | null {
  if (tasks.length < 1 || tasks.length > 6) return 'Provide 1 to 6 tasks.';
  for (const task of tasks) {
    if (!task.name) return 'Each task needs a name.';
    if (![task.period, task.execution, task.deadline].every((value) => Number.isFinite(value) && value > 0)) {
      return 'Period, execution, and deadline must be positive.';
    }
    if (task.execution > task.deadline) return `${task.name} execution exceeds its deadline.`;
    if (task.deadline > task.period) return `${task.name} deadline cannot exceed its period in this model.`;
  }
  return null;
}

export function utilization(tasks: PeriodicTask[]): number {
  return tasks.reduce((sum, task) => sum + task.execution / task.period, 0);
}

export function scheduleFixedPriority(tasks: PeriodicTask[], horizon: number): EmbLabResult {
  const invalid = validateTasks(tasks);
  if (invalid) return embFail(invalid);
  const horizonErr = finite(horizon, 'Horizon', 1, 40);
  if (horizonErr || !Number.isInteger(horizon)) return embFail('Horizon must be an integer from 1 to 40.');
  const ordered = [...tasks].sort((a, b) => a.period - b.period || a.name.localeCompare(b.name));
  const remaining = new Map(ordered.map((task) => [task.name, 0]));
  const nextRelease = new Map(ordered.map((task) => [task.name, 0]));
  const misses: string[] = [];
  const timeline: string[] = [];
  for (let t = 0; t < horizon; t += 1) {
    for (const task of ordered) {
      if (t === nextRelease.get(task.name)) {
        if ((remaining.get(task.name) ?? 0) > 0) misses.push(`${task.name} missed deadline or period at t=${t}`);
        remaining.set(task.name, task.execution);
        nextRelease.set(task.name, t + task.period);
      }
      const releasedAt = (nextRelease.get(task.name) ?? 0) - task.period;
      if ((remaining.get(task.name) ?? 0) > 0 && t - releasedAt >= task.deadline) {
        misses.push(`${task.name} missed deadline at t=${t}`);
        remaining.set(task.name, 0);
      }
    }
    const running = ordered.find((task) => (remaining.get(task.name) ?? 0) > 0);
    if (running) {
      remaining.set(running.name, (remaining.get(running.name) ?? 0) - 1);
      timeline.push(`t=${t} ${running.name}`);
    } else {
      timeline.push(`t=${t} idle`);
    }
  }
  if (misses.length > 0) return embFail(misses[0], timeline);
  return embOk(`U=${round(utilization(tasks), 3)}, no miss in ${horizon} ticks`, [
    'Rate-monotonic style priority gives the shorter period the higher priority.',
    `Utilization ${round(utilization(tasks), 3)}.`,
    ...timeline.slice(0, 8),
    'This is a discrete teaching scheduler. It is not a real RTOS.',
  ], false);
}

export function rmsBound(taskCount: number): EmbLabResult {
  if (!Number.isInteger(taskCount) || taskCount < 1 || taskCount > 16) return embFail('Task count must be an integer from 1 to 16.');
  const bound = taskCount * (2 ** (1 / taskCount) - 1);
  return embOk(round(bound, 6).toString(), [
    'The Liu and Layland rate-monotonic bound is n(2^(1/n) - 1).',
    `For n=${taskCount} the bound is ${round(bound, 6)}.`,
    'A utilization at or below the bound is sufficient for independent periodic tasks with deadlines equal to periods.',
    'A utilization above the bound is not automatically unschedulable. Use a response-time test for a complete check.',
  ], false);
}

export function scheduleEdf(tasks: PeriodicTask[], horizon: number): EmbLabResult {
  const invalid = validateTasks(tasks);
  if (invalid) return embFail(invalid);
  if (!Number.isInteger(horizon) || horizon < 1 || horizon > 40) return embFail('Horizon must be an integer from 1 to 40.');
  if (utilization(tasks) > 1) return embFail('EDF cannot meet every deadline if utilization exceeds 1 on one processor.');
  type Job = { name: string; remaining: number; deadlineAt: number };
  const jobs: Job[] = [];
  const timeline: string[] = [];
  const misses: string[] = [];
  for (let t = 0; t < horizon; t += 1) {
    for (const task of tasks) {
      if (t % task.period === 0) jobs.push({ name: task.name, remaining: task.execution, deadlineAt: t + task.deadline });
    }
    for (const job of jobs) {
      if (job.remaining > 0 && t >= job.deadlineAt) {
        misses.push(`${job.name} missed absolute deadline ${job.deadlineAt}`);
        job.remaining = 0;
      }
    }
    const ready = jobs.filter((job) => job.remaining > 0).sort((a, b) => a.deadlineAt - b.deadlineAt || a.name.localeCompare(b.name));
    const running = ready[0];
    if (running) {
      running.remaining -= 1;
      timeline.push(`t=${t} ${running.name} d=${running.deadlineAt}`);
    } else {
      timeline.push(`t=${t} idle`);
    }
  }
  if (misses.length > 0) return embFail(misses[0], timeline);
  return embOk(`EDF U=${round(utilization(tasks), 3)}, no miss in ${horizon} ticks`, [
    'Earliest deadline first runs the ready job with the nearest absolute deadline.',
    'On one processor, independent preemptive EDF can use utilization up to 1 under the classic model.',
    ...timeline.slice(0, 8),
    'This is a teaching scheduler, not a production RTOS.',
  ], false);
}

export function rtosTransition(state: string, event: string): EmbLabResult {
  const allowed: Record<string, Record<string, string>> = {
    ready: { dispatch: 'running', suspend: 'suspended' },
    running: { block: 'blocked', preempt: 'ready', exit: 'suspended' },
    blocked: { unblock: 'ready', timeout: 'ready' },
    suspended: { resume: 'ready' },
  };
  if (!allowed[state]) return embFail('Unknown task state. Use ready, running, blocked, or suspended.');
  const next = allowed[state][event];
  if (!next) return embFail(`Event ${event} is not valid from ${state}.`);
  return embOk(`${state} -> ${next}`, [
    'An RTOS task is typically ready, running, blocked, or suspended.',
    'Blocking waits for a queue, semaphore, or delay. Preemption returns a task to ready.',
    'This explorer is a state diagram. The browser is not running FreeRTOS or Zephyr.',
  ]);
}

export function syncPrimitive(kind: 'mutex' | 'binary' | 'counting', count: number, action: 'take' | 'give'): EmbLabResult {
  if (!['mutex', 'binary', 'counting'].includes(kind)) return embFail('Kind must be mutex, binary, or counting.');
  if (!Number.isInteger(count) || count < 0 || count > 8) return embFail('Count must be an integer from 0 to 8.');
  if (kind === 'mutex' && count > 1) return embFail('A mutex is locked or unlocked. Count cannot exceed 1.');
  if (kind === 'binary' && count > 1) return embFail('A binary semaphore count cannot exceed 1.');
  if (action === 'take') {
    if (count === 0) return embFail(`${kind} take blocks because the count is 0.`);
    return embOk(`${kind} count ${count - 1}`, [
      kind === 'mutex' ? 'A mutex has ownership. The taker must later give it.' : 'A semaphore signals events or counts resources.',
      'This simulator does not run a real RTOS kernel.',
    ]);
  }
  const max = kind === 'counting' ? 8 : 1;
  if (count >= max) return embFail(`${kind} give would exceed the maximum count.`);
  return embOk(`${kind} count ${count + 1}`, [
    kind === 'mutex' ? 'Giving a mutex releases ownership.' : 'Giving a semaphore can wake a waiter.',
    'This simulator does not run a real RTOS kernel.',
  ]);
}

export function priorityInversion(inherit: boolean): EmbLabResult {
  if (inherit) {
    return embOk('priority inheritance raises the lock holder', [
      'High waits for a mutex held by Low.',
      'Medium would otherwise run and delay Low.',
      'Inheritance raises Low to High until Low releases the mutex.',
      'This demonstrator is a timeline model, not a measured RTOS trace.',
    ]);
  }
  return embFail('Unbounded priority inversion: Medium runs while High waits for Low.', [
    'Low takes the mutex.',
    'High preempts Low and blocks on the mutex.',
    'Medium preempts Low because Medium has higher priority than Low.',
    'High waits for Medium and Low. Inheritance or a priority ceiling would limit that wait.',
  ]);
}

export function memoryBudget(flashUsed: number, flashSize: number, sramUsed: number, sramSize: number): EmbLabResult {
  for (const [name, value] of [['flash used', flashUsed], ['flash size', flashSize], ['SRAM used', sramUsed], ['SRAM size', sramSize]] as const) {
    const err = finite(value, name, 0, 8_388_608);
    if (err) return embFail(err);
  }
  if (flashSize === 0 || sramSize === 0) return embFail('Memory sizes must be greater than zero.');
  if (flashUsed > flashSize) return embFail('Flash budget exceeded.');
  if (sramUsed > sramSize) return embFail('SRAM budget exceeded. Stack, heap, and buffers share SRAM.');
  return embOk(`flash ${flashUsed}/${flashSize}, SRAM ${sramUsed}/${sramSize}`, [
    `Flash free: ${flashSize - flashUsed} bytes.`,
    `SRAM free: ${sramSize - sramUsed} bytes.`,
    'Leave margin for stack growth, interrupt frames, and future firmware.',
    'This calculator does not inspect a real linker map.',
  ]);
}

export function circularBuffer(capacity: number, ops: string): EmbLabResult {
  if (!Number.isInteger(capacity) || capacity < 2 || capacity > 8) return embFail('Capacity must be an integer from 2 to 8.');
  const commands = ops.split(',').map((item) => item.trim()).filter(Boolean);
  if (commands.length < 1 || commands.length > 16) return embFail('Provide 1 to 16 operations such as put:1 or get.');
  const slots = Array<string | null>(capacity).fill(null);
  let head = 0;
  let tail = 0;
  let count = 0;
  const steps: string[] = [];
  for (const command of commands) {
    if (command === 'get') {
      if (count === 0) return embFail('Get on an empty circular buffer underflows.', steps);
      const value = slots[tail];
      slots[tail] = null;
      tail = (tail + 1) % capacity;
      count -= 1;
      steps.push(`get ${value}; count ${count}`);
    } else if (command.startsWith('put:')) {
      if (count === capacity) return embFail('Put on a full circular buffer overflows.', steps);
      slots[head] = command.slice(4);
      head = (head + 1) % capacity;
      count += 1;
      steps.push(`put ${command.slice(4)}; count ${count}`);
    } else {
      return embFail('Operations must be get or put:value.', steps);
    }
  }
  return embOk(`count ${count}, head ${head}, tail ${tail}`, [
    'A circular buffer reuses a fixed array with head and tail indexes.',
    'One slot is sometimes left empty to distinguish full from empty. This model uses an explicit count.',
    ...steps,
  ]);
}

export function batteryLife(capacityMah: number, activeMa: number, sleepUa: number, dutyPercent: number, derate: number): EmbLabResult {
  const capErr = finite(capacityMah, 'Capacity', 10, 20000);
  const activeErr = finite(activeMa, 'Active current', 0.1, 500);
  const sleepErr = finite(sleepUa, 'Sleep current', 0, 5000);
  const dutyErr = finite(dutyPercent, 'Duty', 0, 100);
  const derateErr = finite(derate, 'Derate', 0.3, 1);
  if (capErr || activeErr || sleepErr || dutyErr || derateErr) {
    return embFail(capErr ?? activeErr ?? sleepErr ?? dutyErr ?? derateErr ?? 'Invalid battery values.');
  }
  const averageMa = (dutyPercent / 100) * activeMa + (1 - dutyPercent / 100) * (sleepUa / 1000);
  if (averageMa <= 0) return embFail('Average current must be greater than zero.');
  const ideal = capacityMah / averageMa;
  const hours = ideal * derate;
  return embOk(`${round(hours, 2)} h`, [
    `Average current ${round(averageMa, 4)} mA from duty ${dutyPercent}%.`,
    `Ideal life ${round(ideal, 2)} h = capacity / average current.`,
    `Derated life ${round(hours, 2)} h with factor ${derate}.`,
    'Radio bursts, temperature, and cutoff voltage change real life. This is not a measured discharge.',
  ], false);
}

export function mqttDeliver(qos: 0 | 1 | 2, retain: boolean, duplicate: boolean): EmbLabResult {
  if (![0, 1, 2].includes(qos)) return embFail('QoS must be 0, 1, or 2.');
  if (qos === 0 && duplicate) return embFail('QoS 0 does not retry. A duplicate flag is inconsistent in this model.');
  const guarantee = qos === 0 ? 'at most once' : qos === 1 ? 'at least once' : 'exactly once handshake';
  return embOk(`QoS ${qos} ${guarantee}${retain ? ', retained' : ''}${duplicate ? ', duplicate possible' : ''}`, [
    'MQTT is publish and subscribe through a broker. Topics name the stream.',
    qos === 0 ? 'QoS 0 can lose a message and does not wait for PUBACK.' : qos === 1 ? 'QoS 1 retries until PUBACK. Subscribers must tolerate duplicates.' : 'QoS 2 uses PUBREC, PUBREL, and PUBCOMP to avoid duplicates.',
    retain ? 'A retained message is stored by the broker for later subscribers.' : 'No retained message is stored.',
    'This simulator does not connect to a real broker.',
  ]);
}

export function iotPath(path: 'device-cloud' | 'device-gateway-cloud' | 'offline-store'): EmbLabResult {
  if (!['device-cloud', 'device-gateway-cloud', 'offline-store'].includes(path)) return embFail('Unknown IoT path.');
  if (path === 'offline-store') {
    return embOk('store and forward', [
      'The device buffers telemetry while the link is down.',
      'When the link returns, the buffer is published with timestamps and sequence numbers.',
      'A full buffer must drop, compress, or raise a local alarm.',
      'This explorer does not contact a cloud service.',
    ]);
  }
  return embOk(path, [
    path === 'device-cloud' ? 'The device speaks to the cloud directly, often over Wi-Fi or cellular.' : 'A gateway translates a local bus or low-power radio to the cloud protocol.',
    'Device identity, provisioning, telemetry, and command and control stay separate concerns.',
    'Thousands of devices need a registry, fleet rollout, and offline behavior.',
    'This explorer does not contact a cloud service.',
  ]);
}

export function loraPlan(spreading: number, bandwidthKhz: number, payload: number): EmbLabResult {
  if (![7, 8, 9, 10, 11, 12].includes(spreading)) return embFail('Spreading factor must be 7 to 12.');
  if (![125, 250, 500].includes(bandwidthKhz)) return embFail('Bandwidth must be 125, 250, or 500 kHz in this model.');
  const payloadErr = finite(payload, 'Payload', 1, 51);
  if (payloadErr || !Number.isInteger(payload)) return embFail('Payload must be an integer from 1 to 51 bytes.');
  const symbolMs = (2 ** spreading) / bandwidthKhz;
  const airtime = round(symbolMs * (8 + payload), 2);
  if (spreading >= 11 && payload > 32) return embFail('A high spreading factor with a long payload exceeds the teaching airtime budget.', [
    `Symbol time ${round(symbolMs, 3)} ms.`,
    'Higher spreading factors increase range and airtime, and they reduce network capacity.',
  ]);
  return embOk(`symbol ${round(symbolMs, 3)} ms, teaching airtime ${airtime} ms`, [
    'LoRaWAN uses LoRa radio plus a network server and gateways.',
    'Range, data rate, and battery life trade against each other.',
    'Duty-cycle rules and regional plans constrain how often a device may transmit.',
    'This planner is not a measured link budget or a live radio test.',
  ], false);
}

export function provisionDevice(hasIdentity: boolean, hasClaim: boolean, reusedSecret: boolean): EmbLabResult {
  if (reusedSecret) return embFail('A shared factory secret reused across devices fails this model. Each device needs a unique identity.');
  if (!hasIdentity) return embFail('Provisioning needs a unique device identity before the device is accepted.');
  if (!hasClaim) return embFail('The claim or proof of possession is missing. The registry should reject the device.');
  return embOk('device provisioned', [
    'Manufacturing writes or injects a unique identity.',
    'The installer claims the device without putting a long-lived fleet secret in the mobile app.',
    'The registry stores the device record and issues operational credentials.',
    'This workflow does not contact a real provisioning service.',
  ]);
}

export function secureBoot(hashMatches: boolean, signatureValid: boolean, debugOpen: boolean): EmbLabResult {
  if (debugOpen) return embFail('An open debug port can bypass a teaching secure-boot story. Lock or authenticate debug on a production part.');
  if (!hashMatches) return embFail('Firmware hash does not match the signed digest. Boot must stop.');
  if (!signatureValid) return embFail('Signature verification failed. Unsigned or wrongly signed firmware must not run.');
  return embOk('boot chain accepted', [
    'Secure boot checks integrity and authenticity before jumping to firmware.',
    'A hardware root of trust holds the public key or a hash of that key.',
    'This demonstrator uses teaching flags. It does not verify a real signature on a device.',
  ]);
}

export function otaUpdate(stage: string, powerLost: boolean, hashOk: boolean): EmbLabResult {
  const stages = ['idle', 'download', 'verify', 'stage', 'reboot', 'confirm'];
  if (!stages.includes(stage)) return embFail('Unknown OTA stage.');
  if (powerLost && stage !== 'idle' && stage !== 'confirm') {
    return embFail(`Power loss during ${stage}. The bootloader must keep the previous confirmed image.`, [
      'A/B partitions keep a known-good image.',
      'An interrupted download must not mark the new image confirmed.',
    ]);
  }
  if ((stage === 'verify' || stage === 'stage' || stage === 'reboot') && !hashOk) {
    return embFail('Integrity check failed. Discard the candidate image.');
  }
  return embOk(`stage ${stage} accepted`, [
    'OTA is a lifecycle: download, verify, stage, reboot, confirm.',
    'Signed packages and version compatibility checks belong before reboot.',
    'This simulator does not flash a device or contact an update server.',
  ]);
}

export function rollbackImage(bootAttempts: number, confirmed: boolean, rollbackEnabled: boolean): EmbLabResult {
  if (!Number.isInteger(bootAttempts) || bootAttempts < 0 || bootAttempts > 10) return embFail('Boot attempts must be an integer from 0 to 10.');
  if (!rollbackEnabled) return embFail('Rollback is disabled. A bad image can brick the device unless recovery mode exists.');
  if (!confirmed && bootAttempts >= 3) {
    return embOk('rolled back to previous image', [
      'The new image failed to confirm within the attempt budget.',
      'The bootloader returns to the previous confirmed partition.',
      'This simulator does not reboot real hardware.',
    ]);
  }
  if (confirmed) return embOk('image confirmed', ['The application marked the new image healthy.', 'Rollback is no longer required for this boot.']);
  return embOk(`trial boot ${bootAttempts}`, ['The new image is on trial.', 'The application must confirm before the attempt budget expires.']);
}

export function edgeVersusCloud(localMs: number, cloudMs: number, offline: boolean): EmbLabResult {
  const localErr = finite(localMs, 'Local time', 1, 5000);
  const cloudErr = finite(cloudMs, 'Cloud time', 1, 20000);
  if (localErr || cloudErr) return embFail(localErr ?? cloudErr ?? 'Invalid timing values.');
  if (offline) {
    return embOk(`offline local path ${localMs} ms`, [
      'When the link is down, only local processing can meet a control deadline.',
      'Cloud inference or a cloud rule engine is unavailable.',
      'These times are learner-supplied teaching values, not measurements.',
    ]);
  }
  const faster = localMs <= cloudMs ? 'edge' : 'cloud';
  return embOk(`${faster} path is shorter in this comparison`, [
    `Local ${localMs} ms, cloud round trip ${cloudMs} ms.`,
    'Edge processing reduces latency and can keep private data local.',
    'Cloud processing can use larger models and central fleet logic.',
    'These times are learner-supplied teaching values, not measurements.',
  ]);
}

export function recoverFailure(watchdogMs: number, hangMs: number, brownout: boolean): EmbLabResult {
  const wdErr = finite(watchdogMs, 'Watchdog', 10, 10000);
  const hangErr = finite(hangMs, 'Hang', 0, 20000);
  if (wdErr || hangErr) return embFail(wdErr ?? hangErr ?? 'Invalid recovery values.');
  if (brownout) {
    return embOk('brownout reset', [
      'A brownout detector resets the MCU when the supply falls below the threshold.',
      'Firmware must restore a safe output state after reset.',
      'This laboratory does not cut power to a real board.',
    ]);
  }
  if (hangMs > watchdogMs) {
    return embOk('watchdog reset', [
      `The hang lasted ${hangMs} ms and the watchdog timeout is ${watchdogMs} ms.`,
      'The watchdog resets the MCU because firmware stopped kicking it.',
      'A reset is recovery, not a substitute for fixing the hang.',
    ]);
  }
  return embOk('no reset', [
    'Firmware kicked the watchdog before the timeout.',
    'The hang, if any, stayed inside the timeout window.',
  ]);
}

export function analyzePerformance(cpuPercent: number, isrPercent: number, queueDepth: number, queueSize: number): EmbLabResult {
  const cpuErr = finite(cpuPercent, 'CPU', 0, 100);
  const isrErr = finite(isrPercent, 'ISR load', 0, 100);
  if (cpuErr || isrErr) return embFail(cpuErr ?? isrErr ?? 'Invalid utilization.');
  if (!Number.isInteger(queueDepth) || !Number.isInteger(queueSize) || queueSize < 1 || queueDepth < 0) {
    return embFail('Queue depth and size must be non-negative integers, and size at least 1.');
  }
  if (cpuPercent + isrPercent > 100) return embFail('CPU plus ISR load above 100 percent is impossible in this one-core model.');
  if (queueDepth > queueSize) return embFail('Queue overflow. Increase the queue or slow the producer.');
  if (cpuPercent > 70) return embFail('CPU utilization above 70 percent leaves little margin for interrupt bursts in this teaching check.');
  return embOk(`CPU ${cpuPercent}%, ISR ${isrPercent}%, queue ${queueDepth}/${queueSize}`, [
    'Real-time performance needs margin, not only average load.',
    'Queue sizing must cover the worst burst, not only the mean rate.',
    'These percentages are learner-supplied teaching values, not a hardware benchmark.',
  ]);
}

export const DEFAULT_RMS_TASKS: PeriodicTask[] = [
  { name: 'T1', period: 4, execution: 1, deadline: 4 },
  { name: 'T2', period: 5, execution: 1, deadline: 5 },
  { name: 'T3', period: 10, execution: 2, deadline: 10 },
];
