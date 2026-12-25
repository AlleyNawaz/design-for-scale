import { Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { convertInt8 } from '@/domain/lab-engines';

interface Instruction {
  pc: number;
  op: string;
  desc: string;
  apply: (state: { acc: number; mem0: number; halted: boolean }) => {
    acc: number;
    mem0: number;
    halted: boolean;
  };
}

const PROGRAM: Instruction[] = [
  { pc: 0, op: 'LOAD 10', desc: 'Fetch literal 10 into Accumulator register', apply: (s) => ({ ...s, acc: 10 }) },
  { pc: 1, op: 'ADD 32', desc: 'ALU adds 32 to Accumulator (10 + 32)', apply: (s) => ({ ...s, acc: s.acc + 32 }) },
  { pc: 2, op: 'STORE [0x00]', desc: 'Write Accumulator value into RAM slot 0x00', apply: (s) => ({ ...s, mem0: s.acc }) },
  { pc: 3, op: 'SUB 12', desc: 'ALU subtracts 12 from Accumulator', apply: (s) => ({ ...s, acc: s.acc - 12 }) },
  { pc: 4, op: 'HALT', desc: 'Stop instruction cycle', apply: (s) => ({ ...s, halted: true }) },
];

export function CpuArchitectureLab() {
  const [rawNum, setRawNum] = useState('42');
  const [pc, setPc] = useState(0);
  const [phase, setPhase] = useState<'FETCH' | 'DECODE' | 'EXECUTE'>('FETCH');
  const [regs, setRegs] = useState({ acc: 0, mem0: 0, halted: false });
  const [lastTrace, setLastTrace] = useState('Press Step Cycle to trace Fetch → Decode → Execute.');

  const rep = convertInt8(Number(rawNum));
  const current = PROGRAM[Math.min(pc, PROGRAM.length - 1)];

  const stepCycle = () => {
    if (regs.halted) return;
    if (phase === 'FETCH') {
      setLastTrace(`FETCH: Control unit reads instruction at PC=${current.pc} (${current.op}) into IR.`);
      setPhase('DECODE');
    } else if (phase === 'DECODE') {
      setLastTrace(`DECODE: Opcode parsed — ${current.desc}.`);
      setPhase('EXECUTE');
    } else {
      const next = current.apply(regs);
      setRegs(next);
      setLastTrace(`EXECUTE: Completed ${current.op}. ACC=${next.acc}, MEM[0x00]=${next.mem0}.`);
      if (!next.halted) setPc((p) => p + 1);
      setPhase('FETCH');
    }
  };

  const resetCpu = () => {
    setPc(0);
    setPhase('FETCH');
    setRegs({ acc: 0, mem0: 0, halted: false });
    setLastTrace('CPU reset. PC=0, ACC=0, MEM[0x00]=0.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Number systems & two's complement */}
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-4">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            8-bit signed integer &amp; Two’s Complement
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Enter any value from -128 to 127 (try 130 or -129 to observe 8-bit clamping/overflow).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="int8-input" className="text-xs font-medium text-[var(--text-secondary)] shrink-0">
            Decimal:
          </label>
          <Input
            id="int8-input"
            type="number"
            value={rawNum}
            onChange={(e) => setRawNum(e.target.value)}
            className="h-8 max-w-[140px] font-mono-tabular text-xs"
          />
          {rep.overflowed ? <Badge tone="danger">Overflow clamped</Badge> : <Badge tone="ok">In range</Badge>}
        </div>

        <div className="grid grid-cols-8 gap-1.5" aria-label="8-bit binary representation">
          {rep.binary8.split('').map((bit, i) => (
            <div
              key={i}
              className="flex flex-col items-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2"
            >
              <span className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">{bit}</span>
              <span className="font-mono-tabular text-[9px] text-[var(--text-muted)]">
                {i === 0 ? '-128' : String(Math.pow(2, 7 - i))}
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
            <div className="text-[10px] text-[var(--text-muted)]">Hex</div>
            <div className="mt-0.5 font-mono-tabular font-semibold text-[var(--accent)]">{rep.hex}</div>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
            <div className="text-[10px] text-[var(--text-muted)]">Signed</div>
            <div className="mt-0.5 font-mono-tabular font-semibold text-[var(--text-primary)]">{rep.decimal}</div>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
            <div className="text-[10px] text-[var(--text-muted)]">Unsigned view</div>
            <div className="mt-0.5 font-mono-tabular font-semibold text-[var(--accent-secondary)]">{rep.unsignedByte}</div>
          </div>
        </div>
        <p className="text-xs text-[var(--text-muted)]">{rep.twosComplementNote}</p>
      </section>

      {/* Fetch-Decode-Execute simulator */}
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              CPU Fetch → Decode → Execute stepper
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Watch the program counter (PC), accumulator (ACC), and memory mutate cycle by cycle.
            </p>
          </div>
          <Badge tone={regs.halted ? 'ok' : 'accent'} className="font-mono-tabular shrink-0">
            {regs.halted ? 'HALTED' : phase}
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
            <div className="text-[10px] text-[var(--text-muted)]">PC</div>
            <div className="mt-0.5 font-mono-tabular text-base font-semibold text-[var(--text-primary)]">{pc}</div>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
            <div className="text-[10px] text-[var(--text-muted)]">ACC</div>
            <div className="mt-0.5 font-mono-tabular text-base font-semibold text-[var(--accent)]">{regs.acc}</div>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
            <div className="text-[10px] text-[var(--text-muted)]">MEM[0x00]</div>
            <div className="mt-0.5 font-mono-tabular text-base font-semibold text-[var(--status-ok)]">{regs.mem0}</div>
          </div>
        </div>

        <div className="flex flex-col gap-1 font-mono-tabular text-xs">
          {PROGRAM.map((ins) => (
            <div
              key={ins.pc}
              className={`flex items-center justify-between rounded-[var(--radius-sm)] border px-2.5 py-1.5 ${
                ins.pc === pc
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]'
              }`}
            >
              <span>{ins.pc}: {ins.op}</span>
              <span className="hidden sm:inline text-[11px]">{ins.desc}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="primary" size="sm" onClick={stepCycle} disabled={regs.halted}>
            <Play className="h-3.5 w-3.5" />
            <span>Step cycle</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={resetCpu}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </Button>
        </div>

        <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs text-[var(--text-secondary)]">
          {lastTrace}
        </div>
      </section>
    </div>
  );
}
