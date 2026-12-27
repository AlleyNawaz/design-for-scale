import {
  DFS_LANG_LIMITS,
  DFS_LANG_NAME,
  LANGUAGE_SIMULATION_LABEL,
  type Expr,
  type Program,
  type Stmt,
} from './ast';
import { parseSource } from './parser';

export type RuntimeValue = number | string | boolean | null | FnValue;

export interface FnValue {
  kind: 'fn';
  name: string;
  params: string[];
  body: Stmt[];
  closure: Env;
}

export interface TraceEntry {
  step: number;
  node: string;
  environment: Record<string, string>;
  callStack: string[];
  result: string;
}

export interface InterpretResult {
  grammar: typeof DFS_LANG_NAME;
  label: string;
  ok: boolean;
  output: string[];
  result: string;
  error: string | null;
  trace: TraceEntry[];
  steps: number;
}

class Env {
  readonly values = new Map<string, RuntimeValue>();
  constructor(readonly parent: Env | null) {}

  get(name: string): RuntimeValue | undefined {
    if (this.values.has(name)) return this.values.get(name);
    return this.parent?.get(name);
  }

  has(name: string): boolean {
    return this.values.has(name) || Boolean(this.parent?.has(name));
  }

  assign(name: string, value: RuntimeValue): boolean {
    if (this.values.has(name)) {
      this.values.set(name, value);
      return true;
    }
    return this.parent?.assign(name, value) ?? false;
  }

  snapshot(): Record<string, string> {
    const out: Record<string, string> = {};
    const walk = (env: Env | null) => {
      if (!env) return;
      walk(env.parent);
      for (const [key, value] of env.values) out[key] = formatValue(value);
    };
    walk(this);
    return out;
  }
}

class ReturnSignal {
  constructor(readonly value: RuntimeValue) {}
}

class RuntimeError extends Error {}

function formatValue(value: RuntimeValue): string {
  if (value && typeof value === 'object' && value.kind === 'fn') return `<fn ${value.name}>`;
  if (value === null) return 'null';
  return JSON.stringify(value);
}

export function interpretSource(source: string): InterpretResult {
  const parsed = parseSource(source);
  if (!parsed.ok || !parsed.ast) {
    return {
      grammar: DFS_LANG_NAME,
      label: LANGUAGE_SIMULATION_LABEL,
      ok: false,
      output: [],
      result: '',
      error: parsed.errors.map((item) => item.message).join(' '),
      trace: [],
      steps: 0,
    };
  }
  return interpretProgram(parsed.ast);
}

export function interpretProgram(program: Program): InterpretResult {
  const output: string[] = [];
  const trace: TraceEntry[] = [];
  const callStack = ['<main>'];
  let steps = 0;
  const global = new Env(null);

  const record = (node: string, env: Env, result: string) => {
    if (trace.length >= DFS_LANG_LIMITS.maxTraceEntries) return;
    trace.push({
      step: steps,
      node,
      environment: env.snapshot(),
      callStack: [...callStack],
      result,
    });
  };

  const bump = () => {
    steps += 1;
    if (steps > DFS_LANG_LIMITS.maxInterpreterSteps) {
      throw new RuntimeError(`Step limit ${DFS_LANG_LIMITS.maxInterpreterSteps} reached. The interpreter stopped.`);
    }
  };

  const evalExpr = (expr: Expr, env: Env): RuntimeValue => {
    bump();
    switch (expr.kind) {
      case 'literal':
        record(`literal ${JSON.stringify(expr.value)}`, env, formatValue(expr.value));
        return expr.value;
      case 'group':
        return evalExpr(expr.expr, env);
      case 'variable': {
        if (!env.has(expr.name)) throw new RuntimeError(`${expr.name} is not defined.`);
        const value = env.get(expr.name) ?? null;
        record(`variable ${expr.name}`, env, formatValue(value));
        return value;
      }
      case 'unary': {
        const value = evalExpr(expr.expr, env);
        if (expr.op === '!') {
          if (typeof value !== 'boolean') throw new RuntimeError('Operator ! needs a bool.');
          record('unary !', env, formatValue(!value));
          return !value;
        }
        if (typeof value !== 'number') throw new RuntimeError('Unary minus needs a number.');
        record('unary -', env, formatValue(-value));
        return -value;
      }
      case 'binary': {
        if (expr.op === 'and') {
          const left = evalExpr(expr.left, env);
          if (typeof left !== 'boolean') throw new RuntimeError('and needs bool operands.');
          if (!left) {
            record('and short-circuit', env, 'false');
            return false;
          }
          const right = evalExpr(expr.right, env);
          if (typeof right !== 'boolean') throw new RuntimeError('and needs bool operands.');
          record('and', env, formatValue(right));
          return right;
        }
        if (expr.op === 'or') {
          const left = evalExpr(expr.left, env);
          if (typeof left !== 'boolean') throw new RuntimeError('or needs bool operands.');
          if (left) {
            record('or short-circuit', env, 'true');
            return true;
          }
          const right = evalExpr(expr.right, env);
          if (typeof right !== 'boolean') throw new RuntimeError('or needs bool operands.');
          record('or', env, formatValue(right));
          return right;
        }
        const left = evalExpr(expr.left, env);
        const right = evalExpr(expr.right, env);
        const value = applyBinary(expr.op, left, right);
        record(`binary ${expr.op}`, env, formatValue(value));
        return value;
      }
      case 'call': {
        const callee = evalExpr(expr.callee, env);
        const args = expr.args.map((arg) => evalExpr(arg, env));
        if (callee && typeof callee === 'object' && callee.kind === 'fn' && callee.name === 'print') {
          if (args.length !== 1) throw new RuntimeError('print expects 1 argument.');
          output.push(formatValue(args[0]).replace(/^"|"$/g, ''));
          record('call print', env, formatValue(args[0]));
          return null;
        }
        if (!callee || typeof callee !== 'object' || callee.kind !== 'fn') {
          throw new RuntimeError('Only a function can be called.');
        }
        if (args.length !== callee.params.length) {
          throw new RuntimeError(`${callee.name} expects ${callee.params.length} arguments.`);
        }
        if (callStack.length > DFS_LANG_LIMITS.maxCallDepth) {
          throw new RuntimeError(`Call depth limit ${DFS_LANG_LIMITS.maxCallDepth} reached.`);
        }
        const frame = new Env(callee.closure);
        callee.params.forEach((param, index) => frame.values.set(param, args[index]));
        callStack.push(callee.name);
        record(`call ${callee.name}`, frame, 'entered');
        let result: RuntimeValue = null;
        try {
          for (const stmt of callee.body) execStmt(stmt, frame);
        } catch (error) {
          if (error instanceof ReturnSignal) result = error.value;
          else throw error;
        }
        callStack.pop();
        record(`return ${callee.name}`, env, formatValue(result));
        return result;
      }
    }
  };

  const execStmt = (stmt: Stmt, env: Env) => {
    bump();
    switch (stmt.kind) {
      case 'let': {
        const value = evalExpr(stmt.init, env);
        env.values.set(stmt.name, value);
        record(`let ${stmt.name}`, env, formatValue(value));
        break;
      }
      case 'assign': {
        const value = evalExpr(stmt.value, env);
        if (!env.assign(stmt.name, value)) throw new RuntimeError(`${stmt.name} is not defined.`);
        record(`assign ${stmt.name}`, env, formatValue(value));
        break;
      }
      case 'expr':
        evalExpr(stmt.expr, env);
        break;
      case 'if': {
        const test = evalExpr(stmt.test, env);
        if (typeof test !== 'boolean') throw new RuntimeError('if needs a bool condition.');
        record('if', env, formatValue(test));
        const branch = test ? stmt.consequent : stmt.alternate;
        const local = new Env(env);
        for (const child of branch) execStmt(child, local);
        break;
      }
      case 'while': {
        let iterations = 0;
        const local = new Env(env);
        while (true) {
          const test = evalExpr(stmt.test, env);
          if (typeof test !== 'boolean') throw new RuntimeError('while needs a bool condition.');
          record('while', env, formatValue(test));
          if (!test) break;
          iterations += 1;
          if (iterations > DFS_LANG_LIMITS.maxLoopIterations) {
            throw new RuntimeError(`Loop limit ${DFS_LANG_LIMITS.maxLoopIterations} reached.`);
          }
          for (const child of stmt.body) execStmt(child, local);
        }
        break;
      }
      case 'fn': {
        const fn: FnValue = {
          kind: 'fn',
          name: stmt.name,
          params: stmt.params.map((param) => param.name),
          body: stmt.body,
          closure: env,
        };
        env.values.set(stmt.name, fn);
        record(`fn ${stmt.name}`, env, formatValue(fn));
        break;
      }
      case 'return': {
        const value = stmt.value ? evalExpr(stmt.value, env) : null;
        record('return', env, formatValue(value));
        throw new ReturnSignal(value);
      }
    }
  };

  global.values.set('print', {
    kind: 'fn',
    name: 'print',
    params: ['value'],
    body: [],
    closure: global,
  });

  try {
    for (const stmt of program.body) execStmt(stmt, global);
    return {
      grammar: DFS_LANG_NAME,
      label: LANGUAGE_SIMULATION_LABEL,
      ok: true,
      output,
      result: output.join('\n'),
      error: null,
      trace,
      steps,
    };
  } catch (error) {
    const message = error instanceof RuntimeError || error instanceof Error ? error.message : 'Runtime error.';
    return {
      grammar: DFS_LANG_NAME,
      label: LANGUAGE_SIMULATION_LABEL,
      ok: false,
      output,
      result: output.join('\n'),
      error: message,
      trace,
      steps,
    };
  }
}

function applyBinary(op: string, left: RuntimeValue, right: RuntimeValue): RuntimeValue {
  if (op === '+') {
    if (typeof left === 'number' && typeof right === 'number') return left + right;
    if (typeof left === 'string' && typeof right === 'string') return left + right;
    throw new RuntimeError('Operator + needs two numbers or two strings.');
  }
  if (op === '-' || op === '*' || op === '/') {
    if (typeof left !== 'number' || typeof right !== 'number') throw new RuntimeError(`Operator ${op} needs numbers.`);
    if (op === '/') {
      if (right === 0) throw new RuntimeError('Division by zero.');
      return left / right;
    }
    return op === '-' ? left - right : left * right;
  }
  if (op === '==') return left === right;
  if (op === '!=') return left !== right;
  if (typeof left !== 'number' || typeof right !== 'number') throw new RuntimeError(`Comparison ${op} needs numbers.`);
  if (op === '<') return left < right;
  if (op === '>') return left > right;
  if (op === '<=') return left <= right;
  if (op === '>=') return left >= right;
  throw new RuntimeError(`Unknown operator ${op}.`);
}
