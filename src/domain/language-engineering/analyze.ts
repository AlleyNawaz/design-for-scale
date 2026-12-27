import {
  DFS_LANG_NAME,
  LANGUAGE_SIMULATION_LABEL,
  type Diagnostic,
  type Expr,
  type Program,
  type Stmt,
  type ValueType,
} from './ast';
import { parseSource } from './parser';

export interface SymbolRecord {
  name: string;
  kind: 'variable' | 'function' | 'parameter' | 'builtin';
  type: ValueType;
  scope: string;
}

export interface TypeCheckResult {
  grammar: typeof DFS_LANG_NAME;
  label: string;
  ok: boolean;
  symbols: SymbolRecord[];
  errors: Diagnostic[];
  notes: string[];
}

interface Binding {
  name: string;
  kind: SymbolRecord['kind'];
  type: ValueType;
  arity?: number;
  paramTypes?: ValueType[];
  returnType?: ValueType;
}

class Scope {
  constructor(
    readonly name: string,
    readonly parent: Scope | null,
    readonly bindings = new Map<string, Binding>(),
  ) {}

  lookup(name: string): Binding | undefined {
    return this.bindings.get(name) ?? this.parent?.lookup(name);
  }
}

function dummy(message: string, start = { index: 0, line: 1, column: 1 }): Diagnostic {
  return { message, start, end: start };
}

export function analyzeProgram(program: Program): TypeCheckResult {
  const errors: Diagnostic[] = [];
  const symbols: SymbolRecord[] = [];
  const notes = [
    'This checker covers dfs-lang-v1 only. It is not TypeScript, rustc, or a production type system.',
    'Unannotated bindings are inferred from literals, operators, and function bodies.',
    'The supported types are number, string, bool, fn, and void.',
  ];
  const global = new Scope('global', null);
  global.bindings.set('print', { name: 'print', kind: 'builtin', type: 'fn', arity: 1, paramTypes: ['unknown'], returnType: 'void' });
  symbols.push({ name: 'print', kind: 'builtin', type: 'fn', scope: 'global' });

  const declare = (scope: Scope, binding: Binding, start: Diagnostic['start']) => {
    if (scope.bindings.has(binding.name)) {
      errors.push({ message: `${binding.name} is already declared in ${scope.name}.`, start, end: start });
      return;
    }
    scope.bindings.set(binding.name, binding);
    symbols.push({ name: binding.name, kind: binding.kind, type: binding.type, scope: scope.name });
  };

  const checkExpr = (expr: Expr, scope: Scope, expectedReturn?: ValueType): ValueType => {
    switch (expr.kind) {
      case 'literal':
        return expr.valueType;
      case 'group':
        return checkExpr(expr.expr, scope, expectedReturn);
      case 'variable': {
        const found = scope.lookup(expr.name);
        if (!found) {
          errors.push({ message: `${expr.name} is not in scope.`, start: expr.start, end: expr.start });
          return 'unknown';
        }
        return found.type;
      }
      case 'unary': {
        const inner = checkExpr(expr.expr, scope);
        if (expr.op === '!' && inner !== 'bool' && inner !== 'unknown') {
          errors.push({ message: `Operator ! needs a bool, found ${inner}.`, start: expr.start, end: expr.start });
        }
        if (expr.op === '-' && inner !== 'number' && inner !== 'unknown') {
          errors.push({ message: `Unary minus needs a number, found ${inner}.`, start: expr.start, end: expr.start });
        }
        return expr.op === '!' ? 'bool' : 'number';
      }
      case 'binary': {
        const left = checkExpr(expr.left, scope);
        const right = checkExpr(expr.right, scope);
        if (expr.op === 'and' || expr.op === 'or') {
          if ((left !== 'bool' && left !== 'unknown') || (right !== 'bool' && right !== 'unknown')) {
            errors.push({ message: `${expr.op} needs bool operands.`, start: expr.start, end: expr.start });
          }
          return 'bool';
        }
        if (expr.op === '+' && left === 'string' && right === 'string') return 'string';
        if (['+', '-', '*', '/'].includes(expr.op)) {
          if ((left !== 'number' && left !== 'unknown') || (right !== 'number' && right !== 'unknown')) {
            errors.push({ message: `Operator ${expr.op} needs numbers, or two strings for +.`, start: expr.start, end: expr.start });
          }
          return 'number';
        }
        if (['<', '>', '<=', '>='].includes(expr.op)) {
          if ((left !== 'number' && left !== 'unknown') || (right !== 'number' && right !== 'unknown')) {
            errors.push({ message: `Comparison ${expr.op} needs numbers.`, start: expr.start, end: expr.start });
          }
          return 'bool';
        }
        if (expr.op === '==' || expr.op === '!=') {
          if (left !== 'unknown' && right !== 'unknown' && left !== right) {
            errors.push({ message: `Cannot compare ${left} with ${right}.`, start: expr.start, end: expr.start });
          }
          return 'bool';
        }
        return 'unknown';
      }
      case 'call': {
        let calleeType: ValueType = 'unknown';
        let binding: Binding | undefined;
        if (expr.callee.kind === 'variable') binding = scope.lookup(expr.callee.name);
        calleeType = checkExpr(expr.callee, scope);
        if (calleeType !== 'fn' && calleeType !== 'unknown') {
          errors.push({ message: 'Only a function can be called.', start: expr.start, end: expr.start });
        }
        const argTypes = expr.args.map((arg) => checkExpr(arg, scope));
        if (binding?.arity !== undefined && binding.arity !== expr.args.length) {
          errors.push({
            message: `${binding.name} expects ${binding.arity} arguments, found ${expr.args.length}.`,
            start: expr.start,
            end: expr.start,
          });
        }
        binding?.paramTypes?.forEach((paramType, index) => {
          const argType = argTypes[index];
          if (paramType !== 'unknown' && argType && argType !== 'unknown' && argType !== paramType) {
            errors.push({
              message: `Argument ${index + 1} of ${binding?.name} expects ${paramType}, found ${argType}.`,
              start: expr.start,
              end: expr.start,
            });
          }
        });
        return binding?.returnType ?? 'unknown';
      }
      default:
        return 'unknown';
    }
  };

  const checkStmt = (stmt: Stmt, scope: Scope, expectedReturn?: ValueType) => {
    switch (stmt.kind) {
      case 'let': {
        const inferred = checkExpr(stmt.init, scope);
        const type = stmt.annotation ?? inferred;
        if (stmt.annotation && inferred !== 'unknown' && inferred !== stmt.annotation) {
          errors.push({
            message: `${stmt.name} is annotated ${stmt.annotation}, but the initializer is ${inferred}.`,
            start: stmt.start,
            end: stmt.start,
          });
        }
        declare(scope, { name: stmt.name, kind: 'variable', type }, stmt.start);
        break;
      }
      case 'assign': {
        const found = scope.lookup(stmt.name);
        const valueType = checkExpr(stmt.value, scope);
        if (!found) errors.push({ message: `${stmt.name} is not in scope.`, start: stmt.start, end: stmt.start });
        else if (found.kind === 'function' || found.kind === 'builtin') {
          errors.push({ message: `Cannot assign to function ${stmt.name}.`, start: stmt.start, end: stmt.start });
        } else if (found.type !== 'unknown' && valueType !== 'unknown' && found.type !== valueType) {
          errors.push({
            message: `Cannot assign ${valueType} to ${stmt.name}, which is ${found.type}.`,
            start: stmt.start,
            end: stmt.start,
          });
        }
        break;
      }
      case 'if': {
        const test = checkExpr(stmt.test, scope);
        if (test !== 'bool' && test !== 'unknown') {
          errors.push({ message: `if needs a bool condition, found ${test}.`, start: stmt.start, end: stmt.start });
        }
        const thenScope = new Scope(`${scope.name}.then`, scope);
        stmt.consequent.forEach((child) => checkStmt(child, thenScope, expectedReturn));
        const elseScope = new Scope(`${scope.name}.else`, scope);
        stmt.alternate.forEach((child) => checkStmt(child, elseScope, expectedReturn));
        break;
      }
      case 'while': {
        const test = checkExpr(stmt.test, scope);
        if (test !== 'bool' && test !== 'unknown') {
          errors.push({ message: `while needs a bool condition, found ${test}.`, start: stmt.start, end: stmt.start });
        }
        const body = new Scope(`${scope.name}.while`, scope);
        stmt.body.forEach((child) => checkStmt(child, body, expectedReturn));
        break;
      }
      case 'fn': {
        const paramTypes = stmt.params.map((param) => param.annotation ?? 'unknown');
        declare(
          scope,
          {
            name: stmt.name,
            kind: 'function',
            type: 'fn',
            arity: stmt.params.length,
            paramTypes,
            returnType: stmt.returnType ?? 'unknown',
          },
          stmt.start,
        );
        const fnScope = new Scope(`fn ${stmt.name}`, scope);
        stmt.params.forEach((param) => {
          declare(fnScope, { name: param.name, kind: 'parameter', type: param.annotation ?? 'unknown' }, stmt.start);
        });
        stmt.body.forEach((child) => checkStmt(child, fnScope, stmt.returnType));
        break;
      }
      case 'return': {
        const valueType = stmt.value ? checkExpr(stmt.value, scope) : 'void';
        if (expectedReturn && expectedReturn !== 'unknown' && valueType !== 'unknown' && valueType !== expectedReturn) {
          errors.push({
            message: `Return type is ${valueType}, expected ${expectedReturn}.`,
            start: stmt.start,
            end: stmt.start,
          });
        }
        break;
      }
      case 'expr':
        checkExpr(stmt.expr, scope);
        break;
    }
  };

  program.body.forEach((stmt) => checkStmt(stmt, global));
  if (program.body.length === 0) errors.push(dummy('Program is empty.'));
  return {
    grammar: DFS_LANG_NAME,
    label: LANGUAGE_SIMULATION_LABEL,
    ok: errors.length === 0,
    symbols,
    errors,
    notes,
  };
}

export function typecheckSource(source: string): TypeCheckResult {
  const parsed = parseSource(source);
  if (!parsed.ok || !parsed.ast) {
    return {
      grammar: DFS_LANG_NAME,
      label: LANGUAGE_SIMULATION_LABEL,
      ok: false,
      symbols: [],
      errors: parsed.errors,
      notes: ['Type checking starts only after the subset parses.'],
    };
  }
  return analyzeProgram(parsed.ast);
}
