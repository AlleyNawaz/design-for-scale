/** Deterministic educational logic gates and small combinational blocks. */

export type LogicGate = 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR' | 'XNOR';
export type Bit = 0 | 1;

export function asBit(value: number): Bit | null {
  if (value === 0 || value === 1) return value;
  return null;
}

export function evalGate(gate: LogicGate, a: Bit, b: Bit = 0): Bit {
  switch (gate) {
    case 'AND':
      return a === 1 && b === 1 ? 1 : 0;
    case 'OR':
      return a === 1 || b === 1 ? 1 : 0;
    case 'NOT':
      return a === 1 ? 0 : 1;
    case 'NAND':
      return a === 1 && b === 1 ? 0 : 1;
    case 'NOR':
      return a === 1 || b === 1 ? 0 : 1;
    case 'XOR':
      return a !== b ? 1 : 0;
    case 'XNOR':
      return a === b ? 1 : 0;
  }
}

export function truthTable(gate: LogicGate): Array<{ a: Bit; b: Bit | null; out: Bit }> {
  if (gate === 'NOT') {
    return [
      { a: 0, b: null, out: evalGate(gate, 0) },
      { a: 1, b: null, out: evalGate(gate, 1) },
    ];
  }
  const rows: Array<{ a: Bit; b: Bit | null; out: Bit }> = [];
  for (const a of [0, 1] as Bit[]) {
    for (const b of [0, 1] as Bit[]) {
      rows.push({ a, b, out: evalGate(gate, a, b) });
    }
  }
  return rows;
}

export function halfAdder(a: Bit, b: Bit): { sum: Bit; carry: Bit } {
  return { sum: evalGate('XOR', a, b), carry: evalGate('AND', a, b) };
}

export function fullAdder(a: Bit, b: Bit, carryIn: Bit): { sum: Bit; carry: Bit } {
  const first = halfAdder(a, b);
  const second = halfAdder(first.sum, carryIn);
  return { sum: second.sum, carry: evalGate('OR', first.carry, second.carry) };
}

export function mux2(select: Bit, whenZero: Bit, whenOne: Bit): Bit {
  return select === 0 ? whenZero : whenOne;
}

export function decoder2(a: Bit, b: Bit): [Bit, Bit, Bit, Bit] {
  const index = (a << 1) | b;
  return [index === 0 ? 1 : 0, index === 1 ? 1 : 0, index === 2 ? 1 : 0, index === 3 ? 1 : 0];
}

/** Teaching circuit: (A AND B) OR C */
export function andOrCircuit(a: Bit, b: Bit, c: Bit): { andOut: Bit; out: Bit } {
  const andOut = evalGate('AND', a, b);
  return { andOut, out: evalGate('OR', andOut, c) };
}

export function deMorganAnd(a: Bit, b: Bit): { left: Bit; right: Bit; equal: boolean } {
  const left = evalGate('NOT', evalGate('AND', a, b));
  const right = evalGate('OR', evalGate('NOT', a), evalGate('NOT', b));
  return { left, right, equal: left === right };
}

/** D flip-flop: Q follows D only on a rising clock edge. */
export function dFlipFlop(risingEdge: boolean, d: Bit, previousQ: Bit): Bit {
  return risingEdge ? d : previousQ;
}

export function counter2(risingEdge: boolean, enable: Bit, q1: Bit, q0: Bit): { q1: Bit; q0: Bit } {
  if (!risingEdge || enable === 0) return { q1, q0 };
  const next = ((q1 << 1) | q0) + 1;
  return { q1: ((next >> 1) & 1) as Bit, q0: (next & 1) as Bit };
}

export function comparator2(a1: Bit, a0: Bit, b1: Bit, b0: Bit): { equal: boolean; greater: boolean; less: boolean } {
  const left = (a1 << 1) | a0;
  const right = (b1 << 1) | b0;
  return { equal: left === right, greater: left > right, less: left < right };
}
