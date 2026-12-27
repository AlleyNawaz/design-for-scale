import { useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DEFAULT_RMS_TASKS,
  EMB_CHALLENGES,
  EMB_COURSE_MODULES,
  EMB_JOURNEY,
  EMB_LABS,
  EMB_LESSON_LINKS,
  EMB_PATHS,
  EMBEDDED_ENGINEERING_SIMULATION_LABEL,
  adcConvert,
  analyzePerformance,
  batteryLife,
  canArbitrate,
  circularBuffer,
  debounceButton,
  edgeVersusCloud,
  exploreMcu,
  filterSensor,
  gpioTransfer,
  handleInterrupt,
  i2cAddress,
  iotPath,
  loadEmbeddedEngineeringProgress,
  logicPin,
  loraPlan,
  markEmbLab,
  masteryFromEmbeddedEngineering,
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
  saveEmbeddedEngineeringProgress,
  scheduleEdf,
  scheduleFixedPriority,
  secureBoot,
  spiTransfer,
  syncPrimitive,
  timerCount,
  uartFrame,
  type EmbLabId,
  type EmbLabResult,
  type EmbeddedEngineeringProgress,
} from '@/domain/embedded-engineering';

const SECTIONS = [
  'Learn',
  'MCU',
  'Analog',
  'Buses',
  'Time',
  'Realtime',
  'RTOS',
  'Memory',
  'Power',
  'IoT',
  'Security',
  'Reliability',
  'Paths',
  'Interview',
  'Sources',
] as const;

type Section = (typeof SECTIONS)[number];

function LabFrame({
  title,
  objective,
  expected,
  children,
  result,
  onReset,
}: {
  title: string;
  objective: string;
  expected: string;
  children: ReactNode;
  result: EmbLabResult | null;
  onReset: () => void;
}) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="mt-1 max-w-[72ch] text-xs text-[var(--text-secondary)]">{objective}</p>
          <p className="mt-1 max-w-[72ch] text-xs text-[var(--text-muted)]">Expected: {expected}</p>
        </div>
        <Button size="sm" variant="secondary" onClick={onReset} aria-label={`Reset ${title}`}>
          Reset
        </Button>
      </div>
      <p className="mt-2 text-xs text-[var(--text-muted)]">{EMBEDDED_ENGINEERING_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
      {result ? (
        <div className="mt-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3 text-xs" role="status">
          <p className="font-medium">{result.ok ? result.output : result.error}</p>
          <p className="mt-1 text-[var(--text-muted)]">{result.exact ? 'Exact teaching result.' : 'Approximate or derived teaching result. Not a hardware measurement.'}</p>
          <ol className="mt-2 list-decimal pl-4">
            {result.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      ) : null}
    </section>
  );
}

export function EmbeddedEngineeringView({
  onOpenLesson,
  onOpenCase,
  onOpenStudio,
  onOpenHardware,
  onOpenOs,
  onOpenNetwork,
  onOpenSecurity,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenHardware: () => void;
  onOpenOs: () => void;
  onOpenNetwork: () => void;
  onOpenSecurity: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [moduleId, setModuleId] = useState(EMB_COURSE_MODULES[0].id);
  const [progress, setProgress] = useState<EmbeddedEngineeringProgress>(() => loadEmbeddedEngineeringProgress());
  const mastery = masteryFromEmbeddedEngineering(progress);
  const persist = (next: EmbeddedEngineeringProgress) => {
    setProgress(next);
    saveEmbeddedEngineeringProgress(next);
  };
  const complete = (id: EmbLabId) => persist(markEmbLab(progress, id));
  const active = EMB_COURSE_MODULES.find((item) => item.id === moduleId) ?? EMB_COURSE_MODULES[0];

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Embedded Systems Engineering: From Microcontrollers to Connected Devices</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Study microcontrollers, firmware, buses, real-time scheduling, IoT, and device security. {EMBEDDED_ENGINEERING_SIMULATION_LABEL}
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Embedded sections">
          {SECTIONS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={section === item}
              onClick={() => setSection(item)}
              className={`pressable rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium ${
                section === item
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-4 text-sm">
          {section === 'Learn' ? (
            <>
              <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <h2 className="text-sm font-semibold">Learning journey</h2>
                <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">
                  {EMB_JOURNEY.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap gap-2">
                  {EMB_COURSE_MODULES.map((item) => (
                    <Button key={item.id} size="sm" variant={item.id === moduleId ? 'primary' : 'secondary'} onClick={() => setModuleId(item.id)}>
                      {item.title}
                    </Button>
                  ))}
                </div>
              </section>
              <article className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <h2 className="text-base font-semibold">{active.title}</h2>
                <p className="mt-2 text-[var(--text-secondary)]">{active.simple}</p>
                {active.technical.split('\n\n').map((paragraph) => (
                  <p key={paragraph} className="mt-2 max-w-[80ch] text-[var(--text-secondary)]">{paragraph}</p>
                ))}
                <p className="mt-3 text-xs font-medium">Teaching diagram</p>
                <ol className="mt-1 flex flex-wrap gap-2" aria-label={`${active.title} diagram`}>
                  {active.diagram.map((step, index) => (
                    <li key={`${step}-${index}`} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2 py-1 font-mono text-xs">
                      {index + 1}. {step}
                    </li>
                  ))}
                </ol>
                <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{active.code}</pre>
                <p className="mt-2 text-xs">Example: {active.example}</p>
                <p className="mt-1 text-xs">Use case: {active.useCase}</p>
                <p className="mt-2 text-xs font-medium">Worked steps</p>
                <ol className="mt-1 list-decimal pl-5 text-xs text-[var(--text-secondary)]">
                  {active.steps.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
                <p className="mt-2 text-xs">Exercise: {active.exercise}</p>
                <p className="mt-1 text-xs">Check: {active.assessment}</p>
                <p className="mt-1 text-xs">Interview: {active.interview}</p>
                <p className="mt-1 text-xs">Reading: {active.reading}</p>
                <p className="mt-1 text-xs">Connections: {active.connections}</p>
                <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">
                  {active.objectives.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">
                  {active.terms.map((item) => (
                    <li key={item.term}>{item.term}: {item.meaning}</li>
                  ))}
                </ul>
                <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">
                  {active.mistakes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap gap-2">
                  {active.prerequisites.map((id) => (
                    <Button key={id} size="sm" variant="secondary" onClick={() => onOpenLesson(id)}>{id}</Button>
                  ))}
                </div>
              </article>
              <div className="flex flex-wrap gap-2">
                {EMB_LESSON_LINKS.map((lesson) => (
                  <Button key={lesson.id} size="sm" variant="secondary" onClick={() => onOpenLesson(lesson.id)}>
                    {lesson.id} {lesson.title}
                  </Button>
                ))}
                <Button size="sm" variant="secondary" onClick={onOpenHardware}>Hardware route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenOs}>OS route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenNetwork}>Network route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenSecurity}>Security route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenCurriculum}>Curriculum</Button>
                <Button size="sm" variant="secondary" onClick={onOpenNotes}>Notes</Button>
              </div>
            </>
          ) : null}
          {section === 'MCU' ? <McuLabs onComplete={complete} /> : null}
          {section === 'Analog' ? <AnalogLabs onComplete={complete} /> : null}
          {section === 'Buses' ? <BusLabs onComplete={complete} /> : null}
          {section === 'Time' ? <TimeLabs onComplete={complete} /> : null}
          {section === 'Realtime' ? <RealtimeLabs onComplete={complete} /> : null}
          {section === 'RTOS' ? <RtosLabs onComplete={complete} /> : null}
          {section === 'Memory' ? <MemoryLabs onComplete={complete} /> : null}
          {section === 'Power' ? <PowerLabs onComplete={complete} /> : null}
          {section === 'IoT' ? <IotLabs onComplete={complete} /> : null}
          {section === 'Security' ? <SecurityLabs onComplete={complete} /> : null}
          {section === 'Reliability' ? <ReliabilityLabs onComplete={complete} /> : null}
          {section === 'Paths' ? (
            <ul className="grid gap-2">
              {EMB_PATHS.map((path) => (
                <li key={path.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3 text-xs">
                  <p className="font-medium">{path.title}</p>
                  <p>{path.lessonIds.join(', ')}</p>
                </li>
              ))}
            </ul>
          ) : null}
          {section === 'Interview' ? (
            <div className="grid gap-3">
              {EMB_CHALLENGES.map((challenge) => (
                <section key={challenge.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                  <h2 className="text-sm font-semibold">{challenge.title}</h2>
                  <ul className="mt-2 list-disc pl-5 text-xs">{challenge.requirements.map((item) => <li key={item}>{item}</li>)}</ul>
                </section>
              ))}
              <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Open interviews</Button>
              <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-emb-automotive-hypothetical')}>Open an embedded case</Button>
              <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Studio</Button>
            </div>
          ) : null}
          {section === 'Sources' ? (
            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4 text-xs">
              <h2 className="text-sm font-semibold">Sources and limits</h2>
              <p className="mt-2">Published lessons LES-001, LES-007, LES-011, LES-016, LES-035 through LES-038, LES-067, LES-114, and LES-117 remain the canonical hardware, programming, OS, networking, and security lessons. The hardware, OS, network, and security routes stay in place.</p>
              <p className="mt-2">Laboratories do not flash firmware, read a physical sensor, communicate with a real device, run a real RTOS, or perform a hardware benchmark. Educational content is not certification or regulatory approval. Security teaching stays defensive.</p>
              <p className="mt-2">Implemented laboratories: {EMB_LABS.length}.</p>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function readInput(id: string, fallback: string): string {
  return (document.getElementById(id) as HTMLInputElement | null)?.value ?? fallback;
}

function readSelect(id: string, fallback: string): string {
  return (document.getElementById(id) as HTMLSelectElement | null)?.value ?? fallback;
}

function parseBusId(raw: string): number {
  const text = raw.trim();
  if (/^0x[0-9a-fA-F]+$/.test(text)) return Number.parseInt(text, 16);
  return Number(text);
}

function McuLabs({ onComplete }: { onComplete: (id: EmbLabId) => void }) {
  const [mcu, setMcu] = useState<EmbLabResult | null>(null);
  const [gpio, setGpio] = useState<EmbLabResult | null>(null);
  const [logic, setLogic] = useState<EmbLabResult | null>(null);
  const [debounce, setDebounce] = useState<EmbLabResult | null>(null);
  return (
    <>
      <LabFrame title="Microcontroller Architecture Explorer" objective="Inspect a teaching memory and clock budget. This does not identify a physical chip." expected="256 KB flash, 64 KB SRAM, and 80 MHz produce a teaching budget. SRAM larger than flash is rejected." result={mcu} onReset={() => setMcu(null)}>
        <label className="text-xs">Flash KB<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="256" id="emb-mcu-flash" aria-label="Flash kilobytes" /></label>
        <label className="text-xs">SRAM KB<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="64" id="emb-mcu-sram" aria-label="SRAM kilobytes" /></label>
        <label className="text-xs">Clock MHz<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="80" id="emb-mcu-clock" aria-label="Clock megahertz" /></label>
        <Button size="sm" onClick={() => { setMcu(exploreMcu(Number(readInput('emb-mcu-flash', '256')), Number(readInput('emb-mcu-sram', '64')), Number(readInput('emb-mcu-clock', '80')))); onComplete('mcu-architecture'); }}>Explore MCU budget</Button>
        <Button size="sm" variant="secondary" onClick={() => { setMcu(exploreMcu(256, 64, 80)); onComplete('mcu-architecture'); }}>Explore 256 KB flash</Button>
        <Button size="sm" variant="secondary" onClick={() => setMcu(exploreMcu(16, 64, 80))}>Reject oversized SRAM</Button>
      </LabFrame>
      <LabFrame title="GPIO Input and Output Simulator" objective="Drive or sample a teaching pin. This does not toggle a real pin." expected="An output driven high reads 1. A floating input with no pull is rejected." result={gpio} onReset={() => setGpio(null)}>
        <label className="text-xs">Direction<select className="ml-2 rounded border px-2 py-1" defaultValue="output" id="emb-gpio-dir" aria-label="GPIO direction"><option value="output">output</option><option value="input">input</option></select></label>
        <label className="text-xs">Level<select className="ml-2 rounded border px-2 py-1" defaultValue="1" id="emb-gpio-level" aria-label="GPIO level"><option value="1">1</option><option value="0">0</option></select></label>
        <label className="text-xs">Pull<select className="ml-2 rounded border px-2 py-1" defaultValue="none" id="emb-gpio-pull" aria-label="GPIO pull"><option value="none">none</option><option value="up">up</option><option value="down">down</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setGpio(gpioTransfer(readSelect('emb-gpio-dir', 'output') as 'input' | 'output', Number(readSelect('emb-gpio-level', '1')) as 0 | 1, readSelect('emb-gpio-pull', 'none') as 'none' | 'up' | 'down')); onComplete('gpio'); }}>Apply GPIO inputs</Button>
        <Button size="sm" onClick={() => { setGpio(gpioTransfer('output', 1, 'none')); onComplete('gpio'); }}>Drive output high</Button>
        <Button size="sm" variant="secondary" onClick={() => setGpio(gpioTransfer('input', 0, 'none'))}>Reject floating input</Button>
      </LabFrame>
      <LabFrame title="Digital Logic and Pin State Simulator" objective="Evaluate a two-input teaching gate." expected="XOR of 1 and 0 is 1. NAND of 1 and 1 is 0." result={logic} onReset={() => setLogic(null)}>
        <label className="text-xs">A<select className="ml-2 rounded border px-2 py-1" defaultValue="1" id="emb-logic-a" aria-label="Logic input A"><option value="1">1</option><option value="0">0</option></select></label>
        <label className="text-xs">B<select className="ml-2 rounded border px-2 py-1" defaultValue="0" id="emb-logic-b" aria-label="Logic input B"><option value="0">0</option><option value="1">1</option></select></label>
        <label className="text-xs">Gate<select className="ml-2 rounded border px-2 py-1" defaultValue="xor" id="emb-logic-op" aria-label="Logic operator"><option value="xor">xor</option><option value="and">and</option><option value="or">or</option><option value="nand">nand</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setLogic(logicPin(Number(readSelect('emb-logic-a', '1')) as 0 | 1, Number(readSelect('emb-logic-b', '0')) as 0 | 1, readSelect('emb-logic-op', 'xor') as 'and' | 'or' | 'xor' | 'nand')); onComplete('digital-logic'); }}>Evaluate logic inputs</Button>
        <Button size="sm" onClick={() => { setLogic(logicPin(1, 0, 'xor')); onComplete('digital-logic'); }}>XOR 1 and 0</Button>
        <Button size="sm" variant="secondary" onClick={() => setLogic(logicPin(1, 1, 'nand'))}>NAND 1 and 1</Button>
      </LabFrame>
      <LabFrame title="Button Debouncing Simulator" objective="Accept a level only after stable samples. This does not read a physical button." expected="Stable ones are accepted. Alternating bounce is rejected." result={debounce} onReset={() => setDebounce(null)}>
        <label className="text-xs">Samples<input className="ml-2 rounded border px-2 py-1" defaultValue="0010111111" id="emb-debounce" aria-label="Debounce samples" /></label>
        <label className="text-xs">Sample ms<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="5" id="emb-debounce-window" aria-label="Debounce sample interval" /></label>
        <label className="text-xs">Stable ms<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="20" id="emb-debounce-stable" aria-label="Debounce stable time" /></label>
        <Button size="sm" onClick={() => { const value = (document.getElementById('emb-debounce') as HTMLInputElement | null)?.value ?? '0010111111'; setDebounce(debounceButton(value, Number(readInput('emb-debounce-window', '5')), Number(readInput('emb-debounce-stable', '20')))); onComplete('debounce'); }}>Debounce</Button>
        <Button size="sm" variant="secondary" onClick={() => setDebounce(debounceButton('01010101', 5, 20))}>Reject bouncing samples</Button>
      </LabFrame>
    </>
  );
}

function AnalogLabs({ onComplete }: { onComplete: (id: EmbLabId) => void }) {
  const [pwm, setPwm] = useState<EmbLabResult | null>(null);
  const [adc, setAdc] = useState<EmbLabResult | null>(null);
  const [sensor, setSensor] = useState<EmbLabResult | null>(null);
  return (
    <>
      <LabFrame title="PWM Signal Visualizer" objective="Compute high and low time from duty and period. This does not drive a real pin." expected="25 percent of 20 ms is high 5 ms and low 15 ms. Duty above 100 is rejected." result={pwm} onReset={() => setPwm(null)}>
        <label className="text-xs">Duty percent<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="25" id="emb-pwm-duty" aria-label="PWM duty percent" /></label>
        <label className="text-xs">Period ms<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="20" id="emb-pwm-period" aria-label="PWM period milliseconds" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setPwm(pwmDuty(Number(readInput('emb-pwm-duty', '25')), Number(readInput('emb-pwm-period', '20')))); onComplete('pwm'); }}>Compute PWM from inputs</Button>
        <Button size="sm" onClick={() => { setPwm(pwmDuty(25, 20)); onComplete('pwm'); }}>25 percent of 20 ms</Button>
        <Button size="sm" variant="secondary" onClick={() => setPwm(pwmDuty(140, 20))}>Reject duty above 100</Button>
      </LabFrame>
      <LabFrame title="ADC Sampling Simulator" objective="Convert a code with Vref / 2^n. This does not sample a physical pin." expected="A 12-bit code 2048 with a 3.3 V reference maps to 1.65 V. Code 5000 is rejected." result={adc} onReset={() => setAdc(null)}>
        <label className="text-xs">Bits<select className="ml-2 rounded border px-2 py-1" defaultValue="12" id="emb-adc-bits" aria-label="ADC bits"><option value="8">8</option><option value="10">10</option><option value="12">12</option><option value="16">16</option></select></label>
        <label className="text-xs">Vref<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="3.3" id="emb-adc-vref" aria-label="ADC reference volts" /></label>
        <label className="text-xs">ADC code<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="2048" id="emb-adc-code" aria-label="ADC code" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setAdc(adcConvert(Number(readSelect('emb-adc-bits', '12')), Number(readInput('emb-adc-vref', '3.3')), Number(readInput('emb-adc-code', '2048')))); onComplete('adc'); }}>Convert ADC code</Button>
        <Button size="sm" onClick={() => { setAdc(adcConvert(12, 3.3, 2048)); onComplete('adc'); }}>12-bit code 2048</Button>
        <Button size="sm" variant="secondary" onClick={() => setAdc(adcConvert(12, 3.3, 5000))}>Reject code 5000</Button>
      </LabFrame>
      <LabFrame title="Sensor Sampling and Filtering Lab" objective="Average teaching temperature samples. This does not read a physical sensor." expected="A window of 3 over the last samples reports a moving average. An out-of-range sample is rejected." result={sensor} onReset={() => setSensor(null)}>
        <label className="text-xs">Samples<input className="ml-2 rounded border px-2 py-1" defaultValue="21.0,21.2,21.1,40.0" id="emb-sensor-samples" aria-label="Sensor samples" /></label>
        <label className="text-xs">Window<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="3" id="emb-sensor-window" aria-label="Sensor filter window" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setSensor(filterSensor(readInput('emb-sensor-samples', '21.0,21.2,21.1,40.0'), Number(readInput('emb-sensor-window', '3')))); onComplete('sensor-filter'); }}>Filter sensor inputs</Button>
        <Button size="sm" onClick={() => { setSensor(filterSensor('21.0,21.2,21.1,40.0', 3)); onComplete('sensor-filter'); }}>Filter a spike</Button>
        <Button size="sm" variant="secondary" onClick={() => setSensor(filterSensor('21,200', 2))}>Reject out-of-range sample</Button>
      </LabFrame>
    </>
  );
}

function BusLabs({ onComplete }: { onComplete: (id: EmbLabId) => void }) {
  const [uart, setUart] = useState<EmbLabResult | null>(null);
  const [spi, setSpi] = useState<EmbLabResult | null>(null);
  const [i2c, setI2c] = useState<EmbLabResult | null>(null);
  const [can, setCan] = useState<EmbLabResult | null>(null);
  return (
    <>
      <LabFrame title="UART Communication Simulator" objective="Compute frame size and ideal frame rate. This does not open a serial port." expected="9600 baud 8N1 uses 10 bits per frame and 960 frames per second. Nine data bits are rejected." result={uart} onReset={() => setUart(null)}>
        <label className="text-xs">Baud<input className="ml-2 w-24 rounded border px-2 py-1" defaultValue="9600" id="emb-uart-baud" aria-label="UART baud rate" /></label>
        <label className="text-xs">Data bits<select className="ml-2 rounded border px-2 py-1" defaultValue="8" id="emb-uart-data" aria-label="UART data bits"><option value="8">8</option><option value="7">7</option></select></label>
        <label className="text-xs">Parity<select className="ml-2 rounded border px-2 py-1" defaultValue="N" id="emb-uart-parity" aria-label="UART parity"><option value="N">N</option><option value="E">E</option><option value="O">O</option></select></label>
        <label className="text-xs">Stop bits<select className="ml-2 rounded border px-2 py-1" defaultValue="1" id="emb-uart-stop" aria-label="UART stop bits"><option value="1">1</option><option value="2">2</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setUart(uartFrame(Number(readInput('emb-uart-baud', '9600')), Number(readSelect('emb-uart-data', '8')), readSelect('emb-uart-parity', 'N') as 'N' | 'E' | 'O', Number(readSelect('emb-uart-stop', '1')))); onComplete('uart'); }}>Compute UART frame</Button>
        <Button size="sm" onClick={() => { setUart(uartFrame(9600, 8, 'N', 1)); onComplete('uart'); }}>9600 8N1</Button>
        <Button size="sm" variant="secondary" onClick={() => setUart(uartFrame(9600, 9, 'N', 1))}>Reject 9 data bits</Button>
      </LabFrame>
      <LabFrame title="SPI Communication Simulator" objective="Name mode, polarity, and phase. This does not clock a real device." expected="Mode 0 uses CPOL 0 and CPHA 0. Mode 4 is rejected." result={spi} onReset={() => setSpi(null)}>
        <label className="text-xs">Mode<select className="ml-2 rounded border px-2 py-1" defaultValue="0" id="emb-spi-mode" aria-label="SPI mode"><option value="0">0</option><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label>
        <label className="text-xs">Bits<select className="ml-2 rounded border px-2 py-1" defaultValue="8" id="emb-spi-bits" aria-label="SPI word size"><option value="8">8</option><option value="16">16</option></select></label>
        <label className="text-xs">Order<select className="ml-2 rounded border px-2 py-1" defaultValue="msb" id="emb-spi-order" aria-label="SPI bit order"><option value="msb">MSB first</option><option value="lsb">LSB first</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setSpi(spiTransfer(Number(readSelect('emb-spi-mode', '0')), Number(readSelect('emb-spi-bits', '8')), readSelect('emb-spi-order', 'msb') === 'msb')); onComplete('spi'); }}>Compute SPI mode</Button>
        <Button size="sm" onClick={() => { setSpi(spiTransfer(0, 8, true)); onComplete('spi'); }}>Mode 0 MSB first</Button>
        <Button size="sm" variant="secondary" onClick={() => setSpi(spiTransfer(4, 8, true))}>Reject mode 4</Button>
      </LabFrame>
      <LabFrame title="I2C Bus Communication Simulator" objective="Check a teaching address and ACK. This does not drive a real bus." expected="Address 0x48 with ACK is accepted. A missing ACK is a failed transfer." result={i2c} onReset={() => setI2c(null)}>
        <label className="text-xs">Address<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0x48" id="emb-i2c-addr" aria-label="I2C address" /></label>
        <label className="text-xs">ACK<select className="ml-2 rounded border px-2 py-1" defaultValue="yes" id="emb-i2c-ack" aria-label="I2C ACK"><option value="yes">ACK</option><option value="no">NACK</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setI2c(i2cAddress(parseBusId(readInput('emb-i2c-addr', '0x48')), true, readSelect('emb-i2c-ack', 'yes') === 'yes')); onComplete('i2c'); }}>Probe I2C address</Button>
        <Button size="sm" onClick={() => { setI2c(i2cAddress(0x48, true, true)); onComplete('i2c'); }}>Address 0x48 ACK</Button>
        <Button size="sm" variant="secondary" onClick={() => setI2c(i2cAddress(0x48, true, false))}>Missing ACK</Button>
      </LabFrame>
      <LabFrame title="CAN Bus Message Simulator" objective="Show that the lower identifier wins arbitration. This does not transmit a real frame." expected="0x080 wins against 0x120. Identical IDs are rejected." result={can} onReset={() => setCan(null)}>
        <label className="text-xs">ID A<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0x120" id="emb-can-a" aria-label="CAN identifier A" /></label>
        <label className="text-xs">ID B<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0x080" id="emb-can-b" aria-label="CAN identifier B" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setCan(canArbitrate(parseBusId(readInput('emb-can-a', '0x120')), parseBusId(readInput('emb-can-b', '0x080')))); onComplete('can'); }}>Arbitrate CAN inputs</Button>
        <Button size="sm" onClick={() => { setCan(canArbitrate(0x120, 0x080)); onComplete('can'); }}>Arbitrate 0x120 and 0x080</Button>
        <Button size="sm" variant="secondary" onClick={() => setCan(canArbitrate(0x100, 0x100))}>Reject identical IDs</Button>
      </LabFrame>
    </>
  );
}

function TimeLabs({ onComplete }: { onComplete: (id: EmbLabId) => void }) {
  const [irq, setIrq] = useState<EmbLabResult | null>(null);
  const [timer, setTimer] = useState<EmbLabResult | null>(null);
  return (
    <>
      <LabFrame title="Interrupt Handling Simulator" objective="Budget ISR time against the event period. This does not take a real interrupt." expected="A 20 us ISR in a 1000 us period is accepted. An ISR using more than 20 percent of the period is rejected." result={irq} onReset={() => setIrq(null)}>
        <label className="text-xs">ISR us<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="20" id="emb-irq-isr" aria-label="ISR microseconds" /></label>
        <label className="text-xs">Period us<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1000" id="emb-irq-period" aria-label="Interrupt period microseconds" /></label>
        <label className="text-xs">Nested<select className="ml-2 rounded border px-2 py-1" defaultValue="no" id="emb-irq-nested" aria-label="Nested interrupts"><option value="no">no</option><option value="yes">yes</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setIrq(handleInterrupt(Number(readInput('emb-irq-isr', '20')), Number(readInput('emb-irq-period', '1000')), readSelect('emb-irq-nested', 'no') === 'yes')); onComplete('interrupts'); }}>Budget ISR inputs</Button>
        <Button size="sm" onClick={() => { setIrq(handleInterrupt(20, 1000, false)); onComplete('interrupts'); }}>Short ISR</Button>
        <Button size="sm" variant="secondary" onClick={() => setIrq(handleInterrupt(400, 1000, false))}>Reject long ISR</Button>
      </LabFrame>
      <LabFrame title="Timer and Counter Simulator" objective="Compute tick rate and period from clock, prescaler, and reload." expected="16 MHz divided by 16 with reload 1000 gives a 1000 us period. Prescaler 0 is rejected." result={timer} onReset={() => setTimer(null)}>
        <label className="text-xs">Clock Hz<input className="ml-2 w-28 rounded border px-2 py-1" defaultValue="16000000" id="emb-timer-clock" aria-label="Timer clock hertz" /></label>
        <label className="text-xs">Prescaler<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="16" id="emb-timer-pre" aria-label="Timer prescaler" /></label>
        <label className="text-xs">Reload<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1000" id="emb-timer-reload" aria-label="Timer reload" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setTimer(timerCount(Number(readInput('emb-timer-clock', '16000000')), Number(readInput('emb-timer-pre', '16')), Number(readInput('emb-timer-reload', '1000')))); onComplete('timers'); }}>Compute timer period</Button>
        <Button size="sm" onClick={() => { setTimer(timerCount(16_000_000, 16, 1000)); onComplete('timers'); }}>16 MHz / 16 / 1000</Button>
        <Button size="sm" variant="secondary" onClick={() => setTimer(timerCount(16_000_000, 0, 1000))}>Reject prescaler 0</Button>
      </LabFrame>
    </>
  );
}

function RealtimeLabs({ onComplete }: { onComplete: (id: EmbLabId) => void }) {
  const [sched, setSched] = useState<EmbLabResult | null>(null);
  const [rms, setRms] = useState<EmbLabResult | null>(null);
  const [edf, setEdf] = useState<EmbLabResult | null>(null);
  return (
    <>
      <LabFrame title="Real-Time Task Scheduler" objective="Run a discrete fixed-priority teaching schedule. This is not a real RTOS." expected="The default three-task set has utilization 0.65 and no miss in 20 ticks. Execution past the deadline is rejected." result={sched} onReset={() => setSched(null)}>
        <label className="text-xs">Horizon<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="20" id="emb-sched-horizon" aria-label="Scheduler horizon" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setSched(scheduleFixedPriority(DEFAULT_RMS_TASKS, Number(readInput('emb-sched-horizon', '20')))); onComplete('rt-scheduler'); }}>Schedule default tasks</Button>
        <Button size="sm" onClick={() => { setSched(scheduleFixedPriority(DEFAULT_RMS_TASKS, 20)); onComplete('rt-scheduler'); }}>Schedule three tasks</Button>
        <Button size="sm" variant="secondary" onClick={() => setSched(scheduleFixedPriority([{ name: 'T1', period: 4, execution: 5, deadline: 4 }], 8))}>Reject execution past deadline</Button>
      </LabFrame>
      <LabFrame title="Rate-Monotonic Scheduling Simulator" objective="Compute n(2^(1/n) - 1). The bound is sufficient, not necessary." expected="The bound for 3 tasks is about 0.779763. Zero tasks are rejected." result={rms} onReset={() => setRms(null)}>
        <label className="text-xs">Task count<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="3" id="emb-rms-n" aria-label="RMS task count" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setRms(rmsBound(Number(readInput('emb-rms-n', '3')))); onComplete('rms'); }}>Compute RMS bound</Button>
        <Button size="sm" onClick={() => { setRms(rmsBound(3)); onComplete('rms'); }}>Bound for 3 tasks</Button>
        <Button size="sm" variant="secondary" onClick={() => setRms(rmsBound(0))}>Reject zero tasks</Button>
      </LabFrame>
      <LabFrame title="Earliest-Deadline-First Scheduler" objective="Run jobs by absolute deadline on one teaching processor." expected="The default set schedules under EDF. Utilization above 1 is rejected." result={edf} onReset={() => setEdf(null)}>
        <label className="text-xs">Horizon<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="20" id="emb-edf-horizon" aria-label="EDF horizon" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setEdf(scheduleEdf(DEFAULT_RMS_TASKS, Number(readInput('emb-edf-horizon', '20')))); onComplete('edf'); }}>Schedule EDF inputs</Button>
        <Button size="sm" onClick={() => { setEdf(scheduleEdf(DEFAULT_RMS_TASKS, 20)); onComplete('edf'); }}>EDF three tasks</Button>
        <Button size="sm" variant="secondary" onClick={() => setEdf(scheduleEdf([{ name: 'A', period: 2, execution: 2, deadline: 2 }, { name: 'B', period: 3, execution: 2, deadline: 3 }], 6))}>Reject utilization above 1</Button>
      </LabFrame>
    </>
  );
}

function RtosLabs({ onComplete }: { onComplete: (id: EmbLabId) => void }) {
  const [state, setState] = useState<EmbLabResult | null>(null);
  const [sync, setSync] = useState<EmbLabResult | null>(null);
  const [inv, setInv] = useState<EmbLabResult | null>(null);
  return (
    <>
      <LabFrame title="RTOS Task State Explorer" objective="Step a teaching task state. The browser is not running FreeRTOS or Zephyr." expected="Dispatch from ready moves a task to running. Dispatch from blocked is rejected." result={state} onReset={() => setState(null)}>
        <label className="text-xs">State<select className="ml-2 rounded border px-2 py-1" defaultValue="ready" id="emb-rtos-state" aria-label="RTOS task state"><option value="ready">ready</option><option value="running">running</option><option value="blocked">blocked</option><option value="suspended">suspended</option></select></label>
        <label className="text-xs">Event<select className="ml-2 rounded border px-2 py-1" defaultValue="dispatch" id="emb-rtos-event" aria-label="RTOS event"><option value="dispatch">dispatch</option><option value="block">block</option><option value="preempt">preempt</option><option value="unblock">unblock</option><option value="suspend">suspend</option><option value="resume">resume</option><option value="exit">exit</option><option value="timeout">timeout</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setState(rtosTransition(readSelect('emb-rtos-state', 'ready'), readSelect('emb-rtos-event', 'dispatch'))); onComplete('rtos-states'); }}>Apply RTOS inputs</Button>
        <Button size="sm" onClick={() => { setState(rtosTransition('ready', 'dispatch')); onComplete('rtos-states'); }}>Dispatch ready task</Button>
        <Button size="sm" variant="secondary" onClick={() => setState(rtosTransition('blocked', 'dispatch'))}>Reject invalid transition</Button>
      </LabFrame>
      <LabFrame title="Semaphore and Mutex Simulator" objective="Take or give a teaching mutex or semaphore." expected="Taking an unlocked mutex leaves count 0. Taking a locked mutex blocks." result={sync} onReset={() => setSync(null)}>
        <label className="text-xs">Kind<select className="ml-2 rounded border px-2 py-1" defaultValue="mutex" id="emb-sync-kind" aria-label="Sync kind"><option value="mutex">mutex</option><option value="binary">binary</option><option value="counting">counting</option></select></label>
        <label className="text-xs">Count<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="1" id="emb-sync-count" aria-label="Sync count" /></label>
        <label className="text-xs">Action<select className="ml-2 rounded border px-2 py-1" defaultValue="take" id="emb-sync-action" aria-label="Sync action"><option value="take">take</option><option value="give">give</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setSync(syncPrimitive(readSelect('emb-sync-kind', 'mutex') as 'mutex' | 'binary' | 'counting', Number(readInput('emb-sync-count', '1')), readSelect('emb-sync-action', 'take') as 'take' | 'give')); onComplete('semaphore-mutex'); }}>Apply sync inputs</Button>
        <Button size="sm" onClick={() => { setSync(syncPrimitive('mutex', 1, 'take')); onComplete('semaphore-mutex'); }}>Take unlocked mutex</Button>
        <Button size="sm" variant="secondary" onClick={() => setSync(syncPrimitive('mutex', 0, 'take'))}>Take locked mutex</Button>
      </LabFrame>
      <LabFrame title="Priority Inversion Demonstrator" objective="Show inversion and inheritance on a teaching timeline." expected="Inheritance raises the lock holder. Without inheritance, medium-priority work can stretch the wait." result={inv} onReset={() => setInv(null)}>
        <label className="text-xs">Inheritance<select className="ml-2 rounded border px-2 py-1" defaultValue="yes" id="emb-inv-inherit" aria-label="Priority inheritance"><option value="yes">enabled</option><option value="no">disabled</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setInv(priorityInversion(readSelect('emb-inv-inherit', 'yes') === 'yes')); onComplete('priority-inversion'); }}>Apply inheritance input</Button>
        <Button size="sm" onClick={() => { setInv(priorityInversion(true)); onComplete('priority-inversion'); }}>Enable inheritance</Button>
        <Button size="sm" variant="secondary" onClick={() => setInv(priorityInversion(false))}>Show unbounded inversion</Button>
      </LabFrame>
    </>
  );
}

function MemoryLabs({ onComplete }: { onComplete: (id: EmbLabId) => void }) {
  const [budget, setBudget] = useState<EmbLabResult | null>(null);
  const [ring, setRing] = useState<EmbLabResult | null>(null);
  return (
    <>
      <LabFrame title="Embedded Memory Budget Calculator" objective="Check flash and SRAM against a teaching budget. This does not read a linker map." expected="A fitting budget reports free flash and SRAM. SRAM used above SRAM size is rejected." result={budget} onReset={() => setBudget(null)}>
        <label className="text-xs">Flash used<input className="ml-2 w-24 rounded border px-2 py-1" defaultValue="120000" id="emb-mem-flash-used" aria-label="Flash used bytes" /></label>
        <label className="text-xs">Flash size<input className="ml-2 w-24 rounded border px-2 py-1" defaultValue="262144" id="emb-mem-flash-size" aria-label="Flash size bytes" /></label>
        <label className="text-xs">SRAM used<input className="ml-2 w-24 rounded border px-2 py-1" defaultValue="18000" id="emb-mem-sram-used" aria-label="SRAM used bytes" /></label>
        <label className="text-xs">SRAM size<input className="ml-2 w-24 rounded border px-2 py-1" defaultValue="65536" id="emb-mem-sram-size" aria-label="SRAM size bytes" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setBudget(memoryBudget(Number(readInput('emb-mem-flash-used', '120000')), Number(readInput('emb-mem-flash-size', '262144')), Number(readInput('emb-mem-sram-used', '18000')), Number(readInput('emb-mem-sram-size', '65536')))); onComplete('memory-budget'); }}>Check memory inputs</Button>
        <Button size="sm" onClick={() => { setBudget(memoryBudget(120_000, 262_144, 18_000, 65_536)); onComplete('memory-budget'); }}>Check a fitting budget</Button>
        <Button size="sm" variant="secondary" onClick={() => setBudget(memoryBudget(120_000, 262_144, 70_000, 65_536))}>Reject SRAM overflow</Button>
      </LabFrame>
      <LabFrame title="Circular Buffer Explorer" objective="Put and get on a fixed teaching ring." expected="Put, get, and put on capacity 3 succeeds. A third put on capacity 2 overflows." result={ring} onReset={() => setRing(null)}>
        <label className="text-xs">Capacity<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="3" id="emb-ring-cap" aria-label="Circular buffer capacity" /></label>
        <label className="text-xs">Operations<input className="ml-2 rounded border px-2 py-1" defaultValue="put:a,put:b,get,put:c" id="emb-ring-ops" aria-label="Circular buffer operations" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setRing(circularBuffer(Number(readInput('emb-ring-cap', '3')), readInput('emb-ring-ops', 'put:a,put:b,get,put:c'))); onComplete('circular-buffer'); }}>Run buffer inputs</Button>
        <Button size="sm" onClick={() => { setRing(circularBuffer(3, 'put:a,put:b,get,put:c')); onComplete('circular-buffer'); }}>Put, get, put</Button>
        <Button size="sm" variant="secondary" onClick={() => setRing(circularBuffer(2, 'put:a,put:b,put:c'))}>Reject overflow</Button>
      </LabFrame>
    </>
  );
}

function PowerLabs({ onComplete }: { onComplete: (id: EmbLabId) => void }) {
  const [battery, setBattery] = useState<EmbLabResult | null>(null);
  return (
    <LabFrame title="Battery Lifetime Calculator" objective="Estimate ideal and derated hours from capacity and current. This is not a measured discharge." expected="2000 mAh at 10 mA is 200 ideal hours. Zero current is rejected." result={battery} onReset={() => setBattery(null)}>
      <label className="text-xs">Capacity mAh<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="2000" id="emb-batt-mah" aria-label="Battery capacity milliamp hours" /></label>
      <label className="text-xs">Current mA<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="10" id="emb-batt-ma" aria-label="Average current milliamps" /></label>
      <label className="text-xs">Sleep uA<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="emb-batt-sleep" aria-label="Sleep current microamps" /></label>
      <label className="text-xs">Duty percent<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="100" id="emb-batt-duty" aria-label="Battery duty percent" /></label>
      <label className="text-xs">Derate<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="1" id="emb-batt-derate" aria-label="Battery derate factor" /></label>
      <Button size="sm" variant="secondary" onClick={() => { setBattery(batteryLife(Number(readInput('emb-batt-mah', '2000')), Number(readInput('emb-batt-ma', '10')), Number(readInput('emb-batt-sleep', '0')), Number(readInput('emb-batt-duty', '100')), Number(readInput('emb-batt-derate', '1')))); onComplete('battery'); }}>Estimate battery life</Button>
      <Button size="sm" onClick={() => { setBattery(batteryLife(2000, 10, 0, 100, 1)); onComplete('battery'); }}>2000 mAh at 10 mA</Button>
      <Button size="sm" variant="secondary" onClick={() => setBattery(batteryLife(2000, 10, 20, 5, 0.8))}>Duty cycle with derating</Button>
      <Button size="sm" variant="secondary" onClick={() => setBattery(batteryLife(2000, 0, 0, 0, 1))}>Reject zero current</Button>
    </LabFrame>
  );
}

function IotLabs({ onComplete }: { onComplete: (id: EmbLabId) => void }) {
  const [mqtt, setMqtt] = useState<EmbLabResult | null>(null);
  const [path, setPath] = useState<EmbLabResult | null>(null);
  const [lora, setLora] = useState<EmbLabResult | null>(null);
  const [prov, setProv] = useState<EmbLabResult | null>(null);
  return (
    <>
      <LabFrame title="MQTT Publish/Subscribe Simulator" objective="Show QoS, retain, and duplicates. This does not connect to a broker." expected="QoS 1 is at least once and can duplicate. A QoS 0 duplicate flag is rejected." result={mqtt} onReset={() => setMqtt(null)}>
        <label className="text-xs">QoS<select className="ml-2 rounded border px-2 py-1" defaultValue="1" id="emb-mqtt-qos" aria-label="MQTT QoS"><option value="0">0</option><option value="1">1</option><option value="2">2</option></select></label>
        <label className="text-xs">Retain<select className="ml-2 rounded border px-2 py-1" defaultValue="yes" id="emb-mqtt-retain" aria-label="MQTT retain"><option value="yes">yes</option><option value="no">no</option></select></label>
        <label className="text-xs">Duplicate<select className="ml-2 rounded border px-2 py-1" defaultValue="yes" id="emb-mqtt-dup" aria-label="MQTT duplicate"><option value="yes">yes</option><option value="no">no</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setMqtt(mqttDeliver(Number(readSelect('emb-mqtt-qos', '1')) as 0 | 1 | 2, readSelect('emb-mqtt-retain', 'yes') === 'yes', readSelect('emb-mqtt-dup', 'yes') === 'yes')); onComplete('mqtt'); }}>Apply MQTT inputs</Button>
        <Button size="sm" onClick={() => { setMqtt(mqttDeliver(1, true, true)); onComplete('mqtt'); }}>QoS 1 retained</Button>
        <Button size="sm" variant="secondary" onClick={() => setMqtt(mqttDeliver(0, false, true))}>Reject QoS 0 duplicate</Button>
      </LabFrame>
      <LabFrame title="IoT Device-to-Cloud Architecture Explorer" objective="Compare direct, gateway, and store-and-forward paths. This does not contact a cloud." expected="A gateway path translates local traffic. An offline path stores and forwards." result={path} onReset={() => setPath(null)}>
        <label className="text-xs">Path<select className="ml-2 rounded border px-2 py-1" defaultValue="device-gateway-cloud" id="emb-iot-path" aria-label="IoT path"><option value="device-gateway-cloud">device gateway cloud</option><option value="device-cloud">device cloud</option><option value="offline-store">offline store</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setPath(iotPath(readSelect('emb-iot-path', 'device-gateway-cloud') as 'device-cloud' | 'device-gateway-cloud' | 'offline-store')); onComplete('iot-cloud'); }}>Apply IoT path</Button>
        <Button size="sm" onClick={() => { setPath(iotPath('device-gateway-cloud')); onComplete('iot-cloud'); }}>Device to gateway to cloud</Button>
        <Button size="sm" variant="secondary" onClick={() => setPath(iotPath('offline-store'))}>Offline store and forward</Button>
      </LabFrame>
      <LabFrame title="LoRaWAN Network Planning Exercise" objective="Estimate teaching symbol time. This is not a measured link budget." expected="SF7 at 125 kHz has a 1.024 ms teaching symbol. A long SF12 payload is rejected." result={lora} onReset={() => setLora(null)}>
        <label className="text-xs">SF<select className="ml-2 rounded border px-2 py-1" defaultValue="7" id="emb-lora-sf" aria-label="LoRa spreading factor"><option value="7">7</option><option value="8">8</option><option value="9">9</option><option value="10">10</option><option value="11">11</option><option value="12">12</option></select></label>
        <label className="text-xs">Bandwidth kHz<select className="ml-2 rounded border px-2 py-1" defaultValue="125" id="emb-lora-bw" aria-label="LoRa bandwidth kilohertz"><option value="125">125</option><option value="250">250</option><option value="500">500</option></select></label>
        <label className="text-xs">Payload<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="12" id="emb-lora-payload" aria-label="LoRa payload bytes" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setLora(loraPlan(Number(readSelect('emb-lora-sf', '7')), Number(readSelect('emb-lora-bw', '125')), Number(readInput('emb-lora-payload', '12')))); onComplete('lorawan'); }}>Plan LoRa inputs</Button>
        <Button size="sm" onClick={() => { setLora(loraPlan(7, 125, 12)); onComplete('lorawan'); }}>SF7 12-byte payload</Button>
        <Button size="sm" variant="secondary" onClick={() => setLora(loraPlan(12, 125, 40))}>Reject long SF12 payload</Button>
      </LabFrame>
      <LabFrame title="IoT Device Provisioning Workflow" objective="Require unique identity and a claim. This does not contact a provisioning service." expected="A unique identity with a claim is accepted. A reused fleet secret is rejected." result={prov} onReset={() => setProv(null)}>
        <label className="text-xs">Identity<select className="ml-2 rounded border px-2 py-1" defaultValue="yes" id="emb-prov-id" aria-label="Device identity present"><option value="yes">yes</option><option value="no">no</option></select></label>
        <label className="text-xs">Claim<select className="ml-2 rounded border px-2 py-1" defaultValue="yes" id="emb-prov-claim" aria-label="Device claim present"><option value="yes">yes</option><option value="no">no</option></select></label>
        <label className="text-xs">Reused secret<select className="ml-2 rounded border px-2 py-1" defaultValue="no" id="emb-prov-reuse" aria-label="Reused fleet secret"><option value="no">no</option><option value="yes">yes</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setProv(provisionDevice(readSelect('emb-prov-id', 'yes') === 'yes', readSelect('emb-prov-claim', 'yes') === 'yes', readSelect('emb-prov-reuse', 'no') === 'yes')); onComplete('provisioning'); }}>Apply provisioning inputs</Button>
        <Button size="sm" onClick={() => { setProv(provisionDevice(true, true, false)); onComplete('provisioning'); }}>Provision unique device</Button>
        <Button size="sm" variant="secondary" onClick={() => setProv(provisionDevice(true, true, true))}>Reject reused secret</Button>
      </LabFrame>
    </>
  );
}

function SecurityLabs({ onComplete }: { onComplete: (id: EmbLabId) => void }) {
  const [boot, setBoot] = useState<EmbLabResult | null>(null);
  const [ota, setOta] = useState<EmbLabResult | null>(null);
  const [roll, setRoll] = useState<EmbLabResult | null>(null);
  return (
    <>
      <LabFrame title="Secure Boot Verification Demonstrator" objective="Accept boot only when hash, signature, and debug lock pass. This does not verify a real signature." expected="A matching hash, valid signature, and locked debug accept boot. A bad signature is rejected." result={boot} onReset={() => setBoot(null)}>
        <label className="text-xs">Hash<select className="ml-2 rounded border px-2 py-1" defaultValue="yes" id="emb-boot-hash" aria-label="Firmware hash matches"><option value="yes">matches</option><option value="no">mismatch</option></select></label>
        <label className="text-xs">Signature<select className="ml-2 rounded border px-2 py-1" defaultValue="yes" id="emb-boot-sig" aria-label="Firmware signature valid"><option value="yes">valid</option><option value="no">invalid</option></select></label>
        <label className="text-xs">Debug<select className="ml-2 rounded border px-2 py-1" defaultValue="locked" id="emb-boot-debug" aria-label="Debug port state"><option value="locked">locked</option><option value="open">open</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setBoot(secureBoot(readSelect('emb-boot-hash', 'yes') === 'yes', readSelect('emb-boot-sig', 'yes') === 'yes', readSelect('emb-boot-debug', 'locked') === 'open')); onComplete('secure-boot'); }}>Apply secure boot inputs</Button>
        <Button size="sm" onClick={() => { setBoot(secureBoot(true, true, false)); onComplete('secure-boot'); }}>Verify teaching image</Button>
        <Button size="sm" variant="secondary" onClick={() => setBoot(secureBoot(true, false, false))}>Reject bad signature</Button>
      </LabFrame>
      <LabFrame title="Firmware OTA Update Simulator" objective="Step a teaching OTA lifecycle. This does not flash a device." expected="A verified candidate is accepted. Power loss during download keeps the previous image." result={ota} onReset={() => setOta(null)}>
        <label className="text-xs">Stage<select className="ml-2 rounded border px-2 py-1" defaultValue="verify" id="emb-ota-stage" aria-label="OTA stage"><option value="idle">idle</option><option value="download">download</option><option value="verify">verify</option><option value="stage">stage</option><option value="reboot">reboot</option><option value="confirm">confirm</option></select></label>
        <label className="text-xs">Power loss<select className="ml-2 rounded border px-2 py-1" defaultValue="no" id="emb-ota-power" aria-label="OTA power loss"><option value="no">no</option><option value="yes">yes</option></select></label>
        <label className="text-xs">Hash<select className="ml-2 rounded border px-2 py-1" defaultValue="yes" id="emb-ota-hash" aria-label="OTA hash ok"><option value="yes">ok</option><option value="no">failed</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setOta(otaUpdate(readSelect('emb-ota-stage', 'verify'), readSelect('emb-ota-power', 'no') === 'yes', readSelect('emb-ota-hash', 'yes') === 'yes')); onComplete('ota'); }}>Apply OTA inputs</Button>
        <Button size="sm" onClick={() => { setOta(otaUpdate('verify', false, true)); onComplete('ota'); }}>Verify candidate image</Button>
        <Button size="sm" variant="secondary" onClick={() => setOta(otaUpdate('download', true, true))}>Power loss during download</Button>
      </LabFrame>
      <LabFrame title="Firmware Rollback Simulator" objective="Roll back after failed confirmation. This does not reboot hardware." expected="Three unconfirmed boots roll back when rollback is enabled. Disabled rollback is rejected." result={roll} onReset={() => setRoll(null)}>
        <label className="text-xs">Attempts<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="3" id="emb-roll-attempts" aria-label="Rollback boot attempts" /></label>
        <label className="text-xs">Confirmed<select className="ml-2 rounded border px-2 py-1" defaultValue="no" id="emb-roll-confirmed" aria-label="Image confirmed"><option value="no">no</option><option value="yes">yes</option></select></label>
        <label className="text-xs">Rollback<select className="ml-2 rounded border px-2 py-1" defaultValue="yes" id="emb-roll-enabled" aria-label="Rollback enabled"><option value="yes">enabled</option><option value="no">disabled</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setRoll(rollbackImage(Number(readInput('emb-roll-attempts', '3')), readSelect('emb-roll-confirmed', 'no') === 'yes', readSelect('emb-roll-enabled', 'yes') === 'yes')); onComplete('rollback'); }}>Apply rollback inputs</Button>
        <Button size="sm" onClick={() => { setRoll(rollbackImage(3, false, true)); onComplete('rollback'); }}>Rollback after 3 failed boots</Button>
        <Button size="sm" variant="secondary" onClick={() => setRoll(rollbackImage(3, false, false))}>Reject disabled rollback</Button>
      </LabFrame>
    </>
  );
}

function ReliabilityLabs({ onComplete }: { onComplete: (id: EmbLabId) => void }) {
  const [edge, setEdge] = useState<EmbLabResult | null>(null);
  const [fail, setFail] = useState<EmbLabResult | null>(null);
  const [perf, setPerf] = useState<EmbLabResult | null>(null);
  return (
    <>
      <LabFrame title="Edge-versus-Cloud Processing Simulator" objective="Compare learner-supplied local and cloud times. These are not measurements." expected="12 ms local is shorter than 80 ms cloud. Offline keeps the local path." result={edge} onReset={() => setEdge(null)}>
        <label className="text-xs">Local ms<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="12" id="emb-edge-local" aria-label="Local processing milliseconds" /></label>
        <label className="text-xs">Cloud ms<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="80" id="emb-edge-cloud" aria-label="Cloud processing milliseconds" /></label>
        <label className="text-xs">Offline<select className="ml-2 rounded border px-2 py-1" defaultValue="no" id="emb-edge-offline" aria-label="Edge offline"><option value="no">no</option><option value="yes">yes</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setEdge(edgeVersusCloud(Number(readInput('emb-edge-local', '12')), Number(readInput('emb-edge-cloud', '80')), readSelect('emb-edge-offline', 'no') === 'yes')); onComplete('edge-cloud'); }}>Compare edge inputs</Button>
        <Button size="sm" onClick={() => { setEdge(edgeVersusCloud(12, 80, false)); onComplete('edge-cloud'); }}>Compare 12 ms and 80 ms</Button>
        <Button size="sm" variant="secondary" onClick={() => setEdge(edgeVersusCloud(12, 80, true))}>Offline local path</Button>
      </LabFrame>
      <LabFrame title="Embedded Failure Recovery Simulator" objective="Model watchdog and brownout recovery. This does not reset a board." expected="A hang longer than the watchdog produces a watchdog reset. A brownout flag produces a brownout reset." result={fail} onReset={() => setFail(null)}>
        <label className="text-xs">Watchdog ms<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="100" id="emb-fail-wd" aria-label="Watchdog milliseconds" /></label>
        <label className="text-xs">Hang ms<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="150" id="emb-fail-hang" aria-label="Hang milliseconds" /></label>
        <label className="text-xs">Brownout<select className="ml-2 rounded border px-2 py-1" defaultValue="no" id="emb-fail-brown" aria-label="Brownout flag"><option value="no">no</option><option value="yes">yes</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setFail(recoverFailure(Number(readInput('emb-fail-wd', '100')), Number(readInput('emb-fail-hang', '150')), readSelect('emb-fail-brown', 'no') === 'yes')); onComplete('failure-recovery'); }}>Apply recovery inputs</Button>
        <Button size="sm" onClick={() => { setFail(recoverFailure(100, 150, false)); onComplete('failure-recovery'); }}>Hang past watchdog</Button>
        <Button size="sm" variant="secondary" onClick={() => setFail(recoverFailure(100, 40, true))}>Brownout reset</Button>
      </LabFrame>
      <LabFrame title="Embedded System Performance Analyzer" objective="Check teaching CPU, ISR, and queue values. This is not a hardware benchmark." expected="CPU 40, ISR 8, and queue 3 of 8 is accepted. Queue depth above size is rejected." result={perf} onReset={() => setPerf(null)}>
        <label className="text-xs">CPU percent<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="40" id="emb-perf-cpu" aria-label="CPU percent" /></label>
        <label className="text-xs">ISR percent<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="8" id="emb-perf-isr" aria-label="ISR percent" /></label>
        <label className="text-xs">Queue depth<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="3" id="emb-perf-depth" aria-label="Queue depth" /></label>
        <label className="text-xs">Queue size<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="8" id="emb-perf-size" aria-label="Queue size" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setPerf(analyzePerformance(Number(readInput('emb-perf-cpu', '40')), Number(readInput('emb-perf-isr', '8')), Number(readInput('emb-perf-depth', '3')), Number(readInput('emb-perf-size', '8')))); onComplete('perf-analyzer'); }}>Analyze performance inputs</Button>
        <Button size="sm" onClick={() => { setPerf(analyzePerformance(40, 8, 3, 8)); onComplete('perf-analyzer'); }}>Healthy teaching load</Button>
        <Button size="sm" variant="secondary" onClick={() => setPerf(analyzePerformance(40, 8, 9, 8))}>Reject queue overflow</Button>
      </LabFrame>
    </>
  );
}
