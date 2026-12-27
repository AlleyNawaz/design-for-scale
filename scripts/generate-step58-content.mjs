#!/usr/bin/env node
/**
 * Writes Step 58 Question Bank items, cases, Studio projects, and starter scaffolds.
 * Teaching content only. Does not flash firmware or contact devices.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();

const qbank = `import type { QBankQuestion } from '@/domain/qbank-schema';

function embQuestion(
  subject: QBankQuestion['subject'],
  input: {
    id: string;
    slug: string;
    title: string;
    prompt: string;
    difficulty: QBankQuestion['difficulty'];
    questionType: QBankQuestion['questionType'];
    topic: string;
    subtopic: string;
    lessons: string[];
    direct: string;
    simple: string;
    technical: string;
    example: string;
    interview: string;
    tradeoff: string;
    avoid: string;
    growth: string;
    code?: QBankQuestion['answer']['codeExample'];
  },
): QBankQuestion {
  const technical = \`\${input.technical} Trade-off: \${input.tradeoff} Avoid this approach when \${input.avoid}. As the product grows, \${input.growth} Review the mechanism against the stated hardware limits, the timing budget, and whether any number was calculated or only simulated for \${input.topic}. Teaching laboratories stay labeled educational models for \${input.subtopic}. A production claim names the part, the measurement, and the limitation before a result is treated as verified. A teaching laboratory can compute the named example. It does not flash firmware, read a physical sensor, communicate with a real device, run a real RTOS, or perform a hardware benchmark.\`;
  return {
    id: input.id,
    slug: input.slug,
    title: input.title,
    prompt: input.prompt,
    subject,
    topic: input.topic,
    subtopic: input.subtopic,
    difficulty: input.difficulty,
    questionType: input.questionType,
    requiredKnowledge: ['Embedded systems vocabulary', 'Published hardware, OS, networking, or security lesson context'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: input.direct,
      simpleExplanation: input.simple,
      technicalExplanation: technical,
      realWorldExample: input.example,
      codeExample: input.code,
      commonMistakes: [
        'Treating a teaching simulator result as a flashed board, a sensor read, or a hardware benchmark.',
        'Skipping units, voltage limits, or the difference between average timing and a deadline.',
      ],
      edgeCases: [
        'Invalid voltage, a missing ACK, a full buffer, or a deadline miss changes the correct answer.',
      ],
      interviewReadyAnswer: \`\${input.direct} \${input.interview}\`,
      followUps: [
        { question: input.interview, answer: input.direct },
        { question: 'What should stay out of the answer?', answer: 'Do not invent a datasheet value, claim a laboratory flashed firmware, or describe unauthorized access to a real device.' },
      ],
      relatedLessonIds: input.lessons,
      relatedQuestionIds: [],
      references: [],
    },
  };
}

export const EMB_CS_QUESTIONS: QBankQuestion[] = [
  embQuestion('cs-architecture', { id: 'cs-0056', slug: 'microcontroller-integrates-cpu-memory-peripherals', title: 'A Microcontroller Integrates CPU, Memory, and Peripherals', prompt: 'How does a microcontroller differ from a microprocessor in a typical embedded product?', difficulty: 'beginner', questionType: 'comparison', topic: 'Microcontroller architecture', subtopic: 'MCU versus MPU', lessons: ['LES-001', 'LES-007'], direct: 'A microcontroller usually integrates the CPU, flash, SRAM, and peripherals on one chip. A microprocessor usually needs external memory and I/O chips.', simple: 'A microcontroller is a small computer on one chip. A microprocessor is mainly the CPU and needs helpers around it.', technical: 'STM32 Cortex-M, AVR, PIC, and ESP32 parts are microcontrollers or closely related SoCs. Exact flash, SRAM, and clock values come from the chosen datasheet. Firmware talks to GPIO, timers, and ADCs through memory-mapped registers. This answer does not invent a part capability.', example: 'A thermostat MCU samples a sensor and drives a relay without a separate northbridge chipset.', interview: 'Name two peripherals commonly integrated on a microcontroller.', tradeoff: 'Integration saves board space and limits later upgrades.', avoid: 'the product needs a rich OS and large external DRAM', growth: 'the wrong chip class forces a board redesign.' }),
  embQuestion('cs-architecture', { id: 'cs-0057', slug: 'memory-mapped-gpio-register', title: 'GPIO Is Controlled Through Memory-Mapped Registers', prompt: 'How does firmware change a digital output pin on a typical microcontroller?', difficulty: 'beginner', questionType: 'technical_explanation', topic: 'GPIO', subtopic: 'Memory-mapped I/O', lessons: ['LES-007', 'LES-011'], direct: 'Firmware enables the GPIO clock, configures the pin as an output, and writes the output data register. The pin voltage follows that register if the board is powered and within current limits.', simple: 'The program writes a bit in a hardware register. The chip then drives the pin.', technical: 'Memory-mapped I/O places peripheral registers at addresses. The register pointer is usually volatile so the compiler does not cache a stale value. A read-modify-write can race with an interrupt that also touches the port. The teaching address in a laboratory is not a live board map.', example: 'Setting bit 5 of an output register lights an LED through a series resistor.', interview: 'Why is a GPIO register declared volatile?', tradeoff: 'Direct register access is fast and easy to get wrong.', avoid: 'a board support library already owns the pin safely', growth: 'scattered magic addresses become unmaintainable.', code: { title: 'Set one GPIO bit', language: 'c', code: 'void set_bit(volatile unsigned *reg, unsigned bit) {\\n  *reg |= 1u << bit;\\n}', expectedOutput: 'The named bit becomes 1.', explanation: 'A mask sets one bit and leaves the others unchanged.' } }),
  embQuestion('cs-architecture', { id: 'cs-0058', slug: 'adc-lsb-from-reference-and-bits', title: 'ADC LSB Equals Reference Divided by Two to the Bit Width', prompt: 'A 12-bit ADC uses a 3.3 V reference. What is the LSB if the teaching convention is Vref / 2^n?', difficulty: 'intermediate', questionType: 'mathematical', topic: 'ADC', subtopic: 'Resolution', lessons: ['LES-002', 'LES-011'], direct: 'LSB = 3.3 / 4096 = 0.0008056640625 V. Code 2048 maps to 1.65 V under that convention.', simple: 'Each step of the converter is the reference voltage split into 4096 parts.', technical: 'A 12-bit converter has 4096 codes from 0 to 4095. Code 4095 stays one LSB below 3.3 V in the Vref / 2^n convention. Some texts divide by 4095. An answer must name the convention. Resolution is not the same as accuracy. The ADC laboratory uses this teaching convention and does not sample a pin.', example: 'A sensor scaled to 0 to 3.3 V can be converted to volts after the code is read.', interview: 'Compute the 12-bit LSB for 3.3 V.', tradeoff: 'More bits improve resolution and can cost conversion time.', avoid: 'the question already states a different full-scale formula', growth: 'an unnamed convention produces mismatched calibrations.' }),
  embQuestion('cs-architecture', { id: 'cs-0059', slug: 'pwm-duty-cycle-high-time', title: 'PWM Duty Cycle Sets the High Time', prompt: 'A PWM period is 20 ms and the duty cycle is 25 percent. How long is the signal high?', difficulty: 'beginner', questionType: 'mathematical', topic: 'PWM', subtopic: 'Duty cycle', lessons: ['LES-011'], direct: 'High time = 0.25 * 20 ms = 5 ms. The low time is 15 ms.', simple: 'Duty cycle is the fraction of each period that the pin stays high.', technical: 'Average power delivered to an LED or motor driver follows duty cycle if the period is short enough for the load. A 0 or 100 percent duty is a constant level. Timer reload and compare values must match the clock and prescaler. The PWM laboratory does not drive a real pin.', example: 'A heater driver at 25 percent duty spends one quarter of each period on.', interview: 'Compute high time from period and duty.', tradeoff: 'A higher PWM frequency is smoother and can increase switching loss.', avoid: 'the load needs a true analog voltage from a DAC', growth: 'a wrong period can make a servo or motor misbehave.' }),
  embQuestion('cs-architecture', { id: 'cs-0060', slug: 'volatile-register-read', title: 'A Hardware Register Read Needs Volatile', prompt: 'Why can a compiler break firmware that reads a status register without volatile?', difficulty: 'intermediate', questionType: 'debugging', topic: 'Embedded C', subtopic: 'Volatile', lessons: ['LES-016', 'LES-007'], direct: 'Without volatile, the compiler may read the register once and reuse the cached value. Hardware can change the register between those uses.', simple: 'The compiler may think a memory value cannot change unless the program writes it. A status flag can change because hardware wrote it.', technical: 'Volatile prevents that reuse. It does not make a multi-byte access atomic and it is not a lock. An ISR and main that share data still need a critical section or an atomic width. Casting away volatile is a common defect.', example: 'A loop waits while a UART ready bit is clear. A non-volatile read can spin forever on a cached zero.', interview: 'What does volatile not guarantee?', tradeoff: 'Volatile keeps the hardware view honest and can block some optimizations.', avoid: 'the variable is ordinary local state with no hardware or ISR writer', growth: 'missing volatile creates Heisenbugs that vanish in debug builds.' }),
  embQuestion('cs-architecture', { id: 'cs-0061', slug: 'flash-versus-sram-roles', title: 'Flash Holds Firmware and SRAM Holds Runtime State', prompt: 'Why does a microcontroller usually keep code in flash and stacks in SRAM?', difficulty: 'beginner', questionType: 'technical_explanation', topic: 'Memory organization', subtopic: 'Flash and SRAM', lessons: ['LES-001', 'LES-010'], direct: 'Flash is non-volatile and holds the firmware image. SRAM is fast and writable, so it holds stacks, heaps, and runtime buffers. SRAM contents disappear when power is lost unless the design retains them.', simple: 'Flash remembers the program after power off. SRAM is the working desk while the program runs.', technical: 'EEPROM or a flash page can store small persistent records, with wear limits. A linker script places .text in flash and .data, .bss, and stacks in SRAM. The memory budget laboratory checks a teaching budget. It does not read a linker map.', example: 'A 256 KB flash and 64 KB SRAM part must fit code in flash and all runtime objects in SRAM.', interview: 'What happens to SRAM on power loss?', tradeoff: 'More SRAM helps buffers and costs silicon and power.', avoid: 'the design is an embedded Linux board with DRAM', growth: 'an unbudgeted buffer overflows SRAM.' }),
  embQuestion('cs-architecture', { id: 'cs-0062', slug: 'watchdog-resets-hung-firmware', title: 'A Watchdog Resets Firmware That Stops Kicking It', prompt: 'What should a watchdog do if the control loop hangs?', difficulty: 'intermediate', questionType: 'technical_explanation', topic: 'Watchdog', subtopic: 'Recovery', lessons: ['LES-011', 'LES-036'], direct: 'If firmware stops servicing the watchdog before the timeout, the watchdog resets the MCU. Recovery still needs a safe output state after reset.', simple: 'A watchdog is a timer that reboots the chip if the program stops checking in.', technical: 'The kick should come from the monitored loop, not from an unrelated timer ISR that keeps running after the loop hangs. Windowed watchdogs also reject kicks that arrive too early. A reset is recovery, not a fix for the hang. The recovery laboratory models the timeout. It does not reset a board.', example: 'A sensor wait that never returns leaves a heater on unless a watchdog and a safe default exist.', interview: 'Why is kicking the watchdog from an ISR dangerous?', tradeoff: 'A short timeout recovers faster and can false-reset a slow but healthy loop.', avoid: 'the product has no safe reset path', growth: 'a hung loop without a watchdog stays failed forever.' }),
  embQuestion('cs-architecture', { id: 'cs-0063', slug: 'dma-moves-bytes-without-cpu-copies', title: 'DMA Moves Bytes Without a CPU Copy Loop', prompt: 'When is DMA useful on a microcontroller, and what ownership rule must firmware keep?', difficulty: 'advanced', questionType: 'technical_explanation', topic: 'DMA', subtopic: 'Buffer ownership', lessons: ['LES-011'], direct: 'DMA is useful when a peripheral must move many bytes, such as ADC samples or SPI frames, without a CPU copy of each byte. Firmware must not mutate a buffer while DMA owns it.', simple: 'A helper engine copies the bytes so the CPU can do other work. The CPU must wait until the helper is done before touching that buffer.', technical: 'LES-011 already contrasts polling, interrupts, and DMA. On parts with caches, DMA buffers may need alignment and cache maintenance. Completion is signaled by interrupt or status flag. A teaching sketch is not a measured throughput.', example: 'An ADC DMA fills a ping-pong buffer. The filter task reads the completed half.', interview: 'Who owns the buffer during a DMA transfer?', tradeoff: 'DMA saves CPU time and adds setup and coherency rules.', avoid: 'the transfer is a few bytes and setup costs more than a copy', growth: 'a buffer reuse bug corrupts samples.' }),
  embQuestion('cs-architecture', { id: 'cs-0064', slug: 'pull-up-gives-idle-input-level', title: 'A Pull-Up Gives an Idle Input a Defined Level', prompt: 'Why should a button input not be left floating?', difficulty: 'beginner', questionType: 'technical_explanation', topic: 'Digital inputs', subtopic: 'Pull resistors', lessons: ['LES-001'], direct: 'A floating input has no defined voltage and can chatter or pick up noise. A pull-up or pull-down gives the idle level.', simple: 'An unused input needs a default high or low. Otherwise it can read random values.', technical: 'A switch to ground usually uses a pull-up. Firmware then sees low when the button is pressed. Internal pulls are weaker than many external resistors. Logic-level compatibility still matters. The GPIO laboratory rejects a floating teaching input.', example: 'An open button with a pull-up reads high until pressed.', interview: 'When do you choose a pull-down instead?', tradeoff: 'Pull resistors cost a little current and prevent floating reads.', avoid: 'the pin is a driven output', growth: 'floating inputs create intermittent field faults.' }),
  embQuestion('cs-architecture', { id: 'cs-0065', slug: 'endianness-and-protocol-headers', title: 'Protocol Headers Need an Explicit Endianness', prompt: 'Why can casting a receive buffer to a multi-byte struct fail on a microcontroller?', difficulty: 'advanced', questionType: 'debugging', topic: 'Embedded C', subtopic: 'Endianness and alignment', lessons: ['LES-002', 'LES-016'], direct: 'The sender byte order may differ from the MCU, and the buffer may be unaligned. Parse fields explicitly or use a packed layout with a named byte order.', simple: 'A multi-byte number can arrive least-significant byte first or last. Reading it as a local integer can swap the value.', technical: 'Cortex-M is often little-endian, but network protocols are often big-endian. Unaligned 32-bit loads can fault on some cores. Structure padding can also move fields. A unit test should use a known byte fixture.', example: 'A length field 0x00 0x10 is 16 in big-endian and 4096 if read as little-endian.', interview: 'Name two reasons a struct overlay is unsafe.', tradeoff: 'Explicit parsing is slower to write and portable.', avoid: 'both ends share one architecture and a tested layout', growth: 'a silent endian bug corrupts lengths and IDs.' }),
  embQuestion('cs-architecture', { id: 'cs-0066', slug: 'cortex-m-nvic-priorities', title: 'Cortex-M Uses a Nested Vectored Interrupt Controller', prompt: 'What does the NVIC provide on a typical ARM Cortex-M microcontroller?', difficulty: 'intermediate', questionType: 'technical_explanation', topic: 'Interrupts', subtopic: 'NVIC', lessons: ['LES-011', 'LES-007'], direct: 'The NVIC manages interrupt enable, pending state, and priority. A higher-priority interrupt can preempt a lower-priority handler when nesting is allowed.', simple: 'The interrupt controller decides which hardware event runs first and whether it can interrupt another handler.', technical: 'Priority numbering and implemented priority bits differ by vendor. Vector tables hold handler addresses. Latency includes stacking and any higher-priority handler. Vendor details must come from the reference manual. The interrupt laboratory uses teaching microseconds, not a measured latency.', example: 'A motor PWM fault interrupt can be given higher priority than a UART receive interrupt.', interview: 'What is interrupt latency?', tradeoff: 'Nesting reduces latency for urgent events and increases stack use.', avoid: 'the product uses a different architecture with another controller', growth: 'wrong priorities miss deadlines.' }),
  embQuestion('cs-architecture', { id: 'cs-0067', slug: 'mcu-firmware-versus-embedded-linux', title: 'MCU Firmware and Embedded Linux Solve Different Jobs', prompt: 'When is bare-metal or RTOS firmware a better fit than embedded Linux?', difficulty: 'expert', questionType: 'comparison', topic: 'Advanced embedded design', subtopic: 'MCU versus Linux', lessons: ['LES-011', 'LES-040'], direct: 'Choose MCU firmware when the job is small, cost or energy constrained, and often hard real-time. Choose embedded Linux when the product needs a rich network stack, filesystems, or many user-space services and can accept more memory and boot time.', simple: 'A tiny lock or sensor usually wants a microcontroller. A factory gateway often wants Linux.', technical: 'Embedded Linux adds a bootloader, kernel, device tree, and drivers. It is a poor default for a microsecond control loop without analysis. An MCU is a poor default for a gateway that must host OPC UA, local storage, and several protocols. This answer does not claim a board was booted.', example: 'A vibration node filters on an MCU. A plant gateway runs Linux and forwards summaries.', interview: 'Name one cost of choosing Linux for a coin-cell sensor.', tradeoff: 'Linux speeds complex software and raises memory, boot, and timing cost.', avoid: 'the product already has a proven platform that meets the constraints', growth: 'the wrong platform misses power or deadline goals.' }),
];

export const EMB_OS_QUESTIONS: QBankQuestion[] = [
  embQuestion('operating-systems', { id: 'os-0029', slug: 'polling-versus-interrupts', title: 'Polling and Interrupts Trade CPU Time and Latency', prompt: 'When is polling a pin better than using an interrupt?', difficulty: 'beginner', questionType: 'comparison', topic: 'Interrupts', subtopic: 'Polling', lessons: ['LES-011', 'LES-036'], direct: 'Polling can be simpler when the event is rare, the loop is already periodic, and latency is loose. An interrupt is better when the CPU should sleep or do other work until the event arrives.', simple: 'Polling keeps asking. An interrupt lets hardware tap the CPU on the shoulder.', technical: 'Polling wastes cycles if the event is infrequent. Interrupts add latency, priority, and shared-data rules. A high-rate event can livelock a system in ISRs. LES-011 already introduces this I/O choice.', example: 'A 1 ms control loop may poll a ready flag. A sleeping sensor node should wake on a pin interrupt.', interview: 'Name one cost of interrupt-driven I/O.', tradeoff: 'Interrupts save idle CPU and complicate timing.', avoid: 'the event rate is so high that interrupt overhead dominates', growth: 'the wrong choice either wastes energy or misses events.' }),
  embQuestion('operating-systems', { id: 'os-0030', slug: 'keep-isr-short', title: 'An Interrupt Service Routine Should Stay Short', prompt: 'Why should a long checksum usually not run inside an ISR?', difficulty: 'beginner', questionType: 'technical_explanation', topic: 'Interrupts', subtopic: 'Deferred work', lessons: ['LES-011', 'LES-037'], direct: 'A long ISR delays other interrupts and increases latency. The ISR should acknowledge the source, copy the minimum data, and defer parsing or checksums.', simple: 'The urgent handler should grab the byte and leave. Heavy work belongs later.', technical: 'Deferred work can be a main-loop flag, a queue, or an RTOS task. Shared buffers need a clear ownership rule. Blocking calls such as a slow print do not belong in an ISR.', example: 'A UART ISR stores a byte in a circular buffer. The parser task reads the buffer later.', interview: 'What work belongs in an ISR?', tradeoff: 'Deferring work adds a queue and keeps latency bounded.', avoid: 'the handler is already a few instructions and has no deferred consumer', growth: 'long ISRs miss samples and deadlines.' }),
  embQuestion('operating-systems', { id: 'os-0031', slug: 'rate-monotonic-utilization-bound', title: 'The Rate-Monotonic Bound Is Sufficient, Not Necessary', prompt: 'Three periodic tasks have utilization 0.65. The three-task RMS bound is about 0.779. What can you conclude?', difficulty: 'intermediate', questionType: 'mathematical', topic: 'Real-time scheduling', subtopic: 'RMS bound', lessons: ['LES-036'], direct: 'Utilization 0.65 is below the bound, so the classic independent periodic task set is RMS schedulable if deadlines equal periods. The bound is sufficient, not necessary.', simple: 'If the total load is under the safety line, the schedule is safe under the classic assumptions. Being over the line does not automatically mean failure.', technical: 'The Liu and Layland bound is n(2^(1/n) - 1). For n = 3 it is about 0.779763. A set above the bound needs a response-time test. The teaching scheduler is not a real RTOS.', example: 'T1 (1,4), T2 (1,5), and T3 (2,10) have utilization 0.25 + 0.20 + 0.20 = 0.65.', interview: 'Write the RMS utilization bound.', tradeoff: 'The bound is easy to compute and conservative.', avoid: 'tasks share locks or have deadlines shorter than periods without a matching analysis', growth: 'a false unschedulable claim rejects a feasible design.', code: { title: 'RMS bound', language: 'typescript', code: 'function rmsBound(n: number) {\\n  return n * (2 ** (1 / n) - 1);\\n}', expectedOutput: 'About 0.779763 for n = 3.', explanation: 'The bound uses the classic formula.' } }),
  embQuestion('operating-systems', { id: 'os-0032', slug: 'edf-versus-rms', title: 'EDF Uses Deadlines While RMS Uses Fixed Period Priorities', prompt: 'How does earliest-deadline-first differ from rate-monotonic scheduling?', difficulty: 'intermediate', questionType: 'comparison', topic: 'Real-time scheduling', subtopic: 'EDF', lessons: ['LES-036'], direct: 'RMS assigns fixed priorities from periods. EDF always runs the ready job with the nearest absolute deadline. Under the classic one-processor model, EDF can use utilization up to 1.', simple: 'RMS keeps a fixed ranking. EDF always helps the job whose deadline is closest.', technical: 'EDF needs a dynamic priority or an equivalent ready-queue order. Overload behavior differs: a deadline miss can cascade. RMS is simpler to implement on many small kernels. The EDF laboratory is a teaching scheduler.', example: 'A job with deadline 6 runs before a job with deadline 9 even if the second job has a shorter period.', interview: 'What utilization can classic EDF accept?', tradeoff: 'EDF is more flexible and harder to implement and analyze under overload.', avoid: 'the kernel only supports fixed priorities', growth: 'an overload policy must be chosen explicitly.' }),
  embQuestion('operating-systems', { id: 'os-0033', slug: 'priority-inversion-and-inheritance', title: 'Priority Inheritance Limits Unbounded Inversion', prompt: 'A high-priority task waits for a mutex held by a low-priority task while a medium task runs. What happened, and how does inheritance help?', difficulty: 'advanced', questionType: 'scenario_based', topic: 'RTOS', subtopic: 'Priority inversion', lessons: ['LES-037', 'LES-038'], direct: 'This is priority inversion. Inheritance temporarily raises the lock holder to the waiter priority so the medium task cannot stretch the wait.', simple: 'The important task is stuck behind a less important task that cannot finish because an in-between task keeps running.', technical: 'A priority ceiling is another protocol. A semaphore without ownership does not solve mutex inversion. LES-037 and LES-038 cover mutexes and starvation. The inversion laboratory is a timeline model, not a measured RTOS trace.', example: 'Mars Pathfinder is a public historical example of inversion; this question stays on the mechanism.', interview: 'Name one protocol that limits inversion.', tradeoff: 'Inheritance adds kernel complexity and bounds the wait.', avoid: 'the tasks never share a lock', growth: 'unbounded inversion misses a control deadline.' }),
  embQuestion('operating-systems', { id: 'os-0034', slug: 'mutex-versus-semaphore', title: 'A Mutex Has Ownership and a Semaphore Signals', prompt: 'When should firmware use a mutex rather than a binary semaphore?', difficulty: 'intermediate', questionType: 'comparison', topic: 'RTOS', subtopic: 'Mutexes', lessons: ['LES-037'], direct: 'Use a mutex to protect a shared resource with ownership. Use a semaphore to signal an event or count resources. The task that takes a mutex should give it.', simple: 'A mutex is a key that one task holds. A semaphore is a flag or a counter that another context can post.', technical: 'An ISR can often give a semaphore. An ISR should not take a mutex that can block. Priority inheritance is usually a mutex feature. LES-037 already defines both primitives.', example: 'A sensor task takes a mutex around a shared calibration table. A UART ISR gives a semaphore when a frame arrives.', interview: 'Why should an ISR not take a blocking mutex?', tradeoff: 'A mutex adds ownership checks and fits shared data.', avoid: 'the only need is to wake a waiter', growth: 'the wrong primitive creates deadlocks or lost signals.' }),
  embQuestion('operating-systems', { id: 'os-0035', slug: 'rtos-task-states', title: 'An RTOS Task Moves Among Ready, Running, Blocked, and Suspended', prompt: 'What state is a task in while it waits for a queue item?', difficulty: 'beginner', questionType: 'definition', topic: 'RTOS', subtopic: 'Task states', lessons: ['LES-035'], direct: 'The task is blocked. When an item arrives, the kernel moves it to ready. The scheduler later dispatches a ready task to running.', simple: 'Waiting is not the same as running. The task sleeps until the event it asked for happens.', technical: 'Ready means the task can run but is not currently using the CPU. Suspended usually means it was removed from scheduling until resumed. Exact names differ by kernel. The state explorer is a teaching diagram. The browser is not running FreeRTOS or Zephyr.', example: 'A logger task blocks on a queue of samples.', interview: 'What is the difference between ready and running?', tradeoff: 'Blocking saves CPU and needs a wake source.', avoid: 'the design is a bare-metal loop with no tasks', growth: 'a task that busy-waits wastes energy and time.' }),
  embQuestion('operating-systems', { id: 'os-0036', slug: 'circular-buffer-isr-to-task', title: 'A Circular Buffer Moves Bytes From an ISR to a Task', prompt: 'Why is a circular buffer a common UART receive structure?', difficulty: 'intermediate', questionType: 'technical_explanation', topic: 'Memory', subtopic: 'Circular buffers', lessons: ['LES-016', 'LES-037'], direct: 'The ISR can put a byte without allocating memory. The task can get bytes later. A fixed array bounds RAM use.', simple: 'A ring lets the interrupt drop bytes into a queue and the main code read them when ready.', technical: 'Head and tail indexes wrap at the capacity. Full and empty must be distinguished by a count or a spare slot. Overflow policy must drop, overwrite, or raise a fault. The circular-buffer laboratory rejects overflow and underflow.', example: 'A 64-byte ring holds a burst while the parser is busy.', interview: 'How do you tell full from empty?', tradeoff: 'A ring is bounded and can still overflow if the consumer is slow.', avoid: 'the producer and consumer never overlap', growth: 'an unsized ring drops field data.', code: { title: 'Advance a ring index', language: 'c', code: 'unsigned next(unsigned i, unsigned cap) {\\n  return (i + 1u) % cap;\\n}', expectedOutput: 'The index wraps to 0 after cap - 1.', explanation: 'Modulo reuses the fixed array.' } }),
  embQuestion('operating-systems', { id: 'os-0037', slug: 'hard-versus-soft-deadlines', title: 'A Hard Deadline Miss Is a System Failure', prompt: 'How do hard, firm, and soft real-time deadlines differ?', difficulty: 'beginner', questionType: 'comparison', topic: 'Real-time computing', subtopic: 'Deadline classes', lessons: ['LES-036'], direct: 'A hard deadline miss is treated as a failure. A firm deadline miss makes the result useless, though the system may continue. A soft deadline miss degrades quality.', simple: 'Some late answers are disasters. Some are merely late and less useful.', technical: 'Airbag or some motor-control deadlines are often discussed as hard. A video frame that arrives late may be soft. The classification belongs to the product requirement, not to the CPU brand. Timing analysis uses WCET, not average time.', example: 'A valve command that arrives after a pressure limit is a different failure from a late dashboard update.', interview: 'Why is average latency not enough for a hard deadline?', tradeoff: 'Hard real-time needs analysis and margin.', avoid: 'the product has no timing requirement', growth: 'a mislabeled deadline hides a safety risk.' }),
  embQuestion('operating-systems', { id: 'os-0038', slug: 'stack-budget-per-rtos-task', title: 'Each RTOS Task Needs a Stack Budget', prompt: 'Why is a too-small task stack a firmware reliability bug?', difficulty: 'intermediate', questionType: 'troubleshooting', topic: 'RTOS', subtopic: 'Stacks', lessons: ['LES-016', 'LES-035'], direct: 'Each task has its own stack for locals and calls. Overflow corrupts nearby memory and can look like a random crash or a wrong output.', simple: 'Every task needs its own scratch space. If that space is too small, it writes over a neighbor.', technical: 'Stack use includes call depth, locals, and interrupt frames if the kernel uses the task stack. Watermark checks and canaries help find overflow. The memory budget must include every task stack. A teaching budget is not a measured high-water mark.', example: 'A recursive parser on a 512-byte stack overflows under a deep input.', interview: 'What evidence shows a stack overflow?', tradeoff: 'Larger stacks waste SRAM and prevent corruption.', avoid: 'the kernel shares one carefully analyzed stack in a cyclic executive', growth: 'unmeasured stacks fail in the field.' }),
  embQuestion('operating-systems', { id: 'os-0039', slug: 'bare-metal-versus-rtos', title: 'Bare-Metal Firmware Is Enough Until Blocking Work Multiplies', prompt: 'When is a superloop plus interrupts enough, and when is an RTOS useful?', difficulty: 'advanced', questionType: 'architecture', topic: 'RTOS', subtopic: 'Bare metal', lessons: ['LES-035', 'LES-036'], direct: 'A superloop is enough when the work is simple, timing is easy to budget, and blocking is rare. An RTOS helps when several activities have different rates, blocking waits, and priorities.', simple: 'One loop can run a simple device. Many waiting jobs with different urgencies usually want tasks.', technical: 'An RTOS adds context-switch cost, stacks, and synchronization. FreeRTOS and Zephyr are common choices with different scope. The browser laboratories do not run those kernels. A cyclic executive is another real-time structure.', example: 'A blink-and-sample node can stay bare metal. A device with TLS, sensors, and a control loop often uses tasks.', interview: 'Name one cost of adding an RTOS.', tradeoff: 'An RTOS organizes complexity and consumes RAM and analysis effort.', avoid: 'the product is a tiny fixed loop that already meets deadlines', growth: 'an unstructured loop becomes unmaintainable.' }),
  embQuestion('operating-systems', { id: 'os-0040', slug: 'wcet-not-average-execution', title: 'Timing Analysis Uses Worst-Case Execution Time', prompt: 'Why is average execution time unsafe as the only input to a deadline check?', difficulty: 'expert', questionType: 'technical_explanation', topic: 'Real-time computing', subtopic: 'WCET', lessons: ['LES-036'], direct: 'A deadline must hold in the worst accepted case. Average time can hide a rare long path, cache miss, or interrupt burst that misses the deadline.', simple: 'Being fast most of the time does not help if the slow path is too late.', technical: 'WCET analysis or measurement needs a stated method and coverage. Measurement alone can miss the worst path. Response time adds interference from higher-priority work and blocking. A teaching timeline is not a measured WCET.', example: 'A control task averages 200 us and sometimes takes 2 ms when a flash write stalls the bus.', interview: 'What else besides WCET enters response time?', tradeoff: 'WCET analysis is harder and matches the deadline question.', avoid: 'the product has only a soft throughput goal', growth: 'average-only analysis ships deadline misses.' }),
];

export const EMB_PL_QUESTIONS: QBankQuestion[] = [
  embQuestion('programming-languages', { id: 'pl-0055', slug: 'fixed-width-integers-for-registers', title: 'Fixed-Width Integers Match Register Widths', prompt: 'Why should firmware prefer uint32_t over int for a 32-bit peripheral register?', difficulty: 'beginner', questionType: 'technical_explanation', topic: 'Embedded C', subtopic: 'Fixed-width types', lessons: ['LES-002', 'LES-013'], direct: 'uint32_t has a known width and unsigned wrap rules. Plain int width is not guaranteed across compilers, and signed overflow is undefined in C.', simple: 'A register has a known number of bits. The type should say that number too.', technical: 'stdint.h types make masks and shifts predictable. A 16-bit register should not be stored in a type that silently promotes in surprising ways. This is a portability and correctness rule, not a style preference.', example: 'A 32-bit timer count belongs in uint32_t.', interview: 'What is wrong with using int for a hardware register?', tradeoff: 'Fixed-width types are verbose and portable.', avoid: 'the code is host-only application logic with no width contract', growth: 'a width mismatch corrupts masks.' }),
  embQuestion('programming-languages', { id: 'pl-0056', slug: 'bit-mask-set-and-clear', title: 'Bit Masks Set or Clear One Register Flag', prompt: 'How do you set bit 5 and clear bit 2 of a register without changing other bits?', difficulty: 'beginner', questionType: 'coding', topic: 'Bitwise operations', subtopic: 'Masks', lessons: ['LES-002', 'LES-029'], direct: 'OR with 1 shifted to bit 5 sets that bit. AND with the inverse of 1 shifted to bit 2 clears that bit.', simple: 'A mask is a stencil. It changes only the bits you name.', technical: 'Read-modify-write is not atomic unless the hardware or a critical section makes it so. Use unsigned shifts. A 1 shifted past the width is undefined or wraps depending on the type.', example: 'reg |= 1u << 5; then reg &= ~(1u << 2);', interview: 'Write the clear mask for bit 2.', tradeoff: 'Masks are compact and easy to mis-shift.', avoid: 'the hardware provides a dedicated set or clear register', growth: 'a wrong mask flips an unrelated enable bit.', code: { title: 'Set and clear bits', language: 'c', code: 'reg |= (1u << 5);\\nreg &= ~(1u << 2);', expectedOutput: 'Bit 5 is set and bit 2 is clear.', explanation: 'OR sets. AND with an inverted mask clears.' } }),
  embQuestion('programming-languages', { id: 'pl-0057', slug: 'misra-avoids-undefined-behavior', title: 'MISRA C Ideas Reduce Undefined Behavior in Firmware', prompt: 'What kind of C habits do MISRA C guidelines try to discourage in embedded code?', difficulty: 'intermediate', questionType: 'technical_explanation', topic: 'Coding standards', subtopic: 'MISRA C', lessons: ['LES-018'], direct: 'They discourage undefined behavior, unbounded recursion, risky pointer casts, and other constructs that are hard to analyze. A guideline is not a compiler and not a certification by itself.', simple: 'The rules push firmware toward code whose behavior is easier to predict and review.', technical: 'Examples include avoiding reliance on unspecified evaluation order and limiting dynamic allocation in critical systems. Projects adopt a subset with documented deviations. This answer does not claim a product is MISRA certified.', example: 'A rule set may require that a switch have a default and that pointer conversions be explicit.', interview: 'Is following MISRA the same as certification?', tradeoff: 'Stricter rules slow some code and reduce some defect classes.', avoid: 'the project has no safety or reliability need and documents a different standard', growth: 'unreviewed C defects become field faults.' }),
  embQuestion('programming-languages', { id: 'pl-0058', slug: 'static-allocation-over-heap', title: 'Static Allocation Makes the SRAM Budget Visible', prompt: 'Why do many firmware designs avoid malloc after startup?', difficulty: 'intermediate', questionType: 'technical_explanation', topic: 'Memory', subtopic: 'Static allocation', lessons: ['LES-016'], direct: 'Static objects appear in the map file and cannot fragment the heap. malloc can fail, fragment, and hide the worst-case RAM use.', simple: 'If every buffer has a fixed size at build time, you can see whether it fits. A heap can run out later.', technical: 'Some systems allocate once at startup and never free. Memory pools give bounded dynamic behavior. LES-016 covers stack versus heap. A leak in a long-running device eventually exhausts SRAM.', example: 'A 256-byte telemetry buffer declared static is visible to the linker.', interview: 'What is heap fragmentation?', tradeoff: 'Static allocation is predictable and less flexible.', avoid: 'the product has a proven allocator and a measured bound', growth: 'an unbounded heap fails after days of uptime.' }),
  embQuestion('programming-languages', { id: 'pl-0059', slug: 'raii-for-peripheral-lifetime', title: 'RAII Can Bind a Lock or Peripheral Enable to Scope', prompt: 'How can C++ RAII help firmware resource management?', difficulty: 'advanced', questionType: 'technical_explanation', topic: 'Embedded C++', subtopic: 'RAII', lessons: ['LES-016', 'LES-018'], direct: 'A constructor can take a lock or enable a clock, and the destructor can release it on every return path, including early exits.', simple: 'The object cleans up when the function ends, even if the function returns early.', technical: 'RAII does not replace interrupt safety. Destructors must be bounded and must not throw across C boundaries carelessly. Exceptions and RTTI are often disabled on small MCUs. Dynamic allocation is still a separate decision.', example: 'A CriticalSection object disables an IRQ in the constructor and restores it in the destructor.', interview: 'What does the destructor guarantee?', tradeoff: 'RAII reduces leaked locks and needs a C++ subset the team can review.', avoid: 'the codebase is C only', growth: 'manual unlock paths miss an early return.' }),
  embQuestion('programming-languages', { id: 'pl-0060', slug: 'undefined-behavior-looks-like-hardware-fault', title: 'Undefined Behavior Can Look Like a Hardware Fault', prompt: 'Why can an out-of-bounds write in C appear as a random peripheral failure?', difficulty: 'advanced', questionType: 'debugging', topic: 'Undefined behavior', subtopic: 'Memory corruption', lessons: ['LES-016', 'LES-018'], direct: 'C does not stop the write. It can corrupt a stack frame, a nearby buffer, or a peripheral state variable. The later symptom may appear far from the bug.', simple: 'The program writes where it should not. Something else breaks later, and the broken thing may look like hardware.', technical: 'Use bounds checks, static analysis, and watchpoints. A debug build can change timing and hide the fault. Sanitizers may be unavailable on the target, so host tests of the logic still help.', example: 'An off-by-one copy overwrites a GPIO shadow register. The pin then sticks high.', interview: 'Why is the symptom not always at the bug site?', tradeoff: 'Defensive checks cost cycles and catch corruption earlier.', avoid: 'the write is already proved in range', growth: 'memory corruption becomes an unreproducible field return.' }),
  embQuestion('programming-languages', { id: 'pl-0061', slug: 'linker-script-places-sections', title: 'A Linker Script Places Firmware Sections in Flash and SRAM', prompt: 'What does a linker script decide for a microcontroller image?', difficulty: 'intermediate', questionType: 'technical_explanation', topic: 'Firmware build', subtopic: 'Linker scripts', lessons: ['LES-007', 'LES-008'], direct: 'It places .text, .rodata, .data, .bss, stacks, and sometimes a vector table into flash and SRAM regions that match the part.', simple: 'The linker script is the map that says where each kind of data lives on the chip.', technical: 'Startup code copies .data from flash to SRAM and clears .bss. A wrong script can overlap the stack or place code outside flash. The map file is the evidence. This answer does not claim a local cross build was run.', example: 'A script puts the vector table at the flash start so reset finds the handlers.', interview: 'What does startup do with .bss?', tradeoff: 'An explicit script is precise and part-specific.', avoid: 'the platform uses a generated default that already matches the board', growth: 'a wrong memory map bricks boot.' }),
  embQuestion('programming-languages', { id: 'pl-0062', slug: 'function-pointers-for-drivers', title: 'Function Pointers Let a Driver Table Select a Handler', prompt: 'How can firmware use a function pointer table for device drivers?', difficulty: 'expert', questionType: 'technical_explanation', topic: 'Embedded C', subtopic: 'Function pointers', lessons: ['LES-016'], direct: 'A table of function pointers can select init, read, and write operations for a driver without a large switch. The pointer must be valid and the calling convention must match.', simple: 'A list of function addresses lets the firmware call the right driver routine.', technical: 'Interrupt vector tables are a hardware form of the same idea. A null or corrupted pointer jumps to a bad address. In C++, virtual calls are a related mechanism with extra cost. Keep tables in flash when possible.', example: 'sensor[id].read() calls the I2C or SPI reader for that device.', interview: 'What must be true before calling through a function pointer?', tradeoff: 'Tables are flexible and harder to trace.', avoid: 'there is only one implementation', growth: 'an unchecked index jumps into the weeds.' }),
];

export const EMB_NET_QUESTIONS: QBankQuestion[] = [
  embQuestion('computer-networking', { id: 'net-0048', slug: 'uart-8n1-frame-budget', title: 'UART 8N1 Uses Ten Bits Per Frame', prompt: 'At 9600 baud with 8 data bits, no parity, and 1 stop bit, how many bits are in a frame and what is the ideal frame rate?', difficulty: 'beginner', questionType: 'mathematical', topic: 'UART', subtopic: '8N1', lessons: ['LES-067'], direct: 'The frame has 1 start + 8 data + 0 parity + 1 stop = 10 bits. Ideal rate is 9600 / 10 = 960 frames per second.', simple: 'Each byte needs a start bit and a stop bit, so ten bit times carry one byte.', technical: 'Both ends must agree on baud and framing. A mismatch produces framing errors. Bit time is 1/9600 seconds, about 104.167 us. The UART laboratory does not open a serial port.', example: 'A debug console at 115200 8N1 has a higher ideal byte rate than 9600.', interview: 'Compute the 9600 8N1 frame rate.', tradeoff: 'A higher baud is faster and less tolerant of clock error.', avoid: 'the link uses a different framing', growth: 'a baud mismatch looks like random corruption.' }),
  embQuestion('computer-networking', { id: 'net-0049', slug: 'spi-versus-i2c', title: 'SPI Is Clocked Full Duplex and I2C Is an Addressed Two-Wire Bus', prompt: 'When should an on-board sensor use I2C rather than SPI?', difficulty: 'beginner', questionType: 'comparison', topic: 'I2C and SPI', subtopic: 'Bus choice', lessons: ['LES-067', 'LES-011'], direct: 'I2C fits when pins are scarce and several addressed devices share SDA and SCL. SPI fits when speed and full duplex matter and a chip-select pin is available.', simple: 'I2C uses two wires and addresses. SPI uses more wires and a clocked conversation with one selected chip.', technical: 'I2C needs pull-ups and ACK. SPI modes name clock polarity and phase. Controller and peripheral wording is preferred. Older master and slave terms still appear in datasheets. Teaching traces are not a logic-analyzer capture.', example: 'Two environmental sensors share I2C. A flash chip often uses SPI.', interview: 'Name one I2C requirement that SPI does not share.', tradeoff: 'I2C saves pins and is usually slower.', avoid: 'the device only offers one of the two interfaces', growth: 'a missing pull-up makes I2C look dead.' }),
  embQuestion('computer-networking', { id: 'net-0050', slug: 'can-lower-id-wins', title: 'The Lower CAN Identifier Wins Arbitration', prompt: 'Two CAN nodes start transmitting together with IDs 0x120 and 0x080. Which frame continues?', difficulty: 'intermediate', questionType: 'technical_explanation', topic: 'CAN', subtopic: 'Arbitration', lessons: ['LES-067'], direct: 'ID 0x080 continues. CAN uses dominant 0 and recessive 1. The numerically lower ID stays dominant longer and wins.', simple: 'The smaller identifier wins the bus because its bits keep priority.', technical: 'The losing node stops and retries later. Standard IDs are 11 bits. This is nondestructive arbitration for the winner. The CAN laboratory does not transmit a real frame.', example: 'A brake message can be given a lower ID than a climate message.', interview: 'Why does a dominant bit beat a recessive bit?', tradeoff: 'Priority by ID is predictable and can starve a high ID under load.', avoid: 'the question is about Ethernet CSMA rather than CAN', growth: 'a wrong ID plan delays a safety-related frame.' }),
  embQuestion('computer-networking', { id: 'net-0051', slug: 'i2c-nack-means-no-device', title: 'An I2C NACK Means the Transfer Did Not Complete', prompt: 'An I2C read returns NACK after the address. What should the driver do?', difficulty: 'intermediate', questionType: 'troubleshooting', topic: 'I2C', subtopic: 'ACK', lessons: ['LES-067'], direct: 'Treat the transaction as failed. Check address, power, pull-ups, and bus stuck-low. Do not invent a sensor value.', simple: 'No device answered. The firmware must not pretend it received a reading.', technical: 'The controller sends the address and releases SDA for ACK. A NACK can also end a read. Recovery may include a bus clear of clock pulses. The I2C laboratory models ACK only.', example: 'Address 0x48 with no ACK is a missing temperature sensor, not 0 degrees.', interview: 'Why is a fake zero reading dangerous?', tradeoff: 'Strict failure handling adds code and prevents silent lies.', avoid: 'the protocol already returns a documented error code that the caller handles', growth: 'invented readings drive wrong actuator decisions.' }),
  embQuestion('computer-networking', { id: 'net-0052', slug: 'mqtt-qos-duplicates', title: 'MQTT QoS 1 Can Deliver a Duplicate', prompt: 'Why must a QoS 1 command handler be idempotent?', difficulty: 'intermediate', questionType: 'technical_explanation', topic: 'MQTT', subtopic: 'QoS 1', lessons: ['LES-067', 'LES-072'], direct: 'QoS 1 retries until PUBACK. A retry can deliver the same command twice. The handler must apply a sequence or a set-to-state command so a duplicate does not act twice.', simple: 'The broker may deliver the message again. The device must not unlock or toggle twice because of that retry.', technical: 'QoS 0 can lose a message. QoS 2 uses a longer handshake. Retain and last will are separate features. The MQTT laboratory does not connect to a broker.', example: 'A valve command "set closed" is safer than "toggle" under QoS 1.', interview: 'Compare QoS 0, 1, and 2.', tradeoff: 'Higher QoS costs messages and still needs application idempotency at QoS 1.', avoid: 'the command is already a state set and duplicates are harmless', growth: 'a toggle command plus retry becomes a field bug.' }),
  embQuestion('computer-networking', { id: 'net-0053', slug: 'rs485-modbus-rtu', title: 'RS-485 Is a Differential Bus Often Used With Modbus RTU', prompt: 'Why is RS-485 used for longer industrial device links?', difficulty: 'intermediate', questionType: 'technical_explanation', topic: 'RS-485', subtopic: 'Differential signaling', lessons: ['LES-067'], direct: 'RS-485 uses differential signaling, which rejects much common-mode noise and can run farther than a single-ended UART. Modbus RTU often rides on that physical layer.', simple: 'The two wires carry opposite signals, so noise that hits both wires is easier to reject.', technical: 'RS-485 is a physical layer. Addressing and CRC belong to the protocol above it, often Modbus RTU. Termination and bias resistors matter. Modbus TCP carries similar registers over IP. This answer does not probe a live plant.', example: 'A meter chain on a factory floor uses RS-485 and Modbus RTU.', interview: 'Separate the physical layer from Modbus.', tradeoff: 'RS-485 is robust and needs careful termination.', avoid: 'the link is a short on-board I2C bus', growth: 'missing termination causes reflections and CRC errors.' }),
  embQuestion('computer-networking', { id: 'net-0054', slug: 'lorawan-range-versus-airtime', title: 'A Higher LoRa Spreading Factor Increases Range and Airtime', prompt: 'Why does choosing spreading factor 12 instead of 7 change a LoRaWAN design?', difficulty: 'advanced', questionType: 'technical_explanation', topic: 'LoRaWAN', subtopic: 'Spreading factor', lessons: ['LES-067'], direct: 'A higher spreading factor can close a weaker link and takes longer on air. Longer airtime uses more energy and reduces network capacity.', simple: 'The slow radio mode can reach farther and occupies the channel longer.', technical: 'Symbol time grows with 2^SF and falls with bandwidth. Duty-cycle rules limit how often a device may transmit. The LoRaWAN planner uses a teaching airtime model, not a measured link budget.', example: 'A distant soil sensor may need SF10 or higher. A nearby sensor can use SF7 and save battery.', interview: 'Name the trade-off of SF12.', tradeoff: 'Range improves and battery and capacity suffer.', avoid: 'the link is a short BLE hop', growth: 'a fleet on SF12 can congest a gateway.' }),
  embQuestion('computer-networking', { id: 'net-0055', slug: 'store-and-forward-offline-iot', title: 'Store and Forward Keeps Telemetry During an Outage', prompt: 'A field gateway loses its cellular link for an hour. What should happen to sensor readings?', difficulty: 'advanced', questionType: 'scenario_based', topic: 'IoT architecture', subtopic: 'Offline operation', lessons: ['LES-067'], direct: 'Store the readings locally with timestamps and sequence numbers, then forward them when the link returns. If the buffer fills, drop, compress, or raise a local alarm according to the product rule.', simple: 'Keep the measurements on the device until the network comes back. Do not invent live cloud delivery.', technical: 'Intermittent connectivity is normal for many IoT fleets. Commands received later still need idempotent handling. Local control should continue if the product requires it.', example: 'An irrigation gateway keeps valve decisions local and uploads moisture history later.', interview: 'What belongs in a stored record?', tradeoff: 'Local storage survives outages and needs flash wear and capacity planning.', avoid: 'the product can safely discard the data', growth: 'a full buffer without a policy loses the most important samples.' }),
  embQuestion('computer-networking', { id: 'net-0056', slug: 'ble-versus-wifi-power', title: 'BLE and Wi-Fi Fit Different Power and Throughput Jobs', prompt: 'Why is Wi-Fi a poor default for a coin-cell sensor that sends a few bytes per hour?', difficulty: 'beginner', questionType: 'comparison', topic: 'Wireless IoT', subtopic: 'Radio choice', lessons: ['LES-067'], direct: 'Wi-Fi can move more data and usually costs more energy to associate and stay connected. BLE or a low-power wide-area radio better fits infrequent small payloads if range and topology allow.', simple: 'Wi-Fi is a fast pipe. A tiny sensor usually needs a thrifty pipe.', technical: 'Radio choice depends on range, bandwidth, power, cost, and existing infrastructure. A phone-provisioned gadget may still use BLE. A camera usually needs Wi-Fi or Ethernet and mains power.', example: 'A door sensor uses BLE to a hub. A security camera uses Wi-Fi.', interview: 'Name two factors in a radio choice.', tradeoff: 'Wi-Fi is convenient and energy hungry for small telemetry.', avoid: 'the device is mains powered and already on a Wi-Fi LAN', growth: 'the wrong radio empties the battery.' }),
  embQuestion('computer-networking', { id: 'net-0057', slug: 'mqtt-retain-and-last-will', title: 'Retained MQTT Messages and Last Will Serve Different Jobs', prompt: 'How do a retained message and a last will differ?', difficulty: 'expert', questionType: 'comparison', topic: 'MQTT', subtopic: 'Retain and will', lessons: ['LES-067'], direct: 'A retained message stores the last value on a topic for later subscribers. A last will is published by the broker if the client disconnects unexpectedly.', simple: 'Retain tells a newcomer the last known value. Last will tells others that a device disappeared.', technical: 'A retained secret is a lasting leak. A will should be a status, not a command that actuates hardware by itself. QoS still applies to these messages. The laboratory does not connect to a broker.', example: 'A dashboard subscribes to door/state and immediately sees the retained closed value. If the lock dies, the will can publish offline.', interview: 'Why should a will not be an unlock command?', tradeoff: 'Retain and will improve state visibility and can surprise a late subscriber.', avoid: 'the topic is a one-shot command', growth: 'a retained command can actuate a device that was offline.' }),
];

export const EMB_SEC_QUESTIONS: QBankQuestion[] = [
  embQuestion('security', { id: 'sec-0075', slug: 'secure-boot-verifies-firmware', title: 'Secure Boot Verifies Firmware Before It Runs', prompt: 'What should a secure boot path check before jumping to application firmware?', difficulty: 'beginner', questionType: 'technical_explanation', topic: 'Secure boot', subtopic: 'Integrity and authenticity', lessons: ['LES-114', 'LES-117'], direct: 'It should check that the image matches a signed digest from a trusted key. A hash alone detects change. A signature also checks who produced the image.', simple: 'Before the device runs the program, it checks that the program is intact and comes from the expected signer.', technical: 'A hardware root of trust holds or anchors the public key. A failed check must stop boot or enter recovery. The secure-boot laboratory uses teaching flags, not a real signature engine. This is defensive design, not an attack procedure.', example: 'A sensor refuses an unsigned image even if the bytes look like firmware.', interview: 'Why is a hash without a signature not enough?', tradeoff: 'Secure boot adds key management and blocks casual image swaps.', avoid: 'the product is a closed lab fixture with no threat model and an explicit exception', growth: 'unsigned boot lets a replaced image run.' }),
  embQuestion('security', { id: 'sec-0076', slug: 'unique-device-identity', title: 'Each IoT Device Needs a Unique Identity', prompt: 'Why is a fleet-wide shared password a poor device identity?', difficulty: 'beginner', questionType: 'technical_explanation', topic: 'Device identity', subtopic: 'Unique credentials', lessons: ['LES-117', 'LES-114'], direct: 'If one device leaks the shared secret, every device is impersonated. A unique identity lets the registry revoke one device without rotating the whole fleet.', simple: 'One stolen key should not open every lock in the fleet.', technical: 'Provisioning should install unique credentials and a claim process. Serial numbers are identifiers, not secrets. Debug ports and logs must not print private keys.', example: 'A stolen camera certificate can be revoked while other cameras keep working.', interview: 'What does revocation require?', tradeoff: 'Unique credentials cost manufacturing process and enable targeted revoke.', avoid: 'the device never authenticates and has no network', growth: 'a shared secret becomes a fleet-wide incident.' }),
  embQuestion('security', { id: 'sec-0077', slug: 'signed-ota-packages', title: 'OTA Packages Must Be Signed and Integrity Checked', prompt: 'What checks belong before a device reboots into a downloaded firmware image?', difficulty: 'intermediate', questionType: 'technical_explanation', topic: 'OTA security', subtopic: 'Signed updates', lessons: ['LES-114', 'LES-117'], direct: 'Verify the signature, the hash, the version policy, and that the image is intended for that hardware. Do not reboot into an unverified download.', simple: 'The device should accept an update only if it can prove the update is intact and from the trusted signer.', technical: 'Transport encryption is not a substitute for a signed image. A/B partitions keep a known-good copy. Rollback protects a failed trial boot. The OTA laboratory is a state machine and does not flash a device.', example: 'A power loss during download leaves the previous confirmed slot in place.', interview: 'Why is HTTPS download not enough by itself?', tradeoff: 'Signed updates add a signing pipeline and stop casual image replacement.', avoid: 'the update path is a factory cable with a separate controlled process', growth: 'unsigned OTA is a remote firmware replacement path.' }),
  embQuestion('security', { id: 'sec-0078', slug: 'lock-debug-ports', title: 'Shipped Devices Should Lock or Authenticate Debug Ports', prompt: 'Why is an open SWD or JTAG port a security issue on a shipped product?', difficulty: 'intermediate', questionType: 'technical_explanation', topic: 'Debug protection', subtopic: 'Physical access', lessons: ['LES-114'], direct: 'A debug port can halt the CPU, read memory, and bypass some boot checks. Production devices should lock, authenticate, or permanently disable that access according to the threat model.', simple: 'A debug plug can become a way to read secrets or replace firmware if it stays open.', technical: 'Development boards keep debug open. Production policy differs. Physical attacks still exist after a lock. This answer stays defensive and does not describe an extraction procedure.', example: 'A field unit with unlocked debug can expose a device private key if that key lives in readable flash.', interview: 'When is debug left open?', tradeoff: 'Locked debug protects secrets and complicates field repair.', avoid: 'the unit is still in a controlled development lab', growth: 'open debug undermines secure boot.' }),
  embQuestion('security', { id: 'sec-0079', slug: 'tls-needs-certificate-validation', title: 'TLS Without Certificate Validation Does Not Authenticate the Server', prompt: 'A device opens TLS and skips certificate checks to save code. What is missing?', difficulty: 'advanced', questionType: 'troubleshooting', topic: 'TLS', subtopic: 'Certificate validation', lessons: ['LES-072', 'LES-117'], direct: 'The session may be encrypted and still talk to an impostor. The device must validate the certificate chain, name, and time, or use a documented pin.', simple: 'Encryption without checking who is on the other end can hide the data from bystanders and still send it to the wrong party.', technical: 'LES-072 covers TLS 1.3 and certificates. Embedded clocks can be wrong at first boot, so time and provisioning matter. A private CA or pin can be appropriate for a closed fleet.', example: 'A sensor that accepts any certificate can upload telemetry to a fake broker.', interview: 'What does certificate validation add beyond encryption?', tradeoff: 'Validation costs code, time, and clock requirements.', avoid: 'the link is a local wired bus with a different trust model', growth: 'skipped validation becomes a fleet impersonation path.' }),
  embQuestion('security', { id: 'sec-0080', slug: 'replay-and-freshness', title: 'A Replayed Command Needs Freshness or a Sequence Check', prompt: 'An attacker records a valid unlock command and sends it later. What design stops that replay?', difficulty: 'advanced', questionType: 'scenario_based', topic: 'IoT security', subtopic: 'Replay', lessons: ['LES-114', 'LES-117'], direct: 'Use a nonce, counter, or time window and reject a command that is not fresh. Encryption alone does not stop replay of a previously valid ciphertext.', simple: 'The device should accept a command only if it is new, not a recording of an old one.', technical: 'Sequence numbers must survive reboot if the threat includes power loss. TLS helps the session and the application still needs command semantics. This is a defensive design answer.', example: 'A lock stores the last accepted counter and ignores a repeated counter.', interview: 'Why can an encrypted replay still be dangerous?', tradeoff: 'Freshness needs state and clock or counter care.', avoid: 'the command is a read-only status request with no side effect', growth: 'replay becomes an unauthorized actuation.' }),
  embQuestion('security', { id: 'sec-0081', slug: 'secure-decommissioning', title: 'Decommissioning Must Revoke Credentials and Wipe Secrets', prompt: 'A device is retired from a fleet. What security steps belong in that lifecycle stage?', difficulty: 'intermediate', questionType: 'technical_explanation', topic: 'Device lifecycle', subtopic: 'Decommissioning', lessons: ['LES-117'], direct: 'Revoke the device identity in the registry, wipe local secrets, and factory-reset stored data. A discarded device should not remain a valid fleet member.', simple: 'When a device leaves service, turn off its keys and erase the secrets it still holds.', technical: 'OTA and provisioning records should show the retired state. A resold device must not keep Wi-Fi passwords or private keys. Physical destruction may be required for high-value keys.', example: 'A returned gateway is revoked so its certificate can no longer publish.', interview: 'What happens if only the cloud record is deleted?', tradeoff: 'A full wipe takes process and prevents leftover access.', avoid: 'the device never held credentials', growth: 'retired devices remain an impersonation risk.' }),
  embQuestion('security', { id: 'sec-0082', slug: 'threat-model-before-controls', title: 'A Device Threat Model Names Assets Before Controls', prompt: 'What should an embedded threat model name before choosing secure boot or TLS?', difficulty: 'expert', questionType: 'architecture', topic: 'Threat modeling', subtopic: 'Device assets', lessons: ['LES-114'], direct: 'Name the assets, attackers, entry points, and trust boundaries. Then choose controls that match those risks. LES-114 already teaches STRIDE and trust boundaries.', simple: 'First say what must be protected and who might attack it. Then pick the locks.', technical: 'Assets can include firmware, keys, telemetry, and actuator safety. Attackers may have network access, physical access, or a malicious update. Controls that ignore physical access are incomplete for a handheld device. This is defensive analysis.', example: 'A smart lock model includes local BLE, cloud commands, debug, and a stolen device.', interview: 'Name two trust boundaries on a connected lock.', tradeoff: 'A written model takes time and prevents decorative security.', avoid: 'the exercise is only a vocabulary quiz with no design', growth: 'unmodeled physical access bypasses a network-only design.' }),
];

export const EMB_SRE_QUESTIONS: QBankQuestion[] = [
  embQuestion('sre', { id: 'sre-0043', slug: 'battery-life-capacity-over-current', title: 'Ideal Battery Life Is Capacity Divided by Average Current', prompt: 'A 2000 mAh cell powers a 10 mA load. What is the ideal life, and what does that number leave out?', difficulty: 'beginner', questionType: 'mathematical', topic: 'Power management', subtopic: 'Battery life', lessons: ['LES-001'], direct: 'Ideal life is 2000 / 10 = 200 hours. Real life is shorter because of derating, temperature, cutoff voltage, and radio spikes.', simple: 'Divide the battery size by the average current. The real device will usually last less than that ideal number.', technical: 'Duty cycling changes average current. Sleep current can dominate a rare-sample node. The battery laboratory uses learner-supplied currents and is not a measured discharge.', example: 'A remote sensor at 10 mA average has 200 ideal hours, or 160 hours with a 0.8 derate.', interview: 'Why is peak current the wrong divisor?', tradeoff: 'A simple estimate is useful and incomplete.', avoid: 'the product is mains powered', growth: 'an ideal number shipped as a warranty claim fails in the field.' }),
  embQuestion('sre', { id: 'sre-0044', slug: 'watchdog-kick-from-control-loop', title: 'A Watchdog Kick Must Come From the Monitored Loop', prompt: 'Why is kicking the watchdog from a timer ISR a reliability bug?', difficulty: 'intermediate', questionType: 'troubleshooting', topic: 'Reliability', subtopic: 'Watchdog', lessons: ['LES-036', 'LES-110'], direct: 'The timer ISR can keep running after the control loop hangs. The watchdog then never resets, and the product stays failed.', simple: 'The check-in must prove the real work is alive. A separate timer can keep checking in after the work has died.', technical: 'The timeout must be longer than the worst healthy loop time and shorter than the hazard window. After reset, outputs need a safe state. LES-110 availability ideas apply, but a device reset is not a cloud SLO.', example: 'A heater loop hangs while the 10 ms ISR still kicks the watchdog.', interview: 'Where should the kick live?', tradeoff: 'A strict kick policy recovers hangs and can false-reset a slow path.', avoid: 'the watchdog is unused by design and another supervisor exists', growth: 'a false sense of health leaves a hazard active.' }),
  embQuestion('sre', { id: 'sre-0045', slug: 'fail-safe-actuator-state', title: 'A Sensor Fault Must Move Actuators to a Safe State', prompt: 'An irrigation moisture sensor reads out of range. What should the valve do?', difficulty: 'beginner', questionType: 'scenario_based', topic: 'Fail-safe design', subtopic: 'Sensor failure', lessons: ['LES-038'], direct: 'The valve should move to the documented safe state, usually closed, and the firmware should record the fault. It should not keep watering from the last good sample forever.', simple: 'If the sensor cannot be trusted, stop the risky action and report the problem.', technical: 'Fail-safe is product specific. A heater usually turns off. A lock policy may differ. Hysteresis does not replace fault handling. Educational examples are not a certified safety case.', example: 'Out-of-range moisture closes the valve and stores a fault code.', interview: 'Why is the last good sample not always safe?', tradeoff: 'A safe stop can interrupt service and prevent a hazard.', avoid: 'the sensor fault is already masked by a redundant trusted sensor and a stated policy', growth: 'acting on a bad sensor floods a field or overheats a load.' }),
  embQuestion('sre', { id: 'sre-0046', slug: 'canary-firmware-rollout', title: 'A Firmware Fleet Rollout Needs a Canary and a Halt Rule', prompt: 'Why should an OTA update not go to every device at once?', difficulty: 'intermediate', questionType: 'technical_explanation', topic: 'Fleet operations', subtopic: 'Canary rollout', lessons: ['LES-110'], direct: 'A canary group reveals boot loops, reconnect storms, or sensor regressions before the whole fleet is exposed. A halt rule stops the rollout when telemetry crosses a threshold.', simple: 'Update a small group first. If they fail, do not update everyone else.', technical: 'Rollback and A/B partitions help a single device. Fleet telemetry shows whether the release is healthy. LES-110 error budgets are a related operations idea. A teaching rollout is not a live deploy.', example: 'One percent of gateways take the new image. A rise in watchdog resets stops the wave.', interview: 'What telemetry should halt a rollout?', tradeoff: 'Canaries slow delivery and limit blast radius.', avoid: 'the fleet has one lab device', growth: 'a bad image becomes a fleet outage.' }),
  embQuestion('sre', { id: 'sre-0047', slug: 'mtbf-mttr-availability', title: 'Simple Availability Uses MTBF and MTTR', prompt: 'If MTBF is 900 hours and MTTR is 100 hours, what availability does the simple model give?', difficulty: 'advanced', questionType: 'mathematical', topic: 'Reliability metrics', subtopic: 'Availability', lessons: ['LES-110'], direct: 'Availability = MTBF / (MTBF + MTTR) = 900 / 1000 = 0.9. This is a teaching model, not a certified reliability analysis.', simple: 'If the device is healthy for 900 hours and down for 100, it is available 90 percent of that cycle.', technical: 'MTBF assumes a stated failure definition. Repair time includes detection and restore. LES-110 covers availability vocabulary. Embedded devices also have safe-state requirements that availability math does not capture.', example: 'A gateway with faster remote recovery raises availability by cutting MTTR.', interview: 'Write the simple availability formula.', tradeoff: 'The formula is easy and hides failure modes.', avoid: 'the question asks for a safety integrity claim', growth: 'a single availability number can hide a hazardous failure.' }),
  embQuestion('sre', { id: 'sre-0048', slug: 'brownout-safe-outputs', title: 'A Brownout Reset Needs a Safe Output State', prompt: 'The supply sags and the MCU resets. What must firmware do on the next boot?', difficulty: 'expert', questionType: 'scenario_based', topic: 'Power failure', subtopic: 'Brownout', lessons: ['LES-001', 'LES-110'], direct: 'Read the reset cause, drive actuators to the safe state, restore only durable state, and avoid assuming that RAM survived.', simple: 'After a power dip, start from a known safe condition. Do not trust leftover memory.', technical: 'A brownout detector resets before the CPU misbehaves. Outputs can glitch during the sag, so hardware defaults matter. Persistent logs help the next diagnosis. The recovery laboratory models a brownout flag and does not cut power to a board.', example: 'After brownout, a valve driver starts closed and a retained fault counter increments.', interview: 'Why is RAM not trusted after brownout?', tradeoff: 'Safe defaults delay resume and prevent a hazardous restart.', avoid: 'the hardware already forces safe outputs and the product has no actuator', growth: 'a restart that resumes mid-cycle can repeat a dangerous action.' }),
];

export const EMB_DS_QUESTIONS: QBankQuestion[] = [
  embQuestion('distributed-systems', { id: 'ds-0069', slug: 'device-registry-for-fleets', title: 'A Device Registry Tracks Fleet Membership and Credentials', prompt: 'Why does a fleet of thousands of devices need a registry rather than a static list in each gateway?', difficulty: 'intermediate', questionType: 'architecture', topic: 'IoT fleets', subtopic: 'Registry', lessons: ['LES-067', 'LES-117'], direct: 'A registry records identity, credentials, firmware version, and revocation. Gateways and cloud services can then accept or reject a device from one source of truth.', simple: 'Someone must know which devices belong to the fleet and which keys are still valid.', technical: 'Provisioning writes the first record. Revocation must reach brokers and APIs. A static gateway list cannot scale or revoke quickly. This is a design answer, not a live fleet.', example: 'A stolen device is marked revoked and the broker refuses its certificate.', interview: 'What fields belong in a device record?', tradeoff: 'A registry is another service and enables fleet control.', avoid: 'the product has one local device and no cloud', growth: 'without a registry, stolen devices stay trusted.' }),
  embQuestion('distributed-systems', { id: 'ds-0070', slug: 'idempotent-iot-commands', title: 'IoT Commands Need Idempotent Handling Across Retries', prompt: 'A cloud command is retried after a gateway timeout. How should the device treat the second copy?', difficulty: 'advanced', questionType: 'technical_explanation', topic: 'IoT messaging', subtopic: 'Idempotency', lessons: ['LES-067'], direct: 'The device should recognize the command id or sequence and apply the action once. A timeout does not prove the first copy failed.', simple: 'If the same order arrives twice, do the work once.', technical: 'At-least-once delivery is common. Toggle commands are unsafe under retry. Store the last applied id in durable memory if reboot can happen between copies. Idempotency is a curriculum glossary idea that applies to devices too.', example: 'Command 184 sets the valve closed. A duplicate 184 is acknowledged and ignored.', interview: 'Why is a timeout not a failure proof?', tradeoff: 'Idempotency needs durable ids and prevents double actuation.', avoid: 'the action has no side effect', growth: 'retries without idempotency double-fire actuators.' }),
  embQuestion('distributed-systems', { id: 'ds-0071', slug: 'edge-keeps-control-when-cloud-fails', title: 'Local Control Must Continue When the Cloud Is Unreachable', prompt: 'A factory gateway loses its cloud link. Which decisions should stay on the edge?', difficulty: 'advanced', questionType: 'architecture', topic: 'Edge computing', subtopic: 'Offline control', lessons: ['LES-036', 'LES-067'], direct: 'Safety interlocks, local thresholds, and actuator decisions with tight deadlines should stay local. Fleet analytics and long-term storage can wait.', simple: 'The machine should keep itself safe even if the internet is down.', technical: 'Edge processing reduces latency and keeps some data local. Cloud processing can use larger models. A safety path that exists only in the cloud fails open or closed in an uncontrolled way. Educational content is not a certified safety design.', example: 'A vibration trip stops a motor locally and queues an alert for later upload.', interview: 'What should not depend on the cloud?', tradeoff: 'Local control is more reliable and harder to update centrally.', avoid: 'the device is a dashboard with no actuator', growth: 'cloud-only control fails during an outage.' }),
  embQuestion('distributed-systems', { id: 'ds-0072', slug: 'digital-twin-is-not-the-device', title: 'A Digital Twin Is a Model, Not the Device', prompt: 'What is a digital twin in an IoT fleet, and what must it not be confused with?', difficulty: 'expert', questionType: 'technical_explanation', topic: 'IoT architecture', subtopic: 'Digital twins', lessons: ['LES-067'], direct: 'A digital twin is a cloud or gateway model of device state. It can lag, miss events, or be stale. It is not the device and must not be treated as a live sensor read.', simple: 'The twin is a copy of what the system last believed. The real device can already be in a different state.', technical: 'Twins help operators and analytics. Commands should still reach the device and be acknowledged. Offline devices make twins stale. A teaching diagram is not a live twin platform.', example: 'A dashboard shows a valve closed because the last telemetry said so. The device may have lost power after that message.', interview: 'Why can a twin disagree with the device?', tradeoff: 'Twins improve visibility and can mislead if freshness is hidden.', avoid: 'the product has no remote model', growth: 'operators act on a stale twin.' }),
];
`;

// Fix the accidental broken first replacement if any
if (qbank.includes("embQuestion('cs-0057' and")) {
  throw new Error('QBank generator produced a syntax error');
}

writeFileSync(join(root, 'src/data/qbank/embedded-engineering-items.ts'), qbank);

const cases = `import type { CaseDomain, EngineeringCaseStudy } from '@/domain/engineering-case';

function embCase(input: {
  id: string;
  title: string;
  shortDescription: string;
  difficulty: EngineeringCaseStudy['difficulty'];
  domain: CaseDomain;
  architectureType: string;
  problem: string;
  components: Array<{ name: string; responsibility: string }>;
  decisionTitle: string;
  chosenApproach: string;
  failureTitle: string;
  failureWhat: string;
  failureResponse: string;
  followUp: string;
  lessons: string[];
  paths: string[];
  glossary: string[];
  security: string;
  performance: string;
  testing: string;
  scaling: string[];
  lessonLearned: string;
  context: string;
  constraints: string[];
  investigation: string;
  implementation: string;
  alternative: string;
  foundations: string;
  derivation: string;
}): EngineeringCaseStudy {
  return {
    id: input.id,
    title: input.title,
    shortDescription: input.shortDescription,
    domain: input.domain,
    difficulty: input.difficulty,
    learningObjectives: [
      'Separate this hypothetical embedded scenario from any named company design.',
      'Name the hardware constraint, the firmware responsibility, and the remaining limitation.',
      'State which result was simulated and which claim would need a real board.',
    ],
    prerequisites: input.lessons.slice(0, 2),
    estimatedReadingMinutes: 18,
    technicalConcepts: ['Firmware responsibility', 'Hardware constraint', 'Failure recovery'],
    architectureComponents: input.components.map((item) => item.name),
    relatedLessonIds: input.lessons,
    relatedPathIds: input.paths,
    glossaryTerms: input.glossary,
    practiceLabIds: [],
    followUpCaseIds: [input.followUp],
    publicationStatus: 'published',
    evidenceClass: 'hypothetical_scenario',
    architectureType: input.architectureType,
    studySequence: [
      \`Read \${input.lessons.join(' and ')}.\`,
      'Study this hypothetical embedded scenario.',
      'Complete the embedded challenge.',
      'Open the embedded laboratories and trace the related model.',
    ],
    problemBackground: {
      system: 'A hypothetical teaching system, not a named company architecture.',
      purpose: input.context,
      users: 'Engineers connecting firmware constraints to device and fleet design.',
      problem: input.problem,
      whyInteresting: input.investigation,
    },
    requirements: {
      functional: ['Keep the declared device rule.', 'Reject an unsafe shortcut.', 'Record the constraint and the recovery path.', input.implementation],
      nonFunctional: ['Label educational assumptions.', 'Do not invent production measurements.', ...input.constraints],
      performance: [input.performance, 'Do not treat this case as a measured SLA or a hardware benchmark.'],
      availability: ['A failed check should fail visibly and move actuators to a safe state when the product requires it.'],
      security: [input.security, 'Do not access a real device, network, or industrial system from this case.'],
      data: ['The teaching model keeps only the documented subset state.'],
      operational: [input.testing, 'Troubleshooting uses labeled simulations. This case does not inspect a production fleet.'],
    },
    claims: [
      { statement: 'This case is a hypothetical engineering scenario created for teaching.', kind: 'hypothetical_example', sourceIds: [] },
      { statement: 'A teaching simulation is not by itself a flashed board or a hardware measurement.', kind: 'engineering_interpretation', sourceIds: [] },
      { statement: 'The identifiers and numbers in this case are educational assumptions, not measurements from a live system.', kind: 'educational_assumption', sourceIds: [] },
    ],
    architecture: {
      components: input.components,
      dataFlow: ['Name the hardware constraint.', 'Place the firmware responsibility.', 'Apply the recovery or security rule.', 'Name the remaining limitation.'],
      communication: ['Teaching notes, labeled buses, and local decision records.'],
      storage: ['Synthetic records and firmware notes for the teaching design.'],
      externalDependencies: ['A real product would use a board and measured data. This case does not collect them.'],
      failureBoundaries: ['A laboratory result is not a flashed image.', 'A simulated sensor value is not a physical reading.'],
    },
    diagrams: [
      {
        id: \`\${input.id}-flow\`,
        kind: 'flowchart',
        title: input.title,
        caption: 'Hypothetical embedded flow for teaching.',
        explanation: 'The constraint is named, the firmware rule is applied, and the remaining limitation is recorded.',
        items: input.components.map((item) => ({ label: item.name, detail: item.responsibility, tone: 'default' as const })),
      },
    ],
    decisions: [
      {
        id: \`\${input.id}:emb-choice\`,
        title: input.decisionTitle,
        context: input.context,
        problem: input.problem,
        constraints: input.constraints,
        alternatives: [
          { name: input.alternative, summary: 'This shortcut is faster to write and leaves the named device failure in place.' },
          { name: input.decisionTitle, summary: input.chosenApproach },
        ],
        chosenApproach: input.chosenApproach,
        reasoning: \`\${input.foundations} \${input.derivation} \${input.investigation}\`,
        tradeoffs: ['A stated constraint takes more writing and prevents an unsupported claim.', 'A shortcut can ship sooner and hide the real failure.'],
        risks: ['A later change can still skip the same check or treat a simulation as a measurement.'],
        consequences: [input.implementation, 'Reviewers inspect the constraint and the recovery path, not only the happy result.'],
        reconsiderWhen: ['The product has no need for the named embedded constraint.'],
      },
    ],
    scalingChallenges: input.scaling,
    failureScenarios: [
      { title: input.failureTitle, whatHappens: input.failureWhat, architectureResponse: input.failureResponse, remainingVulnerability: 'A later change can still skip the same firmware check.' },
      { title: 'Teaching result treated as a measurement', whatHappens: 'An educational simulation is copied into a production claim.', architectureResponse: 'The case labels assumptions separately from measurements.', remainingVulnerability: 'A real board still needs a real investigation.' },
    ],
    lessons: {
      important: [input.lessonLearned, 'Separate a teaching model from a real device.', 'Keep this case hypothetical.'],
      misconceptions: ['A laboratory result is a hardware benchmark.', 'A simulated sensor value is a physical reading.'],
      tradeoffs: ['Stronger firmware checks slow a shortcut and prevent a wrong claim.'],
      recommendations: ['Use the embedded laboratories.', 'Label simulations.', 'Do not treat this case as certification or regulatory approval.'],
      relatedConcepts: ['Firmware responsibility', 'Hardware constraint', 'Failure recovery'],
      furtherQuestions: ['Which constraint does the design use?', 'What remains untested without a real board?'],
    },
    challenges: [
      {
        id: \`\${input.id}:emb-review\`,
        title: input.decisionTitle,
        kind: 'architecture_decision',
        prompt: 'Choose how this hypothetical system should handle the named embedded constraint.',
        requirements: ['Name the constraint.', 'Write the firmware rule.', 'State remaining limitation.'],
        alternatives: ['Ship the shortcut.', 'Keep the constraint and record the decision.'],
        evaluationCriteria: ['The answer names a testable firmware rule.', 'The answer stays hypothetical.'],
        referenceDiscussion: 'Name the constraint, reject the unsafe shortcut, and keep the scenario hypothetical.',
      },
    ],
    assessmentQuestions: [
      { id: \`\${input.id}:q1\`, question: 'What should an engineer inspect first in this case?', options: ['Only the happy-path output', input.decisionTitle], correctIndex: 1, explanation: input.lessonLearned },
      { id: \`\${input.id}:q2\`, question: 'Why is this case labeled hypothetical?', options: ['It copies a confidential company design', 'It is a teaching scenario and not a documented company architecture'], correctIndex: 1, explanation: 'The case must stay separate from named production infrastructure.' },
    ],
    sources: [],
  };
}

export const EMBEDDED_ENGINEERING_CASES: EngineeringCaseStudy[] = [
  embCase({
    id: 'ecs-emb-automotive-hypothetical',
    title: 'Hypothetical: an automotive control unit misses a deadline because the ISR is too long',
    shortDescription: 'A hypothetical electronic control unit parses a full CAN payload inside the receive ISR and then misses the next control deadline.',
    difficulty: 'advanced',
    domain: 'Reliability engineering',
    architectureType: 'Automotive ECU firmware',
    problem: 'The control task misses its period whenever a burst of CAN frames arrives.',
    components: [{ name: 'CAN ISR', responsibility: 'Copy the frame and return quickly.' }, { name: 'Frame queue', responsibility: 'Hold frames for the control task.' }, { name: 'Control task', responsibility: 'Parse frames and run the periodic control step.' }],
    decisionTitle: 'Keep the CAN ISR short and parse frames in the control task',
    chosenApproach: 'The ISR copies the frame into a bounded queue. Parsing and control stay in the periodic task with a deadline budget.',
    failureTitle: 'The ISR parses every frame and the control task misses its deadline',
    failureWhat: 'A burst of frames extends interrupt time until the control step starts late.',
    failureResponse: 'The ISR only queues the frame. The task parses later and records a queue overflow if the burst is too large.',
    followUp: 'ecs-emb-agriculture-hypothetical',
    lessons: ['LES-011', 'LES-036'],
    paths: ['path-emb-realtime', 'path-emb-mcu'],
    glossary: ['Latency', 'Concurrency'],
    security: 'Do not connect this case to a real vehicle network.',
    performance: 'ISR time must stay a small fraction of the control period. That claim is a budget, not a measured vehicle timing.',
    testing: 'Replay a teaching burst and check that the ISR stays short. Do not invent a vehicle timing trace.',
    scaling: ['A higher frame rate fills the queue faster.', 'A longer parse belongs outside the ISR.', 'A full queue needs a documented drop or fault policy.'],
    lessonLearned: 'A long ISR can turn a communication burst into a missed control deadline.',
    context: 'A hypothetical body-control unit receives CAN frames and also runs a 10 ms control step.',
    constraints: ['No real vehicle bus is used.', 'Timing numbers are teaching budgets.'],
    investigation: 'The missed deadline appears only when the bus is busy, which points at ISR work rather than the control formula.',
    implementation: 'Move parsing out of the ISR and size the queue for the accepted burst.',
    alternative: 'Leave parsing in the ISR because the average frame is small',
    foundations: 'LES-011 separates interrupt work from later processing.',
    derivation: 'If the ISR takes longer than the remaining slack, the periodic task starts late.',
  }),
  embCase({
    id: 'ecs-emb-agriculture-hypothetical',
    title: 'Hypothetical: an irrigation controller chatters because the moisture threshold has no hysteresis',
    shortDescription: 'A hypothetical irrigation node opens and closes a valve on every noisy sample around one threshold.',
    difficulty: 'beginner',
    domain: 'Reliability engineering',
    architectureType: 'Irrigation control loop',
    problem: 'The pump relay chatters when soil moisture sits near 30 percent.',
    components: [{ name: 'Moisture sensor', responsibility: 'Provide a teaching sample.' }, { name: 'Hysteresis controller', responsibility: 'Use separate on and off thresholds.' }, { name: 'Valve driver', responsibility: 'Drive the relay and fail closed on sensor fault.' }],
    decisionTitle: 'Use hysteresis and a sensor-fault safe state',
    chosenApproach: 'Open the valve below the dry threshold and close it above the wet threshold. Close the valve if the sensor is out of range.',
    failureTitle: 'One threshold makes the relay chatter',
    failureWhat: 'Noise around 30 percent toggles the valve every sample.',
    failureResponse: 'Separate thresholds stop the chatter. An out-of-range sample closes the valve.',
    followUp: 'ecs-emb-industrial-hypothetical',
    lessons: ['LES-001', 'LES-011'],
    paths: ['path-emb-foundations', 'path-emb-mcu'],
    glossary: ['Fault tolerance', 'Observability'],
    security: 'Do not connect this case to a real pump or field controller.',
    performance: 'The sample interval must be longer than relay bounce and shorter than soil change. That is a design budget.',
    testing: 'Feed noisy teaching samples around the threshold and confirm the valve does not chatter.',
    scaling: ['More zones need independent thresholds.', 'A stuck sensor must not water forever.', 'Manual override must still respect the safe state.'],
    lessonLearned: 'A single noisy threshold is not a control policy.',
    context: 'A hypothetical field node waters when soil moisture is low.',
    constraints: ['No physical sensor is read.', 'Relay safety is a teaching requirement.'],
    investigation: 'The chatter follows the raw samples, not a real soil change.',
    implementation: 'Add hysteresis and a fault path that fails closed.',
    alternative: 'Keep one threshold and sample faster',
    foundations: 'A control loop needs a stable decision rule.',
    derivation: 'If on and off thresholds differ, noise smaller than the gap does not toggle the output.',
  }),
  embCase({
    id: 'ecs-emb-industrial-hypothetical',
    title: 'Hypothetical: an industrial monitor sends every raw sample to the cloud and loses local trips',
    shortDescription: 'A hypothetical motor monitor depends on a cloud rule for a vibration trip and misses the trip during a link outage.',
    difficulty: 'advanced',
    domain: 'Reliability engineering',
    architectureType: 'Industrial edge monitor',
    problem: 'The motor continues after a vibration spike because the cloud rule is unreachable.',
    components: [{ name: 'Vibration sensor', responsibility: 'Provide teaching samples.' }, { name: 'Local trip logic', responsibility: 'Stop or alarm when the local threshold is crossed.' }, { name: 'Gateway uplink', responsibility: 'Send summaries and alerts when the link is up.' }],
    decisionTitle: 'Keep the trip local and upload summaries later',
    chosenApproach: 'The edge node evaluates the threshold locally, stores the event, and forwards it when the link returns.',
    failureTitle: 'The cloud rule is the only trip path',
    failureWhat: 'A link outage leaves the motor running through a local spike.',
    failureResponse: 'The local trip fires without the cloud. The alert is stored and forwarded later.',
    followUp: 'ecs-emb-wearable-hypothetical',
    lessons: ['LES-036', 'LES-067'],
    paths: ['path-emb-edge', 'path-emb-iot'],
    glossary: ['Availability', 'Backpressure'],
    security: 'Do not connect this case to a real plant network.',
    performance: 'The local trip deadline is a teaching budget. This case is not a certified safety system.',
    testing: 'Disconnect the teaching uplink and confirm the local trip still fires.',
    scaling: ['More motors need local budgets.', 'A full event buffer needs a policy.', 'Raw sample upload can saturate the link.'],
    lessonLearned: 'A safety-related trip should not depend only on a remote cloud rule.',
    context: 'A hypothetical plant monitor watches motor vibration.',
    constraints: ['No real PLC or SCADA system is contacted.', 'This is not regulatory approval.'],
    investigation: 'The missed trip coincides with the uplink outage.',
    implementation: 'Evaluate the threshold on the edge and store the event.',
    alternative: 'Send every sample to the cloud and wait for the rule',
    foundations: 'Edge computing keeps time-critical decisions near the machine.',
    derivation: 'If the link delay or outage exceeds the trip deadline, the cloud path cannot meet that deadline.',
  }),
  embCase({
    id: 'ecs-emb-wearable-hypothetical',
    title: 'Hypothetical: a wearable drains its battery because the radio stays associated',
    shortDescription: 'A hypothetical wearable keeps Wi-Fi associated between rare heart-rate uploads and empties the battery in a day.',
    difficulty: 'intermediate',
    domain: 'Performance engineering',
    architectureType: 'Battery wearable',
    problem: 'The product goal is multi-day life, but the radio never sleeps.',
    components: [{ name: 'Sensor sampler', responsibility: 'Sample at the stated interval.' }, { name: 'Radio duty cycle', responsibility: 'Associate only for the upload window.' }, { name: 'Battery budget', responsibility: 'Estimate life from average current.' }],
    decisionTitle: 'Duty-cycle the radio and budget average current',
    chosenApproach: 'Sample locally, sleep the radio, and upload on a schedule or a threshold. Estimate life from average current and a derate.',
    failureTitle: 'The radio stays associated',
    failureWhat: 'Idle radio current dominates the battery budget.',
    failureResponse: 'The radio wakes for the upload and then sleeps. The budget uses average current.',
    followUp: 'ecs-emb-smarthome-hypothetical',
    lessons: ['LES-001', 'LES-067'],
    paths: ['path-emb-edge', 'path-emb-foundations'],
    glossary: ['Latency', 'Throughput'],
    security: 'Do not pair this case with a real wearable or capture radio traffic.',
    performance: 'Battery hours are a teaching estimate, not a measured discharge.',
    testing: 'Compute average current for the duty cycle and compare it with the always-on radio current.',
    scaling: ['More frequent uploads raise average current.', 'A failed upload needs a retry budget.', 'Sleep current sets the floor.'],
    lessonLearned: 'Radio duty cycle often dominates wearable battery life.',
    context: 'A hypothetical wearable samples heart rate and uploads summaries.',
    constraints: ['No physical battery is measured.', 'Currents are teaching inputs.'],
    investigation: 'The drain follows radio on-time, not sample count.',
    implementation: 'Sleep the radio between uploads and record the average-current budget.',
    alternative: 'Keep Wi-Fi associated so the dashboard is always live',
    foundations: 'Battery life depends on average current, not peak current alone.',
    derivation: 'Ideal hours equal capacity divided by average current, then derated.',
  }),
  embCase({
    id: 'ecs-emb-smarthome-hypothetical',
    title: 'Hypothetical: a smart home hub toggles a lock twice because a QoS 1 command is retried',
    shortDescription: 'A hypothetical hub sends a toggle command at MQTT QoS 1. A retry unlocks and then relocks the door.',
    difficulty: 'intermediate',
    domain: 'Security engineering',
    architectureType: 'Smart home command path',
    problem: 'A timeout causes the hub to retry a toggle command, and the lock changes state twice.',
    components: [{ name: 'Hub publisher', responsibility: 'Send a set-state command with an id.' }, { name: 'MQTT broker', responsibility: 'Deliver at least once at QoS 1.' }, { name: 'Lock firmware', responsibility: 'Apply each command id once.' }],
    decisionTitle: 'Send a set-state command and apply each command id once',
    chosenApproach: 'The command says set locked or set unlocked. The lock stores the last applied id and ignores a duplicate.',
    failureTitle: 'A toggle command plus retry changes the lock twice',
    failureWhat: 'The first command unlocks. The retry locks again, or the reverse.',
    failureResponse: 'The lock applies the id once and acknowledges the duplicate.',
    followUp: 'ecs-emb-battery-sensor-hypothetical',
    lessons: ['LES-067', 'LES-117'],
    paths: ['path-emb-iot', 'path-emb-security'],
    glossary: ['Idempotency', 'Serialization'],
    security: 'Use a teaching lock only. Do not send commands to a real lock.',
    performance: 'Retry delay is a protocol choice. The duplicate risk remains until the handler is idempotent.',
    testing: 'Deliver the same command id twice and confirm the lock state changes once.',
    scaling: ['More devices need unique command ids.', 'A reboot must not forget the last applied id if retries can follow.', 'Retain must not store a command.'],
    lessonLearned: 'At-least-once delivery needs an idempotent actuator command.',
    context: 'A hypothetical home hub controls a lock over MQTT.',
    constraints: ['No real broker or lock is used.', 'QoS behavior is a teaching model.'],
    investigation: 'The double toggle follows the retry, not a second user action.',
    implementation: 'Replace toggle with set-state and remember the command id.',
    alternative: 'Keep toggle and hope the retry never happens',
    foundations: 'QoS 1 is at least once.',
    derivation: 'If the handler is not idempotent, a duplicate delivery repeats the side effect.',
  }),
  embCase({
    id: 'ecs-emb-battery-sensor-hypothetical',
    title: 'Hypothetical: a remote sensor writes EEPROM every sample and wears the memory out',
    shortDescription: 'A hypothetical battery sensor stores every reading in EEPROM and exhausts the write endurance.',
    difficulty: 'intermediate',
    domain: 'Performance engineering',
    architectureType: 'Low-power remote sensor',
    problem: 'The node samples every minute and writes EEPROM every time.',
    components: [{ name: 'Sample buffer', responsibility: 'Hold recent readings in SRAM.' }, { name: 'Wear-aware store', responsibility: 'Write flash or EEPROM only when the policy requires it.' }, { name: 'Radio', responsibility: 'Upload a batch and then sleep.' }],
    decisionTitle: 'Buffer in SRAM and write non-volatile memory only in batches',
    chosenApproach: 'Keep the live buffer in SRAM. Persist a batch or a fault record. Do not write EEPROM on every sample.',
    failureTitle: 'Every sample writes EEPROM',
    failureWhat: 'The write count approaches the endurance limit long before the battery budget ends.',
    failureResponse: 'The node batches writes and records only durable events.',
    followUp: 'ecs-emb-edge-gateway-hypothetical',
    lessons: ['LES-001', 'LES-016'],
    paths: ['path-emb-firmware', 'path-emb-edge'],
    glossary: ['Durability', 'Caching'],
    security: 'Do not attach this case to a real field sensor.',
    performance: 'Write endurance is a datasheet limit. This case uses a teaching budget, not a measured wear test.',
    testing: 'Count teaching writes for a day of samples under both policies.',
    scaling: ['A shorter sample interval raises write count.', 'A power loss can lose the SRAM batch.', 'Flash wear leveling may be required for frequent logs.'],
    lessonLearned: 'Non-volatile memory has a write budget.',
    context: 'A hypothetical remote sensor logs temperature for later upload.',
    constraints: ['No physical EEPROM is written.', 'Endurance numbers are teaching assumptions unless a datasheet is cited.'],
    investigation: 'The failure is wear, not battery capacity.',
    implementation: 'Batch persistence and keep the live buffer in SRAM.',
    alternative: 'Write every sample so no reading is lost',
    foundations: 'EEPROM and flash wear out after many erase cycles.',
    derivation: 'Writes per day times days of life must stay inside the endurance budget.',
  }),
  embCase({
    id: 'ecs-emb-edge-gateway-hypothetical',
    title: 'Hypothetical: an industrial edge gateway runs Linux for a microsecond control loop',
    shortDescription: 'A hypothetical gateway puts a hard local interlock in a Linux user-space process and cannot bound the response time.',
    difficulty: 'advanced',
    domain: 'Performance engineering',
    architectureType: 'Industrial edge gateway',
    problem: 'The interlock sometimes responds late because the Linux process is scheduled with other services.',
    components: [{ name: 'MCU interlock', responsibility: 'Run the hard local trip with a bounded response.' }, { name: 'Linux gateway', responsibility: 'Host protocols, storage, and fleet uplink.' }, { name: 'Watchdog', responsibility: 'Reset a hung supervisor path.' }],
    decisionTitle: 'Keep the hard interlock on an MCU and use Linux for the gateway services',
    chosenApproach: 'The MCU owns the microsecond or tight millisecond trip. Linux handles OPC UA, storage, and uplink.',
    failureTitle: 'The interlock lives only in a Linux user-space process',
    failureWhat: 'Scheduling delay makes the trip late under load.',
    failureResponse: 'The MCU trip stays local. Linux receives the event afterward.',
    followUp: 'ecs-emb-energy-hypothetical',
    lessons: ['LES-011', 'LES-040'],
    paths: ['path-emb-edge', 'path-emb-realtime'],
    glossary: ['Latency', 'Fault tolerance'],
    security: 'Do not connect this case to a real industrial controller.',
    performance: 'Response-time numbers in this case are teaching budgets, not measurements.',
    testing: 'Show that the local trip path does not wait for the gateway process.',
    scaling: ['More gateway services increase Linux load.', 'The MCU budget stays independent.', 'A gateway reboot must not clear the MCU safe state.'],
    lessonLearned: 'A hard local interlock and a rich gateway are different jobs.',
    context: 'A hypothetical plant gateway supervises several machines.',
    constraints: ['No board is booted.', 'This is not a certified safety design.'],
    investigation: 'The late trip follows gateway load, not the sensor sample itself.',
    implementation: 'Move the trip to the MCU and keep Linux for supervision.',
    alternative: 'Keep the interlock in Linux because the SDK is familiar',
    foundations: 'MCU firmware and embedded Linux have different timing and resource profiles.',
    derivation: 'If the response bound cannot be shown on the Linux path, that path cannot own the hard trip.',
  }),
  embCase({
    id: 'ecs-emb-energy-hypothetical',
    title: 'Hypothetical: an energy monitor trusts a digital twin after the meter goes offline',
    shortDescription: 'A hypothetical dashboard keeps showing the last twin value as if the meter were still reporting.',
    difficulty: 'intermediate',
    domain: 'Cloud infrastructure',
    architectureType: 'Connected energy monitor',
    problem: 'Operators act on a stale twin after the meter loses its uplink.',
    components: [{ name: 'Meter firmware', responsibility: 'Sample energy and publish telemetry with a timestamp.' }, { name: 'Twin store', responsibility: 'Keep the last reported state and its freshness.' }, { name: 'Operator view', responsibility: 'Show stale state as stale.' }],
    decisionTitle: 'Show twin freshness and stop treating a stale twin as a live reading',
    chosenApproach: 'The twin stores the last value and the last-seen time. The view marks the meter offline after the freshness window.',
    failureTitle: 'The dashboard shows the last value as live',
    failureWhat: 'Operators believe the load is unchanged after the meter has gone silent.',
    failureResponse: 'The view marks the twin stale and does not present it as a current reading.',
    followUp: 'ecs-emb-telemetry-hypothetical',
    lessons: ['LES-067', 'LES-110'],
    paths: ['path-emb-iot', 'path-emb-edge'],
    glossary: ['Observability', 'Eventual consistency'],
    security: 'Do not query a real utility meter from this case.',
    performance: 'Freshness windows are product rules. This case does not measure a live fleet.',
    testing: 'Stop teaching telemetry and confirm the view marks the twin stale.',
    scaling: ['More meters need per-device last-seen times.', 'A delayed message can arrive out of order.', 'A twin is not a substitute for a command acknowledgement.'],
    lessonLearned: 'A digital twin is a model and can be stale.',
    context: 'A hypothetical energy monitor reports site load to a dashboard.',
    constraints: ['No live meter is contacted.', 'Twin state is a teaching model.'],
    investigation: 'The dashboard value stops changing because telemetry stopped, not because the load froze.',
    implementation: 'Record last-seen time and display staleness.',
    alternative: 'Keep showing the last value without a freshness mark',
    foundations: 'Remote state is delayed and incomplete.',
    derivation: 'If last-seen time is older than the freshness window, the twin is not a live reading.',
  }),
  embCase({
    id: 'ecs-emb-telemetry-hypothetical',
    title: 'Hypothetical: a remote telemetry node drops samples because the uplink queue is sized for the average rate',
    shortDescription: 'A hypothetical telemetry node uses a queue of length 2 and drops samples during a burst of 6.',
    difficulty: 'intermediate',
    domain: 'Backend architecture',
    architectureType: 'Remote telemetry queue',
    problem: 'Average traffic fits the queue, but a burst overflows it.',
    components: [{ name: 'Sampler', responsibility: 'Produce samples at the stated interval.' }, { name: 'Uplink queue', responsibility: 'Hold samples until the radio sends them.' }, { name: 'Drop policy', responsibility: 'Record overflow instead of silently losing the burst.' }],
    decisionTitle: 'Size the queue for the accepted burst and record overflow',
    chosenApproach: 'The queue holds the worst accepted burst. Overflow increments a counter and raises a fault if the product requires it.',
    failureTitle: 'The queue is sized for the average rate',
    failureWhat: 'A burst of 6 samples overflows a queue of 2 and the loss is silent.',
    failureResponse: 'The queue is resized for the burst, and overflow is counted.',
    followUp: 'ecs-emb-fleet-hypothetical',
    lessons: ['LES-036', 'LES-067'],
    paths: ['path-emb-realtime', 'path-emb-iot'],
    glossary: ['Backpressure', 'Throughput'],
    security: 'Use synthetic telemetry only.',
    performance: 'Queue depth is a teaching calculation, not a measured radio trace.',
    testing: 'Replay a burst larger than the old queue and confirm overflow is visible.',
    scaling: ['A slower uplink fills the queue faster.', 'A larger burst needs a larger queue or a drop policy.', 'Flash buffering has a wear cost.'],
    lessonLearned: 'Queue size follows the burst, not only the average rate.',
    context: 'A hypothetical remote node samples more quickly during an event.',
    constraints: ['No real radio is used.', 'Burst size is a teaching input.'],
    investigation: 'Loss appears only during the event burst.',
    implementation: 'Size the queue for the burst and count overflow.',
    alternative: 'Keep the small queue because average utilization is low',
    foundations: 'Average rate can hide a burst.',
    derivation: 'If burst size exceeds queue size plus the samples sent during the burst, some samples are lost.',
  }),
  embCase({
    id: 'ecs-emb-fleet-hypothetical',
    title: 'Hypothetical: a device fleet ships one shared credential and cannot revoke a stolen unit',
    shortDescription: 'A hypothetical fleet uses one password for every device. A stolen unit cannot be revoked without changing every device.',
    difficulty: 'advanced',
    domain: 'Security engineering',
    architectureType: 'IoT fleet identity',
    problem: 'A stolen device still authenticates because every unit shares the same secret.',
    components: [{ name: 'Unique device identity', responsibility: 'Hold a per-device credential.' }, { name: 'Registry', responsibility: 'Record membership and revocation.' }, { name: 'Broker check', responsibility: 'Reject a revoked identity.' }],
    decisionTitle: 'Give each device a unique identity and revoke that identity alone',
    chosenApproach: 'Provisioning installs a unique credential. The registry can revoke one device. The broker checks that record.',
    failureTitle: 'The fleet shares one credential',
    failureWhat: 'Revoking the stolen unit would lock out every healthy unit.',
    failureResponse: 'Each device has its own identity. Revocation affects only that device.',
    followUp: 'ecs-emb-automotive-hypothetical',
    lessons: ['LES-114', 'LES-117'],
    paths: ['path-emb-security', 'path-emb-iot'],
    glossary: ['Availability', 'Idempotency'],
    security: 'Do not attempt to access a real fleet, broker, or device.',
    performance: 'Revocation checks add a lookup. That cost is a design trade-off, not a measured latency.',
    testing: 'Revoke one teaching identity and confirm the others still authenticate.',
    scaling: ['A larger fleet needs automated provisioning.', 'Revocation must reach every broker.', 'A retired device needs a wipe as well as a revoke.'],
    lessonLearned: 'Fleet identity must be unique so one stolen device can be revoked.',
    context: 'A hypothetical fleet of environmental sensors authenticates to a broker.',
    constraints: ['No real credentials are issued.', 'This case stays defensive.'],
    investigation: 'The stolen unit still works because its secret is the fleet secret.',
    implementation: 'Provision unique identities and check revocation on connect.',
    alternative: 'Keep the shared secret and hope no device is stolen',
    foundations: 'Revocation needs a distinct identity.',
    derivation: 'If every device presents the same secret, the verifier cannot reject one device without rejecting all.',
  }),
];
`;

writeFileSync(join(root, 'src/data/engineering-cases/embedded-engineering.ts'), cases);

const studio = `import type { StudioCategory, StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface EmbStudioSpec {
  id: string;
  title: string;
  shortDescription: string;
  difficulty: StudioDifficulty;
  hours: number;
  folder: string;
  exportName: string;
  problem: string;
  caseId: string;
  skill: string;
  lessons: string[];
  phaseFocus: string[];
}

function buildProject(spec: EmbStudioSpec): StudioProject {
  const path = \`examples/studio-starters/\${spec.folder}\`;
  const category: StudioCategory = 'Computer architecture';
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category,
    projectType: 'simulation',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      \`Turn the \${spec.title.toLowerCase()} brief into a deterministic teaching model.\`,
      'Keep results labeled as local educational models.',
      'Reject invalid input without inventing a sensor read or a hardware benchmark.',
      'State that the starter does not flash firmware, read a physical sensor, communicate with a real device, run a real RTOS, or perform a hardware benchmark.',
    ],
    prerequisites: spec.lessons.slice(0, 2),
    requiredSkills: [spec.skill, 'Deterministic validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'A device model that prints a sample can still skip a fault path, a timing budget, or a security check.',
    educationalShortcuts: [
      'The starter keeps the teaching embedded model in one process. It does not flash firmware, read a physical sensor, communicate with a real device, run a real RTOS, or perform a hardware benchmark.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Publish a deterministic result for valid input.',
        'Reject invalid input.',
        'Keep a decision trace.',
        spec.problem,
      ],
      nonFunctional: [
        'The same input always publishes the same output.',
        'An invalid input is rejected.',
        'The published result stays deterministic and labeled as a local educational model.',
        'No physical device is claimed.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter flashed firmware or read a physical sensor.',
        'A valid input publishes.',
        'The README says this is not a physical device.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: \`A local \${spec.phaseFocus[0]} receives synthetic input, validates the firmware rule, and publishes a small result with a trace.\`,
      whyThisShape: 'An in-memory model is enough to teach the firmware rule without pretending a board is attached.',
      alternatives: [
        { name: 'Accept every input', limitation: 'Invalid input is published as if it were valid.' },
        { name: 'Talk to a real device from the course', limitation: 'The course would claim hardware access it does not have.' },
      ],
      dataFlow: ['Validate the input.', 'Apply the firmware rule.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [\`\${spec.exportName}() returns run and inspect helpers.\`, 'Valid input returns ok true.', 'Invalid input returns ok false.'],
      dataDesign: ['Teaching records keep the input, the result, and the trace.'],
      failureBoundaries: ['Invalid input is rejected.', 'A fault path must not invent a sensor value.'],
      security: ['Use synthetic input only.', 'Do not contact a real device or broker.'],
      scaling: ['Keep the teaching input bounded.', 'Do not claim a hardware benchmark.'],
      tradeoffs: ['In-memory state is easy to test and disappears when the process exits.', 'Unit test the valid path and the reject path.'],
    },
    phases: spec.phaseFocus.map((focus, index) =>
      phase(
        index + 1,
        \`\${spec.folder}-\${index + 1}\`,
        focus,
        [\`Complete the \${focus.toLowerCase()} step for \${spec.title}.\`],
        [
          \`Write the \${focus.toLowerCase()} behavior for \${spec.id}.\`,
          \`Keep the \${spec.folder} records synthetic and deterministic.\`,
          \`Record one invalid input that \${focus.toLowerCase()} must reject.\`,
        ],
        \`A \${focus.toLowerCase()} note or implementation for \${spec.title}.\`,
        index === 3 ? [\`\${path}/starter.mjs\`] : [\`docs/\${spec.folder}-\${index + 1}.md\`],
        [\`The \${focus.toLowerCase()} step has a named success and failure result.\`],
        [\`Skipping validation or evidence in \${spec.folder}.\`],
        [\`A reviewer can explain the \${focus.toLowerCase()} decision.\`],
      ),
    ),
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', \`The starter exports \${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not flash firmware, read a physical sensor, communicate with a real device, run a real RTOS, or perform a hardware benchmark.\`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: \`node --test \${path}/smoke.test.mjs\`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: \`node --test \${path}/acceptance.test.mjs\`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: \`node --test \${path}/acceptance.test.mjs\`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid input is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a physical device.',
      'Tests use synthetic input only.',
      'Which firmware rule was implemented?',
      'Which input was rejected?',
      'What does this starter not do?',
    ],
    extensions: [
      { id: 'ext-failure', title: 'Add a second failure case', whenUseful: 'The design needs a negative path.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one invalid example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['Which firmware rule was implemented?', 'Which input was rejected?', 'What does this starter not do?'],
    relatedLessonIds: spec.lessons,
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: EmbStudioSpec[] = [
  { id: 'stu-emb-env-monitor', title: 'Environmental Monitoring Device', shortDescription: 'Model temperature, humidity, and light sampling with filtering, storage, and a fault path.', difficulty: 'Beginner', hours: 16, folder: 'emb-env-monitor', exportName: 'createEmbEnvMonitor', problem: 'A teaching environmental node accepts an out-of-range temperature and publishes it as a real reading. Cover sensor selection, sample interval, filtering, SRAM budget, local storage, telemetry, power, and error handling. This is a software model, not a constructed device.', caseId: 'ecs-emb-battery-sensor-hypothetical', skill: 'Sensor sampling and filtering', lessons: ['LES-001', 'LES-011'], phaseFocus: ['Sensor contract', 'Sample rule', 'Filter rule', 'Core implementation', 'Out-of-range reject', 'Review and report'] },
  { id: 'stu-emb-irrigation', title: 'Smart Irrigation Controller', shortDescription: 'Model hysteresis, manual override, sensor fault, and power-loss recovery for a teaching irrigation controller.', difficulty: 'Beginner', hours: 16, folder: 'emb-irrigation', exportName: 'createEmbIrrigation', problem: 'A teaching irrigation controller uses one noisy threshold and chatters the valve. Cover moisture thresholds, hysteresis, relay safety, scheduling, manual override, sensor failure, and power interruption recovery. This is a software model, not a constructed controller.', caseId: 'ecs-emb-agriculture-hypothetical', skill: 'Hysteresis control', lessons: ['LES-001', 'LES-011'], phaseFocus: ['Moisture contract', 'Hysteresis rule', 'Fault rule', 'Core implementation', 'Out-of-range reject', 'Review and report'] },
  { id: 'stu-emb-rt-scheduler', title: 'Real-Time Task Scheduler', shortDescription: 'Schedule periodic teaching tasks, detect deadline misses, and reject an impossible execution time.', difficulty: 'Intermediate', hours: 20, folder: 'emb-rt-scheduler', exportName: 'createEmbRtScheduler', problem: 'A teaching scheduler ignores deadlines and reports success after a miss. Cover priorities, execution times, periods, preemption, timelines, and deadline miss detection. This is not a real RTOS.', caseId: 'ecs-emb-automotive-hypothetical', skill: 'Real-time scheduling', lessons: ['LES-036', 'LES-011'], phaseFocus: ['Task contract', 'Priority rule', 'Timeline rule', 'Core implementation', 'Deadline miss reject', 'Review and report'] },
  { id: 'stu-emb-secure-iot', title: 'Secure IoT Device', shortDescription: 'Model unique identity, provisioning, telemetry, signed updates, and revocation for a teaching device.', difficulty: 'Advanced', hours: 24, folder: 'emb-secure-iot', exportName: 'createEmbSecureIot', problem: 'A teaching device accepts a shared fleet secret and an unsigned update. Cover identity, provisioning, authentication, telemetry, secure updates, revocation, and failure recovery. Do not contact a real device or broker.', caseId: 'ecs-emb-fleet-hypothetical', skill: 'Device identity and revocation', lessons: ['LES-114', 'LES-117'], phaseFocus: ['Identity contract', 'Provision rule', 'Update rule', 'Core implementation', 'Revoked device reject', 'Review and report'] },
  { id: 'stu-emb-smart-home', title: 'Smart Home Device Network', shortDescription: 'Model sensors, actuators, a gateway, MQTT topics, discovery, automation, and offline behavior.', difficulty: 'Intermediate', hours: 20, folder: 'emb-smart-home', exportName: 'createEmbSmartHome', problem: 'A teaching home network toggles a lock on a retried command and has no offline rule. Cover discovery, MQTT topics, automation, monitoring, and idempotent commands. Do not connect to a real broker.', caseId: 'ecs-emb-smarthome-hypothetical', skill: 'Idempotent device commands', lessons: ['LES-067', 'LES-117'], phaseFocus: ['Topic contract', 'Discovery rule', 'Command rule', 'Core implementation', 'Duplicate command reject', 'Review and report'] },
  { id: 'stu-emb-industrial', title: 'Industrial Equipment Monitoring', shortDescription: 'Model local acquisition, a teaching CAN or Modbus sample, edge trip logic, and later telemetry.', difficulty: 'Advanced', hours: 24, folder: 'emb-industrial', exportName: 'createEmbIndustrial', problem: 'A teaching monitor waits for a cloud rule before a local trip. Cover sensor interfaces, CAN or Modbus teaching frames, acquisition, edge processing, fault detection, telemetry, alerting, and reliability. Do not connect to a plant.', caseId: 'ecs-emb-industrial-hypothetical', skill: 'Local industrial trip logic', lessons: ['LES-036', 'LES-067'], phaseFocus: ['Sample contract', 'Local trip rule', 'Uplink rule', 'Core implementation', 'Outage trip check', 'Review and report'] },
  { id: 'stu-emb-low-power', title: 'Low-Power Remote Sensor', shortDescription: 'Model sleep, wake, sampling, radio cost, battery estimate, buffering, and connectivity failure.', difficulty: 'Intermediate', hours: 18, folder: 'emb-low-power', exportName: 'createEmbLowPower', problem: 'A teaching remote sensor stays awake and writes non-volatile memory every sample. Cover sleep modes, wake scheduling, sampling, wireless cost, battery calculation, buffering, and connectivity failure. Battery numbers are estimates, not measurements.', caseId: 'ecs-emb-wearable-hypothetical', skill: 'Duty cycle and battery budget', lessons: ['LES-001', 'LES-067'], phaseFocus: ['Sleep contract', 'Wake rule', 'Battery rule', 'Core implementation', 'Zero current reject', 'Review and report'] },
  { id: 'stu-emb-ota-recovery', title: 'Firmware Update and Recovery System', shortDescription: 'Model signed packages, A/B partitions, interrupted updates, confirmation, and rollback.', difficulty: 'Expert', hours: 32, folder: 'emb-ota-recovery', exportName: 'createEmbOtaRecovery', problem: 'A teaching updater overwrites the only firmware copy and confirms the image before a health check. Cover versioning, signed packages, integrity, update states, A/B partitions, interrupted updates, rollback, and recovery. This does not flash a device.', caseId: 'ecs-emb-fleet-hypothetical', skill: 'OTA state machine', lessons: ['LES-114', 'LES-007'], phaseFocus: ['Package contract', 'Verify rule', 'Partition rule', 'Core implementation', 'Unsigned package reject', 'Review and report'] },
];

export const STUDIO_EMBEDDED_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
`;

writeFileSync(join(root, 'src/data/studio-projects/embedded-engineering.ts'), studio);

const starters = [
  ['emb-env-monitor', 'createEmbEnvMonitor', 'Environmental Monitoring Device'],
  ['emb-irrigation', 'createEmbIrrigation', 'Smart Irrigation Controller'],
  ['emb-rt-scheduler', 'createEmbRtScheduler', 'Real-Time Task Scheduler'],
  ['emb-secure-iot', 'createEmbSecureIot', 'Secure IoT Device'],
  ['emb-smart-home', 'createEmbSmartHome', 'Smart Home Device Network'],
  ['emb-industrial', 'createEmbIndustrial', 'Industrial Equipment Monitoring'],
  ['emb-low-power', 'createEmbLowPower', 'Low-Power Remote Sensor'],
  ['emb-ota-recovery', 'createEmbOtaRecovery', 'Firmware Update and Recovery System'],
];

for (const [folder, exportName, title] of starters) {
  const dir = join(root, 'examples/studio-starters', folder);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'starter.mjs'), `/** Educational starter. You implement ${exportName}. This is a single-process teaching model. It does not flash firmware, read a physical sensor, communicate with a real device, run a real RTOS, or perform a hardware benchmark. */
export function ${exportName}() {
  return {
    run() {
      throw new Error("NOT_IMPLEMENTED: run");
    },
    inspect() {
      throw new Error("NOT_IMPLEMENTED: inspect");
    },
  };
}
`);
  writeFileSync(join(dir, 'smoke.test.mjs'), `import assert from "node:assert/strict";
import test from "node:test";
import { ${exportName} } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = ${exportName}();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
`);
  writeFileSync(join(dir, 'acceptance.test.mjs'), `import assert from "node:assert/strict";
import test from "node:test";
import { ${exportName} } from "./starter.mjs";

test("publishes valid input", () => {
  const app = ${exportName}();
  const result = app.run({ id: "ok-1", valid: true });
  assert.equal(result.ok, true);
  assert.equal(result.id, "ok-1");
});

test("rejects invalid input", () => {
  const app = ${exportName}();
  const result = app.run({ id: "bad-1", valid: false });
  assert.equal(result.ok, false);
});

test("keeps a trace", () => {
  const app = ${exportName}();
  const result = app.run({ id: "ok-1", valid: true });
  assert.ok(Array.isArray(result.trace) && result.trace.length > 0);
});
`);
  writeFileSync(join(dir, 'README.md'), `# ${folder}

Educational starter for Design for Scale. Implement \`${exportName}\` so \`run\` and \`inspect\` validate input, publish a deterministic result, and keep a trace.

Project: ${title}

This is a single-process teaching model. It does not flash firmware, read a physical sensor, communicate with a real device, run a real RTOS, or perform a hardware benchmark. The Design for Scale web app does not execute this project code.
`);
}

console.log('Step 58 content files written.');
