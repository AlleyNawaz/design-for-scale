export const DFS_LANG_NAME = 'dfs-lang-v1';

export const LANGUAGE_SIMULATION_LABEL =
  'Educational dfs-lang-v1 subset. This is not JavaScript, Python, C, or a host compiler.';

export const DFS_LANG_LIMITS = {
  maxSourceChars: 4000,
  maxTokens: 800,
  maxParseErrors: 8,
  maxInterpreterSteps: 400,
  maxCallDepth: 24,
  maxTraceEntries: 200,
  maxBytecodeSteps: 500,
  maxHeapObjects: 24,
  maxLoopIterations: 80,
} as const;

export type ValueType = 'number' | 'string' | 'bool' | 'fn' | 'void' | 'unknown';

export interface SourcePos {
  index: number;
  line: number;
  column: number;
}

export type TokenKind =
  | 'keyword'
  | 'identifier'
  | 'number'
  | 'string'
  | 'boolean'
  | 'operator'
  | 'punct'
  | 'eof';

export interface Token {
  kind: TokenKind;
  lexeme: string;
  value?: string | number | boolean;
  start: SourcePos;
  end: SourcePos;
}

export interface Diagnostic {
  message: string;
  start: SourcePos;
  end: SourcePos;
}

export type Expr =
  | { kind: 'literal'; value: number | string | boolean; valueType: ValueType; start: SourcePos }
  | { kind: 'variable'; name: string; start: SourcePos }
  | { kind: 'unary'; op: '!' | '-'; expr: Expr; start: SourcePos }
  | { kind: 'binary'; op: string; left: Expr; right: Expr; start: SourcePos }
  | { kind: 'call'; callee: Expr; args: Expr[]; start: SourcePos }
  | { kind: 'group'; expr: Expr; start: SourcePos };

export type Stmt =
  | { kind: 'let'; name: string; annotation?: ValueType; init: Expr; start: SourcePos }
  | { kind: 'assign'; name: string; value: Expr; start: SourcePos }
  | { kind: 'if'; test: Expr; consequent: Stmt[]; alternate: Stmt[]; start: SourcePos }
  | { kind: 'while'; test: Expr; body: Stmt[]; start: SourcePos }
  | {
      kind: 'fn';
      name: string;
      params: Array<{ name: string; annotation?: ValueType }>;
      returnType?: ValueType;
      body: Stmt[];
      start: SourcePos;
    }
  | { kind: 'return'; value?: Expr; start: SourcePos }
  | { kind: 'expr'; expr: Expr; start: SourcePos };

export interface Program {
  kind: 'program';
  body: Stmt[];
}

export interface ParseTreeNode {
  name: string;
  lexeme?: string;
  children: ParseTreeNode[];
}

export function posLabel(pos: SourcePos): string {
  return `${pos.line}:${pos.column}`;
}

export function formatAst(node: Program | Stmt | Expr, indent = 0): string {
  const pad = '  '.repeat(indent);
  if (node.kind === 'program') {
    return [`${pad}Program`, ...node.body.map((stmt) => formatAst(stmt, indent + 1))].join('\n');
  }
  switch (node.kind) {
    case 'let':
      return `${pad}Let ${node.name}${node.annotation ? `: ${node.annotation}` : ''}\n${formatAst(node.init, indent + 1)}`;
    case 'assign':
      return `${pad}Assign ${node.name}\n${formatAst(node.value, indent + 1)}`;
    case 'if':
      return [
        `${pad}If`,
        formatAst(node.test, indent + 1),
        `${pad}  Then`,
        ...node.consequent.map((stmt) => formatAst(stmt, indent + 2)),
        `${pad}  Else`,
        ...node.alternate.map((stmt) => formatAst(stmt, indent + 2)),
      ].join('\n');
    case 'while':
      return [`${pad}While`, formatAst(node.test, indent + 1), ...node.body.map((stmt) => formatAst(stmt, indent + 1))].join('\n');
    case 'fn':
      return [
        `${pad}Fn ${node.name}(${node.params.map((param) => `${param.name}${param.annotation ? `: ${param.annotation}` : ''}`).join(', ')})${node.returnType ? `: ${node.returnType}` : ''}`,
        ...node.body.map((stmt) => formatAst(stmt, indent + 1)),
      ].join('\n');
    case 'return':
      return node.value ? `${pad}Return\n${formatAst(node.value, indent + 1)}` : `${pad}Return`;
    case 'expr':
      return `${pad}ExprStmt\n${formatAst(node.expr, indent + 1)}`;
    case 'literal':
      return `${pad}Literal ${JSON.stringify(node.value)}`;
    case 'variable':
      return `${pad}Variable ${node.name}`;
    case 'unary':
      return `${pad}Unary ${node.op}\n${formatAst(node.expr, indent + 1)}`;
    case 'binary':
      return `${pad}Binary ${node.op}\n${formatAst(node.left, indent + 1)}\n${formatAst(node.right, indent + 1)}`;
    case 'call':
      return [`${pad}Call`, formatAst(node.callee, indent + 1), ...node.args.map((arg) => formatAst(arg, indent + 1))].join('\n');
    case 'group':
      return `${pad}Group\n${formatAst(node.expr, indent + 1)}`;
    default:
      return `${pad}Unknown`;
  }
}

export function formatParseTree(node: ParseTreeNode, indent = 0): string {
  const pad = '  '.repeat(indent);
  const head = node.lexeme ? `${pad}${node.name} ${JSON.stringify(node.lexeme)}` : `${pad}${node.name}`;
  return [head, ...node.children.map((child) => formatParseTree(child, indent + 1))].join('\n');
}
