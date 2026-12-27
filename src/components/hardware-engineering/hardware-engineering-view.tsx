import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import {
  CPU_ISA_DOCS,
  HARDWARE_COURSE_MODULES,
  HARDWARE_INTERVIEW_PROMPTS,
  HARDWARE_JOURNEY,
  HARDWARE_LESSON_DEPTH,
  HARDWARE_LESSON_LINKS,
  HARDWARE_PATHS,
  HARDWARE_REFERENCES,
  HARDWARE_SIMULATION_LABEL,
  addSigned,
  amdahl,
  andOrCircuit,
  applyMask,
  cpuTime,
  createCpu,
  createMesi,
  createPipeline,
  dFlipFlop,
  DEFAULT_CACHE_ADDRESSES,
  DEFAULT_CACHE_CONFIG,
  decoder2,
  endianBytes,
  estimateHierarchy,
  evalGate,
  fullAdder,
  halfAdder,
  inspectFloat32,
  ipcFromCpi,
  loadHardwareEngineeringProgress,
  mappingName,
  masteryFromHardwareEngineering,
  memoryBandwidth,
  mux2,
  parseBinary,
  parseCacheAddresses,
  parseDecimal,
  parseHex,
  parseOctal,
  representInt,
  saveHardwareEngineeringProgress,
  signExtend,
  simulateCache,
  simulateGpu,
  simulateIo,
  stepCpu,
  stepMesi,
  stepPipeline,
  truthTable,
  type Bit,
  type CacheConfig,
  type HardwareEngineeringProgress,
  type LogicGate,
  type MesiState,
} from '@/domain/hardware-engineering';

const SECTIONS = [
  'Learn',
  'Logic',
  'Numbers',
  'CPU',
  'Pipeline',
  'Cache',
  'Coherence',
  'Hierarchy',
  'Performance',
  'IO',
  'GPU',
  'Paths',
  'Interview',
  'Sources',
] as const;

type Section = (typeof SECTIONS)[number];

function markLab(progress: HardwareEngineeringProgress, id: string): HardwareEngineeringProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function HardwareEngineeringView({
  onOpenLesson,
  onOpenCase,
  onOpenStudio,
  onOpenLab,
  onOpenOs,
  onOpenLanguage,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenLab: (labId: string) => void;
  onOpenOs: () => void;
  onOpenLanguage: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [progress, setProgress] = useState<HardwareEngineeringProgress>(() => loadHardwareEngineeringProgress());
  const mastery = masteryFromHardwareEngineering(progress);

  const persist = (next: HardwareEngineeringProgress) => {
    setProgress(next);
    saveHardwareEngineeringProgress(next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Computer architecture</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Learn how processors execute instructions, how memory hierarchies behave, and how hardware choices affect software.
              Laboratories use documented teaching models. They do not execute real machine code, synthesize FPGA bitstreams, or report measured benchmarks.
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Computer architecture sections">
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
            <LearnSection
              onOpenLesson={onOpenLesson}
              onOpenCase={onOpenCase}
              onOpenStudio={onOpenStudio}
              onOpenLab={onOpenLab}
              onOpenOs={onOpenOs}
              onOpenLanguage={onOpenLanguage}
              onOpenNotes={onOpenNotes}
              onOpenCurriculum={onOpenCurriculum}
            />
          ) : null}
          {section === 'Logic' ? <LogicSection onComplete={() => persist({ ...markLab(progress, 'logic'), logicCompleted: true })} /> : null}
          {section === 'Numbers' ? <NumbersSection onComplete={() => persist({ ...markLab(progress, 'numbers'), numbersCompleted: true })} /> : null}
          {section === 'CPU' ? <CpuSection onComplete={() => persist({ ...markLab(progress, 'cpu'), cpuCompleted: true })} /> : null}
          {section === 'Pipeline' ? <PipelineSection onComplete={() => persist({ ...markLab(progress, 'pipeline'), pipelineCompleted: true })} /> : null}
          {section === 'Cache' ? <CacheSection onComplete={() => persist({ ...markLab(progress, 'cache'), cacheCompleted: true })} /> : null}
          {section === 'Coherence' ? <CoherenceSection onComplete={() => persist({ ...markLab(progress, 'coherence'), coherenceCompleted: true })} /> : null}
          {section === 'Hierarchy' ? <HierarchySection onComplete={() => persist({ ...markLab(progress, 'hierarchy'), hierarchyCompleted: true })} /> : null}
          {section === 'Performance' ? <PerformanceSection onComplete={() => persist({ ...markLab(progress, 'performance'), performanceCompleted: true })} /> : null}
          {section === 'IO' ? <IoSection onComplete={() => persist({ ...markLab(progress, 'io'), ioCompleted: true })} /> : null}
          {section === 'GPU' ? <GpuSection onComplete={() => persist({ ...markLab(progress, 'gpu'), gpuCompleted: true })} /> : null}
          {section === 'Paths' ? <PathsSection onOpenLesson={onOpenLesson} /> : null}
          {section === 'Interview' ? <InterviewSection onOpenInterviews={onOpenInterviews} /> : null}
          {section === 'Sources' ? <SourcesSection onOpenCase={onOpenCase} /> : null}
        </div>
      </div>
    </div>
  );
}

function LearnSection({
  onOpenLesson,
  onOpenCase,
  onOpenStudio,
  onOpenLab,
  onOpenOs,
  onOpenLanguage,
  onOpenNotes,
  onOpenCurriculum,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenLab: (labId: string) => void;
  onOpenOs: () => void;
  onOpenLanguage: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
}) {
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Learning journey</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[var(--text-secondary)]">
          {HARDWARE_JOURNEY.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
        <p className="mt-3 text-[var(--text-secondary)]">{HARDWARE_SIMULATION_LABEL}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => onOpenLab('cpu-architecture')}>Open the existing CPU cycle lab</Button>
          <Button size="sm" variant="secondary" onClick={onOpenOs}>Open operating systems</Button>
          <Button size="sm" variant="secondary" onClick={onOpenLanguage}>Open language engineering</Button>
          <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Project Studio</Button>
          <Button size="sm" variant="secondary" onClick={onOpenNotes}>Open notes</Button>
          <Button size="sm" variant="secondary" onClick={onOpenCurriculum}>Open curriculum</Button>
          <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-cache-levels-hypothetical')}>Open a cache case</Button>
        </div>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Published lessons reused</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {HARDWARE_LESSON_LINKS.map((lesson) => (
            <Button key={lesson.id} size="sm" variant="secondary" onClick={() => onOpenLesson(lesson.id)}>
              {lesson.id}: {lesson.title}
            </Button>
          ))}
        </div>
      </section>
      {HARDWARE_COURSE_MODULES.map((module) => {
        const depth = HARDWARE_LESSON_DEPTH[module.id];
        return (
          <article key={module.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-base font-semibold">{module.title}</h2>
            <p className="mt-2 text-[var(--text-secondary)]">{module.simple}</p>
            <p className="mt-2">{module.technical}</p>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">Objectives: {module.objectives.join(' ')}</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">Prerequisites: {module.prerequisites.join(', ')}</p>
            <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">
              {module.terms.map((term) => (
                <li key={term.term}><span className="font-medium text-[var(--text-primary)]">{term.term}.</span> {term.meaning}</li>
              ))}
            </ul>
            <p className="mt-2 text-xs">Diagram: {module.diagram.join(' -> ')}</p>
            <p className="mt-1 text-xs">Example: {module.example}</p>
            <p className="mt-1 font-mono text-xs whitespace-pre-wrap">{module.code}</p>
            <p className="mt-1 text-xs">Use case: {module.useCase}</p>
            <p className="mt-1 text-xs">Steps: {module.steps.join(' ')}</p>
            <p className="mt-1 text-xs">Mistakes: {module.mistakes.join(' ')}</p>
            <p className="mt-1 text-xs">Exercise: {module.exercise}</p>
            <p className="mt-1 text-xs">Check: {module.assessment}</p>
            <p className="mt-1 text-xs">Interview: {module.interview}</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">Further reading: {module.reading}</p>
            {depth ? (
              <div className="mt-3 space-y-2 text-xs">
                <p><span className="font-medium">What is the problem?</span> {depth.problem}</p>
                <p><span className="font-medium">Why does the problem exist?</span> {depth.why}</p>
                <p><span className="font-medium">What is the underlying mechanism?</span> {depth.mechanism}</p>
                <p><span className="font-medium">How does the hardware solve it?</span> {depth.hardware}</p>
                <p><span className="font-medium">What are the trade-offs?</span> {depth.tradeoffs}</p>
                <p><span className="font-medium">Where is it used?</span> {depth.used}</p>
                <p><span className="font-medium">What can go wrong?</span> {depth.failure}</p>
                <p><span className="font-medium">How can an engineer investigate it?</span> {depth.investigate}</p>
              </div>
            ) : null}
            {module.id === 'hdl' ? (
              <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 font-mono text-xs">
{`module full_adder(input a, input b, input cin, output sum, output cout);
  assign sum = a ^ b ^ cin;
  assign cout = (a & b) | (a & cin) | (b & cin);
endmodule

// Illustrative testbench vector: a=1, b=1, cin=0 expects sum=0, cout=1.
// This listing is not synthesized and is not an FPGA bitstream.`}
              </pre>
            ) : null}
          </article>
        );
      })}
    </>
  );
}

function LogicSection({ onComplete }: { onComplete: () => void }) {
  const [gate, setGate] = useState<LogicGate>('AND');
  const [a, setA] = useState<Bit>(0);
  const [b, setB] = useState<Bit>(0);
  const [c, setC] = useState<Bit>(0);
  const [select, setSelect] = useState<Bit>(0);
  const [q, setQ] = useState<Bit>(0);
  const [d, setD] = useState<Bit>(1);
  const out = evalGate(gate, a, gate === 'NOT' ? 0 : b);
  const circuit = andOrCircuit(a, b, c);
  const adder = fullAdder(a, b, c);
  const half = halfAdder(a, b);
  const mux = mux2(select, a, b);
  const decoded = decoder2(a, b);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Digital logic simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{HARDWARE_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {(['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'] as LogicGate[]).map((item) => (
          <Button key={item} size="sm" variant={gate === item ? 'primary' : 'secondary'} onClick={() => setGate(item)}>{item}</Button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setA(a === 0 ? 1 : 0)}>A = {a}</Button>
        {gate !== 'NOT' ? <Button size="sm" onClick={() => setB(b === 0 ? 1 : 0)}>B = {b}</Button> : null}
        <Button size="sm" onClick={() => setC(c === 0 ? 1 : 0)}>C = {c}</Button>
        <Button size="sm" onClick={() => setSelect(select === 0 ? 1 : 0)}>Select = {select}</Button>
        <Button size="sm" onClick={() => setD(d === 0 ? 1 : 0)}>D = {d}</Button>
        <Button size="sm" variant="secondary" onClick={() => setQ(dFlipFlop(true, d, q))}>Clock the register</Button>
      </div>
      <p className="mt-3">Gate output: {out}</p>
      <p className="mt-1">Circuit (A AND B) OR C = {circuit.out}</p>
      <p className="mt-1 text-xs">Half adder sum {half.sum}, carry {half.carry}. Full adder sum {adder.sum}, carry {adder.carry}.</p>
      <p className="mt-1 text-xs">2-to-1 mux output {mux}. Decoder lines {decoded.join(' ')}.</p>
      <p className="mt-1 text-xs">Clocked register Q = {q}. Q changes only when Clock the register is pressed.</p>
      <h3 className="mt-3 text-sm font-semibold">Truth table</h3>
      <div className="mt-2 overflow-x-auto">
        <table className="min-w-[240px] text-left text-xs">
          <thead><tr><th className="pr-3">A</th><th className="pr-3">B</th><th>Out</th></tr></thead>
          <tbody>
            {truthTable(gate).map((row) => (
              <tr key={`${row.a}-${row.b}`}><td className="pr-3">{row.a}</td><td className="pr-3">{row.b ?? '-'}</td><td>{row.out}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record logic lab</Button>
    </section>
  );
}

function NumbersSection({ onComplete }: { onComplete: () => void }) {
  const [decimal, setDecimal] = useState('130');
  const [binary, setBinary] = useState('11111011');
  const [hex, setHex] = useState('0x7F');
  const [octal, setOctal] = useState('0o52');
  const [width, setWidth] = useState<8 | 16 | 32>(8);
  const [addend, setAddend] = useState('1');
  const [floatRaw, setFloatRaw] = useState('0.1');
  const [endian, setEndian] = useState<'little' | 'big'>('little');
  const parsed = parseDecimal(decimal);
  const signed = parsed.ok && parsed.value !== null ? representInt(parsed.value, width, true) : null;
  const unsigned = parsed.ok && parsed.value !== null ? representInt(parsed.value, width, false) : null;
  const sum = parsed.ok && parsed.value !== null && parseDecimal(addend).ok && parseDecimal(addend).value !== null
    ? addSigned(parsed.value, parseDecimal(addend).value as number, width === 32 ? 32 : width)
    : null;
  const floatValue = Number(floatRaw);
  const floatInfo = Number.isFinite(floatValue) || floatRaw.trim() === 'Infinity' || floatRaw.trim() === '-Infinity' || floatRaw.trim() === 'NaN'
    ? inspectFloat32(floatRaw.trim() === 'NaN' ? Number.NaN : floatRaw.trim() === 'Infinity' ? Number.POSITIVE_INFINITY : floatRaw.trim() === '-Infinity' ? Number.NEGATIVE_INFINITY : floatValue)
    : null;
  const mask = parsed.ok && parsed.value !== null ? applyMask(parsed.value, 0xff) : null;
  const extended = parsed.ok && parsed.value !== null ? signExtend(parsed.value, 8, 16) : null;
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Number representation workbench</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Two complement wrap is modular. The older Practice lab still clamps out-of-range values.</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <Field label="Decimal" htmlFor="hw-dec"><Input id="hw-dec" value={decimal} onChange={(event) => setDecimal(event.target.value)} /></Field>
        <Field label="Binary" htmlFor="hw-bin"><Input id="hw-bin" value={binary} onChange={(event) => setBinary(event.target.value)} /></Field>
        <Field label="Hexadecimal" htmlFor="hw-hex"><Input id="hw-hex" value={hex} onChange={(event) => setHex(event.target.value)} /></Field>
        <Field label="Octal" htmlFor="hw-oct"><Input id="hw-oct" value={octal} onChange={(event) => setOctal(event.target.value)} /></Field>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {([8, 16, 32] as const).map((item) => (
          <Button key={item} size="sm" variant={width === item ? 'primary' : 'secondary'} onClick={() => setWidth(item)}>{item}-bit</Button>
        ))}
      </div>
      <p className="mt-2 text-xs">Binary parse: {parseBinary(binary).ok ? `${parseBinary(binary).value} decimal` : parseBinary(binary).error}</p>
      <p className="mt-1 text-xs">Hex parse: {parseHex(hex).ok ? `${parseHex(hex).value} decimal` : parseHex(hex).error}</p>
      <p className="mt-1 text-xs">Octal parse: {parseOctal(octal).ok ? `${parseOctal(octal).value} decimal` : parseOctal(octal).error}</p>
      {signed && unsigned ? (
        <div className="mt-3 space-y-1 text-xs">
          <p>Signed {width}-bit stored value: {signed.stored}. Bits {signed.binary}. Overflow {signed.overflowed ? 'yes' : 'no'}.</p>
          <p>Unsigned {width}-bit stored value: {unsigned.stored}. Bits {unsigned.binary}.</p>
          <p>Sign-extended 8-bit reading to 16 bits: {extended?.stored}. Bits {extended?.binary}.</p>
          <p>Low 8-bit mask: {mask?.result}. Bits {mask?.binary.slice(-8)}.</p>
          <p>Endian bytes of the 32-bit pattern: {endianBytes(parsed.value ?? 0, endian).join(' ')}.</p>
        </div>
      ) : (
        <p className="mt-3 text-xs">{parsed.error}</p>
      )}
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label="Add to decimal" htmlFor="hw-add"><Input id="hw-add" value={addend} onChange={(event) => setAddend(event.target.value)} /></Field>
        <Field label="IEEE 754 input" htmlFor="hw-float"><Input id="hw-float" value={floatRaw} onChange={(event) => setFloatRaw(event.target.value)} /></Field>
      </div>
      {sum ? <p className="mt-2 text-xs">Signed add stored {sum.stored}. Overflow {sum.overflowed ? 'yes' : 'no'}.</p> : null}
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant={endian === 'little' ? 'primary' : 'secondary'} onClick={() => setEndian('little')}>Little endian</Button>
        <Button size="sm" variant={endian === 'big' ? 'primary' : 'secondary'} onClick={() => setEndian('big')}>Big endian</Button>
      </div>
      {floatInfo ? (
        <p className="mt-3 text-xs">IEEE 754 binary32 stores {String(floatInfo.stored)}. Kind {floatInfo.kind}. Sign {floatInfo.sign}. Exponent {floatInfo.exponent}. Fraction {floatInfo.fraction}. {floatInfo.roundingNote}</p>
      ) : (
        <p className="mt-3 text-xs">Enter a finite number, Infinity, -Infinity, or NaN.</p>
      )}
      <Button className="mt-3" size="sm" onClick={onComplete}>Record numbers lab</Button>
    </section>
  );
}

function CpuSection({ onComplete }: { onComplete: () => void }) {
  const [cpu, setCpu] = useState(() => createCpu());
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">CPU instruction execution simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">ISA dfs-cpu-v1. {cpu.label}</p>
      <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">
        {CPU_ISA_DOCS.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <p className="mt-2 font-mono text-xs">PC={cpu.pc} phase={cpu.phase} IR={cpu.ir ? cpu.ir.op : 'empty'} ALU={cpu.aluOut} zero={cpu.zero ? 1 : 0}</p>
      <p className="mt-1 font-mono text-xs">R0={cpu.registers[0]} R1={cpu.registers[1]} R2={cpu.registers[2]} R3={cpu.registers[3]}</p>
      <p className="mt-1 text-xs">Memory: {cpu.memory.join(', ')}</p>
      <ol className="mt-2 list-decimal pl-5 text-xs">
        {cpu.program.map((instr, index) => (
          <li key={`${instr.op}-${index}`}>{instr.op} {instr.rd ?? ''} {instr.rs ?? ''} {instr.rt ?? ''} {instr.imm ?? ''}</li>
        ))}
      </ol>
      <p className="mt-2 text-xs">{cpu.trace[cpu.trace.length - 1]}</p>
      {cpu.error ? <p className="mt-2 text-xs text-[var(--status-danger)]">{cpu.error}</p> : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setCpu(stepCpu(cpu))}>Step CPU</Button>
        <Button size="sm" variant="secondary" onClick={() => setCpu(createCpu())}>Reset CPU</Button>
        <Button size="sm" variant="secondary" onClick={onComplete}>Record CPU lab</Button>
      </div>
    </section>
  );
}

function PipelineSection({ onComplete }: { onComplete: () => void }) {
  const [forwarding, setForwarding] = useState(false);
  const [predictTaken, setPredictTaken] = useState(false);
  const [pipe, setPipe] = useState(() => createPipeline(false, false));
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">CPU pipeline simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{HARDWARE_SIMULATION_LABEL} One instruction still occupies five stages. The pipeline raises throughput, not the latency of a single instruction.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant={forwarding ? 'secondary' : 'primary'} onClick={() => { setForwarding(false); setPipe(createPipeline(false, predictTaken)); }}>Forwarding off</Button>
        <Button size="sm" variant={forwarding ? 'primary' : 'secondary'} onClick={() => { setForwarding(true); setPipe(createPipeline(true, predictTaken)); }}>Forwarding on</Button>
        <Button size="sm" variant={predictTaken ? 'secondary' : 'primary'} onClick={() => { setPredictTaken(false); setPipe(createPipeline(forwarding, false)); }}>Predict not taken</Button>
        <Button size="sm" variant={predictTaken ? 'primary' : 'secondary'} onClick={() => { setPredictTaken(true); setPipe(createPipeline(forwarding, true)); }}>Predict taken</Button>
        <Button size="sm" onClick={() => setPipe(stepPipeline(pipe))}>Step pipeline</Button>
        <Button size="sm" variant="secondary" onClick={onComplete}>Record pipeline lab</Button>
      </div>
      <p className="mt-3 text-xs">Cycle {pipe.cycle}. Stalls {pipe.stalledCycles}. Flushed {pipe.flushed}. Utilization {pipe.utilization}.</p>
      <p className="mt-1 text-xs">{pipe.note}</p>
      <div className="mt-3 overflow-x-auto">
        <table className="min-w-[420px] text-left text-xs">
          <thead>
            <tr>
              <th className="pr-3">Instruction</th>
              <th className="pr-3">IF</th>
              <th className="pr-3">ID</th>
              <th className="pr-3">EX</th>
              <th className="pr-3">MEM</th>
              <th>WB</th>
            </tr>
          </thead>
          <tbody>
            {pipe.program.map((instr) => {
              const slot = pipe.inFlight.find((item) => item.instrId === instr.id);
              const done = pipe.completed.includes(instr.id);
              return (
                <tr key={instr.id}>
                  <td className="pr-3">{instr.id} {instr.text}</td>
                  {(['IF', 'ID', 'EX', 'MEM', 'WB'] as const).map((stage) => (
                    <td key={stage} className="pr-3">{done ? 'done' : slot?.stage === stage ? 'busy' : ''}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function CacheSection({ onComplete }: { onComplete: () => void }) {
  const [config, setConfig] = useState<CacheConfig>(DEFAULT_CACHE_CONFIG);
  const [addressText, setAddressText] = useState(DEFAULT_CACHE_ADDRESSES.join(', '));
  const [ran, setRan] = useState(false);
  const parsed = parseCacheAddresses(addressText);
  const result = useMemo(
    () => (parsed.ok ? simulateCache(config, parsed.addresses) : simulateCache(config, [])),
    [config, parsed.ok, parsed.addresses],
  );
  const lineCount = config.capacityBytes / config.lineSize;
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Cache simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{HARDWARE_SIMULATION_LABEL} This laboratory models reads. Write-through and write-back are explained in the cache module.</p>
      <div className="mt-3 grid gap-3 md:grid-cols-4">
        <Field label="Capacity bytes" htmlFor="cache-cap"><Input id="cache-cap" value={String(config.capacityBytes)} onChange={(event) => setConfig({ ...config, capacityBytes: Number(event.target.value) })} /></Field>
        <Field label="Line size" htmlFor="cache-line"><Input id="cache-line" value={String(config.lineSize)} onChange={(event) => setConfig({ ...config, lineSize: Number(event.target.value) })} /></Field>
        <Field label="Associativity" htmlFor="cache-assoc"><Input id="cache-assoc" value={String(config.associativity)} onChange={(event) => setConfig({ ...config, associativity: Number(event.target.value) })} /></Field>
        <Field label="Replacement" htmlFor="cache-repl">
          <select id="cache-repl" className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-sm" value={config.replacement} onChange={(event) => setConfig({ ...config, replacement: event.target.value as CacheConfig['replacement'] })}>
            <option value="lru">LRU</option>
            <option value="fifo">FIFO</option>
            <option value="random">Random</option>
          </select>
        </Field>
      </div>
      <Field label="Access sequence" htmlFor="cache-seq">
        <Input id="cache-seq" value={addressText} onChange={(event) => setAddressText(event.target.value)} />
      </Field>
      <p className="mt-2 text-xs">Mapping: {Number.isFinite(lineCount) ? mappingName(config.associativity, lineCount) : 'invalid'}</p>
      <Button className="mt-3" size="sm" onClick={() => { setRan(true); onComplete(); }}>Run cache sequence</Button>
      {ran ? (
        !parsed.ok ? <p className="mt-3 text-xs">{parsed.error}</p> : result.ok ? (
          <div className="mt-3 text-xs">
            <p>Hit rate {result.hitRate}. Miss rate {result.missRate}. Hits {result.hits}. Misses {result.misses}. Evictions {result.evictions}.</p>
            <ul className="mt-2 list-disc pl-5">
              {result.accesses.map((access, index) => (
                <li key={`${access.address}-${index}`}>Address {access.address}: {access.hit ? 'hit' : 'miss'} in set {access.setIndex}{access.evictedTag !== null ? `, evicted tag ${access.evictedTag}` : ''}</li>
              ))}
            </ul>
            <div className="mt-3 space-y-1">
              {result.lines.map((set, setIndex) => (
                <p key={`set-${setIndex}`}>Set {setIndex}: {set.map((line, way) => `way ${way} ${line.valid ? `tag ${line.tag}` : 'empty'}`).join(', ')}</p>
              ))}
            </div>
          </div>
        ) : <p className="mt-3 text-xs">{result.error}</p>
      ) : null}
    </section>
  );
}

function CoherenceSection({ onComplete }: { onComplete: () => void }) {
  const [cores, setCores] = useState(2);
  const [states, setStates] = useState<MesiState[]>(() => createMesi(2));
  const [log, setLog] = useState<string[]>(['Every core starts Invalid on one shared teaching line.']);
  const issue = (core: number, op: 'read' | 'write') => {
    const result = stepMesi(states, core, op);
    if (result.error) {
      setLog((current) => [...current, result.error ?? 'Invalid core.']);
      return;
    }
    setStates(result.states);
    setLog((current) => [...current, `${result.message} States ${result.states.join(', ')}.`]);
  };
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Cache coherence simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">One shared cache line is modeled. A read miss uses BusRd. A write miss uses BusRdX. This is a teaching protocol, not a vendor coherence implementation.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {[2, 3, 4].map((count) => (
          <Button
            key={count}
            size="sm"
            variant={cores === count ? 'primary' : 'secondary'}
            onClick={() => {
              setCores(count);
              setStates(createMesi(count));
              setLog(['Every core starts Invalid on one shared teaching line.']);
            }}
          >
            {count} cores
          </Button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {states.map((state, core) => (
          <div key={`core-${core}`} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-2">
            <p className="text-xs font-medium">Core {core}: {state}</p>
            <div className="mt-2 flex gap-2">
              <Button size="sm" onClick={() => issue(core, 'read')}>Read</Button>
              <Button size="sm" variant="secondary" onClick={() => issue(core, 'write')}>Write</Button>
            </div>
          </div>
        ))}
      </div>
      <ul className="mt-3 list-disc pl-5 text-xs">
        {log.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
      </ul>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record coherence lab</Button>
    </section>
  );
}

function HierarchySection({ onComplete }: { onComplete: () => void }) {
  const [count, setCount] = useState(8);
  const sequential = estimateHierarchy('sequential', count);
  const random = estimateHierarchy('random', count);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Memory hierarchy simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{sequential.label}</p>
      <Field label="Access count" htmlFor="hier-count">
        <Input id="hier-count" value={String(count)} onChange={(event) => setCount(Number(event.target.value))} />
      </Field>
      {sequential.ok && random.ok ? (
        <>
          <p className="mt-2 text-xs">Sequential average cost {sequential.averageCost}. Random average cost {random.averageCost}.</p>
          <p className="mt-1 text-xs">Levels used: registers, L1, L2, L3, RAM, and storage. Storage is available as a labeled assumption even when this short sequence stays in cache or RAM.</p>
          <ul className="mt-2 list-disc pl-5 text-xs">
            {sequential.accesses.map((access, index) => (
              <li key={`seq-${index}`}>Sequential address {access.address}: {access.level} cost {access.cost}</li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-2 text-xs">{sequential.error ?? random.error}</p>
      )}
      <Button className="mt-3" size="sm" onClick={onComplete}>Record hierarchy lab</Button>
    </section>
  );
}

function PerformanceSection({ onComplete }: { onComplete: () => void }) {
  const [instructionCount, setInstructionCount] = useState('1000000');
  const [cpi, setCpi] = useState('2');
  const [frequency, setFrequency] = useState('1000000000');
  const [parallel, setParallel] = useState('0.75');
  const [shown, setShown] = useState(false);
  const time = cpuTime(Number(instructionCount), Number(cpi), Number(frequency));
  const ipc = ipcFromCpi(Number(cpi));
  const law = amdahl(Number(parallel), 4);
  const bandwidth = memoryBandwidth(1_000_000, 0.002);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Performance calculator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Formulas use instruction count, CPI, frequency, and Amdahl fractions. They are not measured benchmarks.</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label="Instruction count" htmlFor="perf-ic"><Input id="perf-ic" value={instructionCount} onChange={(event) => setInstructionCount(event.target.value)} /></Field>
        <Field label="CPI" htmlFor="perf-cpi"><Input id="perf-cpi" value={cpi} onChange={(event) => setCpi(event.target.value)} /></Field>
        <Field label="Clock frequency Hz" htmlFor="perf-hz"><Input id="perf-hz" value={frequency} onChange={(event) => setFrequency(event.target.value)} /></Field>
        <Field label="Parallel fraction" htmlFor="perf-par"><Input id="perf-par" value={parallel} onChange={(event) => setParallel(event.target.value)} /></Field>
      </div>
      <Button className="mt-3" size="sm" onClick={() => { setShown(true); onComplete(); }}>Calculate CPU time</Button>
      {shown ? (
        <div className="mt-3 space-y-1 text-xs">
          <p>{time.label}</p>
          {time.ok ? time.steps.map((step) => <p key={step}>{step}</p>) : <p>{time.error}</p>}
          {ipc.ok ? ipc.steps.map((step) => <p key={step}>{step}</p>) : <p>{ipc.error}</p>}
          {law.ok ? law.steps.map((step) => <p key={step}>{step}</p>) : <p>{law.error}</p>}
          {bandwidth.steps.map((step) => <p key={step}>{step}</p>)}
        </div>
      ) : null}
    </section>
  );
}

function IoSection({ onComplete }: { onComplete: () => void }) {
  const [mode, setMode] = useState<'polling' | 'interrupt' | 'dma'>('dma');
  const [bytes, setBytes] = useState(4);
  const result = simulateIo(mode, bytes);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Interrupt and DMA simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{HARDWARE_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {(['polling', 'interrupt', 'dma'] as const).map((item) => (
          <Button key={item} size="sm" variant={mode === item ? 'primary' : 'secondary'} onClick={() => setMode(item)}>{item}</Button>
        ))}
      </div>
      <Field label="Teaching bytes" htmlFor="io-bytes">
        <Input id="io-bytes" value={String(bytes)} onChange={(event) => setBytes(Number(event.target.value))} />
      </Field>
      {result.ok ? (
        <>
          <p className="mt-3 text-xs">CPU busy ticks: {result.cpuBusyTicks}. {result.completion}</p>
          <ul className="mt-2 list-disc pl-5 text-xs">
            {result.steps.map((step) => <li key={step.tick}>Tick {step.tick}: {step.note}</li>)}
          </ul>
        </>
      ) : <p className="mt-3 text-xs">{result.error}</p>}
      <Button className="mt-3" size="sm" onClick={onComplete}>Record I/O lab</Button>
    </section>
  );
}

function GpuSection({ onComplete }: { onComplete: () => void }) {
  const [split, setSplit] = useState(8);
  const result = simulateGpu(8, split);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">GPU execution simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Simplified educational model. Transfer and compute costs are assumptions, not GPU benchmarks.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setSplit(8)}>No divergence</Button>
        <Button size="sm" variant="secondary" onClick={() => setSplit(4)}>Split warp</Button>
      </div>
      <p className="mt-3 text-xs">{result.note}</p>
      <p className="mt-1 text-xs">Compute cost {result.computeCost}. Transfer cost {result.transferCost}. Divergent {result.divergent ? 'yes' : 'no'}.</p>
      <ul className="mt-2 list-disc pl-5 text-xs">
        {result.threads.map((thread) => (
          <li key={thread.id}>Thread {thread.id} path {thread.path}</li>
        ))}
      </ul>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record GPU lab</Button>
    </section>
  );
}

function PathsSection({ onOpenLesson }: { onOpenLesson: (lessonId: string) => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Learning paths</h2>
      <div className="mt-3 space-y-3">
        {HARDWARE_PATHS.map((path) => (
          <div key={path.id}>
            <h3 className="text-sm font-semibold">{path.title}</h3>
            <div className="mt-1 flex flex-wrap gap-2">
              {path.lessonIds.map((id) => (
                <Button key={id} size="sm" variant="secondary" onClick={() => onOpenLesson(id)}>{id}</Button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function InterviewSection({ onOpenInterviews }: { onOpenInterviews: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Interview prompts</h2>
      <ul className="mt-2 list-disc pl-5 text-[var(--text-secondary)]">
        {HARDWARE_INTERVIEW_PROMPTS.map((prompt) => <li key={prompt}>{prompt}</li>)}
      </ul>
      <Button className="mt-3" size="sm" onClick={onOpenInterviews}>Open Interviews</Button>
    </section>
  );
}

function SourcesSection({ onOpenCase }: { onOpenCase: (caseId: string) => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Sources and limits</h2>
      <ul className="mt-2 list-disc pl-5 text-[var(--text-secondary)]">
        {HARDWARE_REFERENCES.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-cache-levels-hypothetical')}>Cache levels case</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-false-sharing-hw-hypothetical')}>False sharing case</Button>
      </div>
    </section>
  );
}
