import type { Expr, Program, Stmt } from './ast';

export interface IrInstr {
  op:
    | 'const'
    | 'load'
    | 'store'
    | 'binop'
    | 'unop'
    | 'label'
    | 'jump'
    | 'jumpIfFalse'
    | 'param'
    | 'call'
    | 'return'
    | 'fn'
    | 'endfn';
  dest?: string;
  left?: string;
  right?: string;
  operator?: string;
  value?: string | number | boolean;
  name?: string;
  target?: string;
  arity?: number;
}

export interface IrProgram {
  label: string;
  instructions: IrInstr[];
}

class IrBuilder {
  private temp = 0;
  private label = 0;
  readonly instructions: IrInstr[] = [];

  nextTemp(): string {
    this.temp += 1;
    return `t${this.temp}`;
  }

  nextLabel(prefix: string): string {
    this.label += 1;
    return `${prefix}${this.label}`;
  }

  emit(instr: IrInstr) {
    this.instructions.push(instr);
  }

  compileExpr(expr: Expr): string {
    switch (expr.kind) {
      case 'literal': {
        const dest = this.nextTemp();
        this.emit({ op: 'const', dest, value: expr.value });
        return dest;
      }
      case 'variable': {
        const dest = this.nextTemp();
        this.emit({ op: 'load', dest, name: expr.name });
        return dest;
      }
      case 'group':
        return this.compileExpr(expr.expr);
      case 'unary': {
        const value = this.compileExpr(expr.expr);
        const dest = this.nextTemp();
        this.emit({ op: 'unop', dest, operator: expr.op, left: value });
        return dest;
      }
      case 'binary': {
        const left = this.compileExpr(expr.left);
        const right = this.compileExpr(expr.right);
        const dest = this.nextTemp();
        this.emit({ op: 'binop', dest, operator: expr.op, left, right });
        return dest;
      }
      case 'call': {
        const args = expr.args.map((arg) => this.compileExpr(arg));
        args.forEach((arg) => this.emit({ op: 'param', left: arg }));
        const dest = this.nextTemp();
        const name = expr.callee.kind === 'variable' ? expr.callee.name : this.compileExpr(expr.callee);
        this.emit({ op: 'call', dest, name, arity: args.length });
        return dest;
      }
    }
  }

  compileStmt(stmt: Stmt) {
    switch (stmt.kind) {
      case 'let': {
        const value = this.compileExpr(stmt.init);
        this.emit({ op: 'store', name: stmt.name, left: value });
        break;
      }
      case 'assign': {
        const value = this.compileExpr(stmt.value);
        this.emit({ op: 'store', name: stmt.name, left: value });
        break;
      }
      case 'expr':
        this.compileExpr(stmt.expr);
        break;
      case 'return': {
        const value = stmt.value ? this.compileExpr(stmt.value) : undefined;
        this.emit({ op: 'return', left: value });
        break;
      }
      case 'if': {
        const test = this.compileExpr(stmt.test);
        const elseLabel = this.nextLabel('Lelse');
        const endLabel = this.nextLabel('Lend');
        this.emit({ op: 'jumpIfFalse', left: test, target: elseLabel });
        stmt.consequent.forEach((child) => this.compileStmt(child));
        this.emit({ op: 'jump', target: endLabel });
        this.emit({ op: 'label', name: elseLabel });
        stmt.alternate.forEach((child) => this.compileStmt(child));
        this.emit({ op: 'label', name: endLabel });
        break;
      }
      case 'while': {
        const start = this.nextLabel('Lwhile');
        const end = this.nextLabel('Lendwhile');
        this.emit({ op: 'label', name: start });
        const test = this.compileExpr(stmt.test);
        this.emit({ op: 'jumpIfFalse', left: test, target: end });
        stmt.body.forEach((child) => this.compileStmt(child));
        this.emit({ op: 'jump', target: start });
        this.emit({ op: 'label', name: end });
        break;
      }
      case 'fn': {
        this.emit({ op: 'fn', name: stmt.name, arity: stmt.params.length });
        stmt.params.forEach((param) => this.emit({ op: 'store', name: param.name, left: param.name }));
        stmt.body.forEach((child) => this.compileStmt(child));
        this.emit({ op: 'return' });
        this.emit({ op: 'endfn', name: stmt.name });
        break;
      }
    }
  }
}

export function compileIr(program: Program): IrProgram {
  const builder = new IrBuilder();
  program.body.forEach((stmt) => builder.compileStmt(stmt));
  return {
    label: 'dfs-lang-v1 three-address IR. This is a teaching representation, not LLVM IR.',
    instructions: builder.instructions,
  };
}

export function formatIr(program: IrProgram): string {
  return program.instructions
    .map((instr) => {
      switch (instr.op) {
        case 'const':
          return `${instr.dest} = ${JSON.stringify(instr.value)}`;
        case 'load':
          return `${instr.dest} = ${instr.name}`;
        case 'store':
          return `${instr.name} = ${instr.left}`;
        case 'binop':
          return `${instr.dest} = ${instr.left} ${instr.operator} ${instr.right}`;
        case 'unop':
          return `${instr.dest} = ${instr.operator}${instr.left}`;
        case 'label':
          return `${instr.name}:`;
        case 'jump':
          return `goto ${instr.target}`;
        case 'jumpIfFalse':
          return `if not ${instr.left} goto ${instr.target}`;
        case 'param':
          return `param ${instr.left}`;
        case 'call':
          return `${instr.dest} = call ${instr.name}/${instr.arity}`;
        case 'return':
          return instr.left ? `return ${instr.left}` : 'return';
        case 'fn':
          return `fn ${instr.name}/${instr.arity}`;
        case 'endfn':
          return `endfn ${instr.name}`;
        default:
          return instr.op;
      }
    })
    .join('\n');
}

function isConst(value: string | undefined, constants: Map<string, string | number | boolean>) {
  return value !== undefined && constants.has(value);
}

export function optimizeIr(program: IrProgram): { optimized: IrProgram; notes: string[] } {
  const notes: string[] = [];
  const constants = new Map<string, string | number | boolean>();
  const folded: IrInstr[] = [];

  for (const instr of program.instructions) {
    if (instr.op === 'const' && instr.dest !== undefined && instr.value !== undefined) {
      constants.set(instr.dest, instr.value);
      folded.push(instr);
      continue;
    }
    if (instr.op === 'load' && instr.dest && instr.name && constants.has(instr.name)) {
      const value = constants.get(instr.name)!;
      constants.set(instr.dest, value);
      folded.push({ op: 'const', dest: instr.dest, value });
      notes.push(`Propagated constant ${instr.name} into ${instr.dest}.`);
      continue;
    }
    if (instr.op === 'store' && instr.name && instr.left && constants.has(instr.left)) {
      constants.set(instr.name, constants.get(instr.left)!);
      folded.push(instr);
      continue;
    }
    if (instr.op === 'binop' && instr.dest && instr.left && instr.right && instr.operator) {
      const left = isConst(instr.left, constants) ? constants.get(instr.left) : undefined;
      const right = isConst(instr.right, constants) ? constants.get(instr.right) : undefined;
      if (left !== undefined && right !== undefined) {
        const value = foldBinary(instr.operator, left, right);
        if (value !== undefined) {
          constants.set(instr.dest, value);
          folded.push({ op: 'const', dest: instr.dest, value });
          notes.push(`Folded ${JSON.stringify(left)} ${instr.operator} ${JSON.stringify(right)} to ${JSON.stringify(value)}.`);
          continue;
        }
      }
    }
    if (instr.op === 'unop' && instr.dest && instr.left && instr.operator && constants.has(instr.left)) {
      const value = constants.get(instr.left)!;
      if (instr.operator === '-' && typeof value === 'number') {
        constants.set(instr.dest, -value);
        folded.push({ op: 'const', dest: instr.dest, value: -value });
        notes.push(`Folded unary minus on ${value}.`);
        continue;
      }
      if (instr.operator === '!' && typeof value === 'boolean') {
        constants.set(instr.dest, !value);
        folded.push({ op: 'const', dest: instr.dest, value: !value });
        notes.push(`Folded !${value}.`);
        continue;
      }
    }
    if (instr.op === 'label' || instr.op === 'jump' || instr.op === 'jumpIfFalse' || instr.op === 'fn' || instr.op === 'endfn') {
      constants.clear();
    }
    folded.push(instr);
  }

  const used = new Set<string>();
  for (const instr of folded) {
    if (instr.left) used.add(instr.left);
    if (instr.right) used.add(instr.right);
    if (instr.op === 'store' && instr.name) used.add(instr.name);
    if (instr.op === 'call' && instr.name) used.add(instr.name);
  }
  const kept = folded.filter((instr) => {
    if ((instr.op === 'const' || instr.op === 'load' || instr.op === 'binop' || instr.op === 'unop') && instr.dest && !used.has(instr.dest)) {
      notes.push(`Removed unused temporary ${instr.dest}.`);
      return false;
    }
    return true;
  });
  if (notes.length === 0) notes.push('No constant fold or unused temporary was found.');
  return {
    optimized: { label: 'Optimized dfs-lang-v1 IR after constant folding, propagation, and unused-temp elimination.', instructions: kept },
    notes,
  };
}

function foldBinary(op: string, left: string | number | boolean, right: string | number | boolean): string | number | boolean | undefined {
  if (op === '+' && typeof left === 'number' && typeof right === 'number') return left + right;
  if (op === '+' && typeof left === 'string' && typeof right === 'string') return left + right;
  if (op === '-' && typeof left === 'number' && typeof right === 'number') return left - right;
  if (op === '*' && typeof left === 'number' && typeof right === 'number') return left * right;
  if (op === '/' && typeof left === 'number' && typeof right === 'number' && right !== 0) return left / right;
  if (op === '==') return left === right;
  if (op === '!=') return left !== right;
  if (typeof left === 'number' && typeof right === 'number') {
    if (op === '<') return left < right;
    if (op === '>') return left > right;
    if (op === '<=') return left <= right;
    if (op === '>=') return left >= right;
  }
  if (op === 'and' && typeof left === 'boolean' && typeof right === 'boolean') return left && right;
  if (op === 'or' && typeof left === 'boolean' && typeof right === 'boolean') return left || right;
  return undefined;
}
