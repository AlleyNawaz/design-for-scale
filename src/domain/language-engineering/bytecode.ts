import {
  DFS_LANG_LIMITS,
  DFS_LANG_NAME,
  type Expr,
  type Program,
  type Stmt,
} from './ast';
import { parseSource } from './parser';

export const BYTECODE_INSTRUCTION_SET = [
  'PUSH_CONST',
  'LOAD',
  'STORE',
  'ADD',
  'SUB',
  'MUL',
  'DIV',
  'EQ',
  'NE',
  'LT',
  'GT',
  'LE',
  'GE',
  'AND',
  'OR',
  'NOT',
  'NEG',
  'JMP',
  'JZ',
  'CALL',
  'RET',
  'PRINT',
  'HALT',
] as const;

export type ByteOp = (typeof BYTECODE_INSTRUCTION_SET)[number];

export interface ByteInstr {
  op: ByteOp;
  arg?: string | number | boolean;
}

export interface BytecodeProgram {
  grammar: typeof DFS_LANG_NAME;
  label: string;
  instructions: ByteInstr[];
  functions: Record<string, { address: number; arity: number; params: string[] }>;
}

export interface VmFrame {
  name: string;
  returnPc: number;
  locals: Record<string, string | number | boolean | null>;
}

export interface VmState {
  pc: number;
  stack: Array<string | number | boolean | null>;
  locals: Record<string, string | number | boolean | null>;
  frames: VmFrame[];
  callStack: string[];
  output: string[];
  halted: boolean;
  error: string | null;
  last: string;
}

class Compiler {
  readonly instructions: ByteInstr[] = [];
  readonly functions: BytecodeProgram['functions'] = {};
  private readonly jumps: Array<{ index: number; label: string }> = [];
  private readonly labels = new Map<string, number>();
  private labelCount = 0;

  emit(op: ByteOp, arg?: string | number | boolean) {
    this.instructions.push({ op, arg });
  }

  label(name: string) {
    this.labels.set(name, this.instructions.length);
  }

  jump(op: 'JMP' | 'JZ', label: string) {
    this.jumps.push({ index: this.instructions.length, label });
    this.emit(op, 0);
  }

  nextLabel(prefix: string) {
    this.labelCount += 1;
    return `${prefix}${this.labelCount}`;
  }

  compileExpr(expr: Expr) {
    switch (expr.kind) {
      case 'literal':
        this.emit('PUSH_CONST', expr.value);
        break;
      case 'variable':
        this.emit('LOAD', expr.name);
        break;
      case 'group':
        this.compileExpr(expr.expr);
        break;
      case 'unary':
        this.compileExpr(expr.expr);
        this.emit(expr.op === '!' ? 'NOT' : 'NEG');
        break;
      case 'binary':
        this.compileExpr(expr.left);
        this.compileExpr(expr.right);
        this.emit(binaryOp(expr.op));
        break;
      case 'call':
        expr.args.forEach((arg) => this.compileExpr(arg));
        if (expr.callee.kind === 'variable' && expr.callee.name === 'print') this.emit('PRINT');
        else if (expr.callee.kind === 'variable') this.emit('CALL', expr.callee.name);
        else throw new Error('Bytecode calls support named functions only.');
        break;
    }
  }

  compileStmt(stmt: Stmt) {
    switch (stmt.kind) {
      case 'let':
      case 'assign':
        this.compileExpr(stmt.kind === 'let' ? stmt.init : stmt.value);
        this.emit('STORE', stmt.name);
        break;
      case 'expr':
        this.compileExpr(stmt.expr);
        break;
      case 'if': {
        const elseLabel = this.nextLabel('else');
        const endLabel = this.nextLabel('endif');
        this.compileExpr(stmt.test);
        this.jump('JZ', elseLabel);
        stmt.consequent.forEach((child) => this.compileStmt(child));
        this.jump('JMP', endLabel);
        this.label(elseLabel);
        stmt.alternate.forEach((child) => this.compileStmt(child));
        this.label(endLabel);
        break;
      }
      case 'while': {
        const start = this.nextLabel('while');
        const end = this.nextLabel('endwhile');
        this.label(start);
        this.compileExpr(stmt.test);
        this.jump('JZ', end);
        stmt.body.forEach((child) => this.compileStmt(child));
        this.jump('JMP', start);
        this.label(end);
        break;
      }
      case 'fn': {
        const skip = this.nextLabel('skipfn');
        this.jump('JMP', skip);
        this.functions[stmt.name] = {
          address: this.instructions.length,
          arity: stmt.params.length,
          params: stmt.params.map((param) => param.name),
        };
        stmt.body.forEach((child) => this.compileStmt(child));
        this.emit('PUSH_CONST', 0);
        this.emit('RET');
        this.label(skip);
        break;
      }
      case 'return':
        if (stmt.value) this.compileExpr(stmt.value);
        else this.emit('PUSH_CONST', 0);
        this.emit('RET');
        break;
    }
  }

  finish() {
    for (const jump of this.jumps) {
      const target = this.labels.get(jump.label);
      if (target === undefined) throw new Error(`Missing label ${jump.label}.`);
      this.instructions[jump.index].arg = target;
    }
  }
}

function binaryOp(op: string): ByteOp {
  switch (op) {
    case '+':
      return 'ADD';
    case '-':
      return 'SUB';
    case '*':
      return 'MUL';
    case '/':
      return 'DIV';
    case '==':
      return 'EQ';
    case '!=':
      return 'NE';
    case '<':
      return 'LT';
    case '>':
      return 'GT';
    case '<=':
      return 'LE';
    case '>=':
      return 'GE';
    case 'and':
      return 'AND';
    case 'or':
      return 'OR';
    default:
      throw new Error(`No bytecode for ${op}.`);
  }
}

export function compileBytecode(program: Program): BytecodeProgram {
  const compiler = new Compiler();
  program.body.forEach((stmt) => compiler.compileStmt(stmt));
  compiler.emit('HALT');
  compiler.finish();
  return {
    grammar: DFS_LANG_NAME,
    label: 'Educational stack VM for dfs-lang-v1. This is not the JVM, CPython, V8, or WebAssembly.',
    instructions: compiler.instructions,
    functions: compiler.functions,
  };
}

export function compileBytecodeSource(source: string): { ok: boolean; bytecode: BytecodeProgram | null; error: string | null } {
  const parsed = parseSource(source);
  if (!parsed.ok || !parsed.ast) {
    return { ok: false, bytecode: null, error: parsed.errors.map((item) => item.message).join(' ') };
  }
  try {
    return { ok: true, bytecode: compileBytecode(parsed.ast), error: null };
  } catch (error) {
    return { ok: false, bytecode: null, error: error instanceof Error ? error.message : 'Compile error.' };
  }
}

export function formatBytecode(program: BytecodeProgram): string {
  return program.instructions
    .map((instr, index) => `${String(index).padStart(3, '0')}  ${instr.op}${instr.arg !== undefined ? ` ${JSON.stringify(instr.arg)}` : ''}`)
    .join('\n');
}

export function createVm(_program: BytecodeProgram): VmState {
  return {
    pc: 0,
    stack: [],
    locals: {},
    frames: [],
    callStack: ['<main>'],
    output: [],
    halted: false,
    error: null,
    last: 'Ready.',
  };
}

export function stepVm(program: BytecodeProgram, state: VmState): VmState {
  if (state.halted || state.error) return state;
  if (state.pc < 0 || state.pc >= program.instructions.length) {
    return { ...state, halted: true, error: 'Program counter left the instruction list.', last: 'Fault.' };
  }
  const instr = program.instructions[state.pc];
  const stack = [...state.stack];
  const locals = { ...state.locals };
  const frames = state.frames.map((frame) => ({ ...frame, locals: { ...frame.locals } }));
  const callStack = [...state.callStack];
  const output = [...state.output];
  let pc = state.pc + 1;
  const pop = () => {
    if (stack.length === 0) throw new Error('Operand stack underflow.');
    return stack.pop() as string | number | boolean | null;
  };
  try {
    switch (instr.op) {
      case 'PUSH_CONST':
        stack.push((instr.arg ?? null) as string | number | boolean);
        break;
      case 'LOAD': {
        const name = String(instr.arg);
        if (!(name in locals)) throw new Error(`${name} is not defined.`);
        stack.push(locals[name]);
        break;
      }
      case 'STORE':
        locals[String(instr.arg)] = pop();
        break;
      case 'ADD': {
        const right = pop();
        const left = pop();
        if (typeof left === 'number' && typeof right === 'number') stack.push(left + right);
        else if (typeof left === 'string' && typeof right === 'string') stack.push(left + right);
        else throw new Error('ADD needs two numbers or two strings.');
        break;
      }
      case 'SUB':
      case 'MUL':
      case 'DIV': {
        const right = pop();
        const left = pop();
        if (typeof left !== 'number' || typeof right !== 'number') throw new Error(`${instr.op} needs numbers.`);
        if (instr.op === 'DIV' && right === 0) throw new Error('Division by zero.');
        stack.push(instr.op === 'SUB' ? left - right : instr.op === 'MUL' ? left * right : left / right);
        break;
      }
      case 'EQ': {
        const right = pop();
        const left = pop();
        stack.push(left === right);
        break;
      }
      case 'NE': {
        const right = pop();
        const left = pop();
        stack.push(left !== right);
        break;
      }
      case 'LT':
      case 'GT':
      case 'LE':
      case 'GE': {
        const right = pop();
        const left = pop();
        if (typeof left !== 'number' || typeof right !== 'number') throw new Error(`${instr.op} needs numbers.`);
        stack.push(
          instr.op === 'LT' ? left < right : instr.op === 'GT' ? left > right : instr.op === 'LE' ? left <= right : left >= right,
        );
        break;
      }
      case 'AND': {
        const right = pop();
        const left = pop();
        stack.push(Boolean(left) && Boolean(right));
        break;
      }
      case 'OR': {
        const right = pop();
        const left = pop();
        stack.push(Boolean(left) || Boolean(right));
        break;
      }
      case 'NOT':
        stack.push(!pop());
        break;
      case 'NEG': {
        const value = pop();
        if (typeof value !== 'number') throw new Error('NEG needs a number.');
        stack.push(-value);
        break;
      }
      case 'JMP':
        pc = Number(instr.arg);
        break;
      case 'JZ':
        if (!pop()) pc = Number(instr.arg);
        break;
      case 'CALL': {
        const name = String(instr.arg);
        const fn = program.functions[name];
        if (!fn) throw new Error(`Unknown function ${name}.`);
        if (callStack.length > DFS_LANG_LIMITS.maxCallDepth) throw new Error('Call depth limit reached.');
        const nextLocals: Record<string, string | number | boolean | null> = {};
        for (let index = fn.params.length - 1; index >= 0; index -= 1) {
          nextLocals[fn.params[index]] = pop();
        }
        frames.push({ name: callStack[callStack.length - 1] ?? '<main>', returnPc: pc, locals });
        callStack.push(name);
        return {
          pc: fn.address,
          stack,
          locals: nextLocals,
          frames,
          callStack,
          output,
          halted: false,
          error: null,
          last: `CALL ${name}`,
        };
      }
      case 'RET': {
        const value = pop();
        const frame = frames.pop();
        if (!frame) throw new Error('Return outside a function.');
        callStack.pop();
        return {
          pc: frame.returnPc,
          stack: [...stack, value],
          locals: frame.locals,
          frames,
          callStack,
          output,
          halted: false,
          error: null,
          last: 'RET',
        };
      }
      case 'PRINT': {
        const value = pop();
        output.push(String(value));
        break;
      }
      case 'HALT':
        return { pc: state.pc, stack, locals, frames, callStack, output, halted: true, error: null, last: 'HALT' };
    }
    return {
      pc,
      stack,
      locals,
      frames,
      callStack,
      output,
      halted: false,
      error: null,
      last: `${instr.op}${instr.arg !== undefined ? ` ${JSON.stringify(instr.arg)}` : ''}`,
    };
  } catch (error) {
    return {
      pc: state.pc,
      stack: state.stack,
      locals: state.locals,
      frames: state.frames,
      callStack: state.callStack,
      output: state.output,
      halted: true,
      error: error instanceof Error ? error.message : 'VM error.',
      last: instr.op,
    };
  }
}

export function runVm(program: BytecodeProgram): VmState {
  let state = createVm(program);
  let steps = 0;
  while (!state.halted && !state.error) {
    state = stepVm(program, state);
    steps += 1;
    if (steps > DFS_LANG_LIMITS.maxBytecodeSteps) {
      return { ...state, halted: true, error: `Bytecode step limit ${DFS_LANG_LIMITS.maxBytecodeSteps} reached.` };
    }
  }
  return state;
}
