import {
  DFS_LANG_LIMITS,
  DFS_LANG_NAME,
  LANGUAGE_SIMULATION_LABEL,
  type Diagnostic,
  type Expr,
  type ParseTreeNode,
  type Program,
  type SourcePos,
  type Stmt,
  type Token,
  type ValueType,
} from './ast';
import { lexSource } from './lexer';

export interface ParseResult {
  grammar: typeof DFS_LANG_NAME;
  label: string;
  ok: boolean;
  ast: Program | null;
  parseTree: ParseTreeNode | null;
  errors: Diagnostic[];
  tokens: Token[];
}

class Parser {
  private index = 0;
  readonly errors: Diagnostic[] = [];

  constructor(private readonly tokens: Token[]) {}

  parseProgram(): { ast: Program; tree: ParseTreeNode } {
    const tree: ParseTreeNode = { name: 'program', children: [] };
    const body: Stmt[] = [];
    while (!this.check('eof')) {
      if (this.errors.length >= DFS_LANG_LIMITS.maxParseErrors) break;
      const stmt = this.parseStatement(tree);
      if (stmt) body.push(stmt);
    }
    tree.children.push({ name: 'EOF', lexeme: '', children: [] });
    return { ast: { kind: 'program', body }, tree };
  }

  private parseStatement(parent: ParseTreeNode): Stmt | null {
    const token = this.peek();
    if (token.kind === 'keyword' && token.lexeme === 'let') return this.parseLet(parent);
    if (token.kind === 'keyword' && token.lexeme === 'if') return this.parseIf(parent);
    if (token.kind === 'keyword' && token.lexeme === 'while') return this.parseWhile(parent);
    if (token.kind === 'keyword' && token.lexeme === 'fn') return this.parseFn(parent);
    if (token.kind === 'keyword' && token.lexeme === 'return') return this.parseReturn(parent);
    if (token.kind === 'identifier' && this.peek(1).lexeme === '=') return this.parseAssign(parent);
    return this.parseExprStmt(parent);
  }

  private parseLet(parent: ParseTreeNode): Stmt | null {
    const node: ParseTreeNode = { name: 'letDecl', children: [] };
    parent.children.push(node);
    const start = this.expectLexeme(node, 'let').start;
    const name = this.expectKind(node, 'identifier');
    let annotation: ValueType | undefined;
    if (this.matchLexeme(node, ':')) annotation = this.parseType(node);
    this.expectLexeme(node, '=');
    const init = this.parseExpression(node);
    this.expectLexeme(node, ';');
    if (!name || !init) {
      this.recover();
      return null;
    }
    return { kind: 'let', name: name.lexeme, annotation, init, start };
  }

  private parseAssign(parent: ParseTreeNode): Stmt | null {
    const node: ParseTreeNode = { name: 'assign', children: [] };
    parent.children.push(node);
    const name = this.expectKind(node, 'identifier');
    this.expectLexeme(node, '=');
    const value = this.parseExpression(node);
    this.expectLexeme(node, ';');
    if (!name || !value) {
      this.recover();
      return null;
    }
    return { kind: 'assign', name: name.lexeme, value, start: name.start };
  }

  private parseIf(parent: ParseTreeNode): Stmt | null {
    const node: ParseTreeNode = { name: 'ifStmt', children: [] };
    parent.children.push(node);
    const start = this.expectLexeme(node, 'if').start;
    const test = this.parseExpression(node);
    const consequent = this.parseBlock(node);
    let alternate: Stmt[] = [];
    if (this.matchKeyword(node, 'else')) alternate = this.parseBlock(node);
    if (!test) {
      this.recover();
      return null;
    }
    return { kind: 'if', test, consequent, alternate, start };
  }

  private parseWhile(parent: ParseTreeNode): Stmt | null {
    const node: ParseTreeNode = { name: 'whileStmt', children: [] };
    parent.children.push(node);
    const start = this.expectLexeme(node, 'while').start;
    const test = this.parseExpression(node);
    const body = this.parseBlock(node);
    if (!test) {
      this.recover();
      return null;
    }
    return { kind: 'while', test, body, start };
  }

  private parseFn(parent: ParseTreeNode): Stmt | null {
    const node: ParseTreeNode = { name: 'fnDecl', children: [] };
    parent.children.push(node);
    const start = this.expectLexeme(node, 'fn').start;
    const name = this.expectKind(node, 'identifier');
    this.expectLexeme(node, '(');
    const params: Array<{ name: string; annotation?: ValueType }> = [];
    if (!this.checkLexeme(')')) {
      do {
        const param = this.expectKind(node, 'identifier');
        let annotation: ValueType | undefined;
        if (this.matchLexeme(node, ':')) annotation = this.parseType(node);
        if (param) params.push({ name: param.lexeme, annotation });
      } while (this.matchLexeme(node, ','));
    }
    this.expectLexeme(node, ')');
    let returnType: ValueType | undefined;
    if (this.matchLexeme(node, ':')) returnType = this.parseType(node);
    const body = this.parseBlock(node);
    if (!name) {
      this.recover();
      return null;
    }
    return { kind: 'fn', name: name.lexeme, params, returnType, body, start };
  }

  private parseReturn(parent: ParseTreeNode): Stmt | null {
    const node: ParseTreeNode = { name: 'returnStmt', children: [] };
    parent.children.push(node);
    const start = this.expectLexeme(node, 'return').start;
    let value: Expr | undefined;
    if (!this.checkLexeme(';')) value = this.parseExpression(node) ?? undefined;
    this.expectLexeme(node, ';');
    return { kind: 'return', value, start };
  }

  private parseExprStmt(parent: ParseTreeNode): Stmt | null {
    const node: ParseTreeNode = { name: 'exprStmt', children: [] };
    parent.children.push(node);
    const start = this.peek().start;
    const expr = this.parseExpression(node);
    this.expectLexeme(node, ';');
    if (!expr) {
      this.recover();
      return null;
    }
    return { kind: 'expr', expr, start };
  }

  private parseBlock(parent: ParseTreeNode): Stmt[] {
    const node: ParseTreeNode = { name: 'block', children: [] };
    parent.children.push(node);
    this.expectLexeme(node, '{');
    const body: Stmt[] = [];
    while (!this.checkLexeme('}') && !this.check('eof')) {
      if (this.errors.length >= DFS_LANG_LIMITS.maxParseErrors) break;
      const stmt = this.parseStatement(node);
      if (stmt) body.push(stmt);
    }
    this.expectLexeme(node, '}');
    return body;
  }

  private parseType(parent: ParseTreeNode): ValueType {
    const token = this.peek();
    if (token.kind === 'keyword' && (token.lexeme === 'number' || token.lexeme === 'string' || token.lexeme === 'bool')) {
      this.advance();
      parent.children.push({ name: 'type', lexeme: token.lexeme, children: [] });
      return token.lexeme;
    }
    this.error(token, 'Expected a type name: number, string, or bool.');
    return 'unknown';
  }

  private parseExpression(parent: ParseTreeNode): Expr | null {
    const node: ParseTreeNode = { name: 'expression', children: [] };
    parent.children.push(node);
    return this.parseOr(node);
  }

  private parseOr(parent: ParseTreeNode): Expr | null {
    let left = this.parseAnd(parent);
    while (this.checkKeyword('or')) {
      const op = this.advance();
      parent.children.push({ name: 'operator', lexeme: op.lexeme, children: [] });
      const right = this.parseAnd(parent);
      if (!left || !right) return null;
      left = { kind: 'binary', op: 'or', left, right, start: op.start };
    }
    return left;
  }

  private parseAnd(parent: ParseTreeNode): Expr | null {
    let left = this.parseEquality(parent);
    while (this.checkKeyword('and')) {
      const op = this.advance();
      parent.children.push({ name: 'operator', lexeme: op.lexeme, children: [] });
      const right = this.parseEquality(parent);
      if (!left || !right) return null;
      left = { kind: 'binary', op: 'and', left, right, start: op.start };
    }
    return left;
  }

  private parseEquality(parent: ParseTreeNode): Expr | null {
    let left = this.parseComparison(parent);
    while (this.checkLexeme('==') || this.checkLexeme('!=')) {
      const op = this.advance();
      parent.children.push({ name: 'operator', lexeme: op.lexeme, children: [] });
      const right = this.parseComparison(parent);
      if (!left || !right) return null;
      left = { kind: 'binary', op: op.lexeme, left, right, start: op.start };
    }
    return left;
  }

  private parseComparison(parent: ParseTreeNode): Expr | null {
    let left = this.parseTerm(parent);
    while (this.checkLexeme('<') || this.checkLexeme('>') || this.checkLexeme('<=') || this.checkLexeme('>=')) {
      const op = this.advance();
      parent.children.push({ name: 'operator', lexeme: op.lexeme, children: [] });
      const right = this.parseTerm(parent);
      if (!left || !right) return null;
      left = { kind: 'binary', op: op.lexeme, left, right, start: op.start };
    }
    return left;
  }

  private parseTerm(parent: ParseTreeNode): Expr | null {
    let left = this.parseFactor(parent);
    while (this.checkLexeme('+') || this.checkLexeme('-')) {
      const op = this.advance();
      parent.children.push({ name: 'operator', lexeme: op.lexeme, children: [] });
      const right = this.parseFactor(parent);
      if (!left || !right) return null;
      left = { kind: 'binary', op: op.lexeme, left, right, start: op.start };
    }
    return left;
  }

  private parseFactor(parent: ParseTreeNode): Expr | null {
    let left = this.parseUnary(parent);
    while (this.checkLexeme('*') || this.checkLexeme('/')) {
      const op = this.advance();
      parent.children.push({ name: 'operator', lexeme: op.lexeme, children: [] });
      const right = this.parseUnary(parent);
      if (!left || !right) return null;
      left = { kind: 'binary', op: op.lexeme, left, right, start: op.start };
    }
    return left;
  }

  private parseUnary(parent: ParseTreeNode): Expr | null {
    if (this.checkLexeme('!') || this.checkLexeme('-')) {
      const op = this.advance();
      parent.children.push({ name: 'unary', lexeme: op.lexeme, children: [] });
      const expr = this.parseUnary(parent);
      if (!expr) return null;
      return { kind: 'unary', op: op.lexeme as '!' | '-', expr, start: op.start };
    }
    return this.parseCall(parent);
  }

  private parseCall(parent: ParseTreeNode): Expr | null {
    let expr = this.parsePrimary(parent);
    while (this.checkLexeme('(')) {
      const open = this.advance();
      parent.children.push({ name: 'call', lexeme: '(', children: [] });
      const args: Expr[] = [];
      if (!this.checkLexeme(')')) {
        do {
          const arg = this.parseExpression(parent);
          if (arg) args.push(arg);
        } while (this.matchLexeme(parent, ','));
      }
      this.expectLexeme(parent, ')');
      if (!expr) return null;
      expr = { kind: 'call', callee: expr, args, start: open.start };
    }
    return expr;
  }

  private parsePrimary(parent: ParseTreeNode): Expr | null {
    const token = this.peek();
    if (token.kind === 'number') {
      this.advance();
      parent.children.push({ name: 'number', lexeme: token.lexeme, children: [] });
      return { kind: 'literal', value: Number(token.value), valueType: 'number', start: token.start };
    }
    if (token.kind === 'string') {
      this.advance();
      parent.children.push({ name: 'string', lexeme: token.lexeme, children: [] });
      return { kind: 'literal', value: String(token.value), valueType: 'string', start: token.start };
    }
    if (token.kind === 'boolean') {
      this.advance();
      parent.children.push({ name: 'boolean', lexeme: token.lexeme, children: [] });
      return { kind: 'literal', value: Boolean(token.value), valueType: 'bool', start: token.start };
    }
    if (token.kind === 'identifier') {
      this.advance();
      parent.children.push({ name: 'identifier', lexeme: token.lexeme, children: [] });
      return { kind: 'variable', name: token.lexeme, start: token.start };
    }
    if (this.matchLexeme(parent, '(')) {
      const expr = this.parseExpression(parent);
      this.expectLexeme(parent, ')');
      if (!expr) return null;
      return { kind: 'group', expr, start: token.start };
    }
    this.error(token, `Expected an expression, found ${token.kind === 'eof' ? 'end of input' : JSON.stringify(token.lexeme)}.`);
    if (!this.check('eof')) this.advance();
    return null;
  }

  private peek(offset = 0): Token {
    return this.tokens[Math.min(this.index + offset, this.tokens.length - 1)];
  }

  private advance(): Token {
    const token = this.peek();
    if (!this.check('eof')) this.index += 1;
    return token;
  }

  private check(kind: Token['kind']): boolean {
    return this.peek().kind === kind;
  }

  private checkLexeme(lexeme: string): boolean {
    return this.peek().lexeme === lexeme;
  }

  private checkKeyword(lexeme: string): boolean {
    return this.peek().kind === 'keyword' && this.peek().lexeme === lexeme;
  }

  private matchLexeme(parent: ParseTreeNode, lexeme: string): boolean {
    if (!this.checkLexeme(lexeme)) return false;
    const token = this.advance();
    parent.children.push({ name: token.kind, lexeme: token.lexeme, children: [] });
    return true;
  }

  private matchKeyword(parent: ParseTreeNode, lexeme: string): boolean {
    if (!this.checkKeyword(lexeme)) return false;
    const token = this.advance();
    parent.children.push({ name: 'keyword', lexeme: token.lexeme, children: [] });
    return true;
  }

  private expectLexeme(parent: ParseTreeNode, lexeme: string): Token {
    if (this.checkLexeme(lexeme)) {
      const token = this.advance();
      parent.children.push({ name: token.kind, lexeme: token.lexeme, children: [] });
      return token;
    }
    const token = this.peek();
    this.error(token, `Expected ${JSON.stringify(lexeme)}, found ${token.kind === 'eof' ? 'end of input' : JSON.stringify(token.lexeme)}.`);
    return token;
  }

  private expectKind(parent: ParseTreeNode, kind: Token['kind']): Token | null {
    if (this.check(kind)) {
      const token = this.advance();
      parent.children.push({ name: token.kind, lexeme: token.lexeme, children: [] });
      return token;
    }
    this.error(this.peek(), `Expected ${kind}.`);
    return null;
  }

  private error(token: Token, message: string) {
    this.errors.push({ message: `${message} At ${token.start.line}:${token.start.column}.`, start: token.start, end: token.end });
  }

  private recover() {
    while (!this.check('eof') && !this.checkLexeme(';') && !this.checkLexeme('}')) this.advance();
    if (this.checkLexeme(';')) this.advance();
  }
}

export const PARSER_GRAMMAR = `program     -> statement* EOF
statement   -> letDecl | assign | ifStmt | whileStmt | fnDecl | returnStmt | exprStmt
letDecl     -> "let" IDENT (":" type)? "=" expression ";"
assign      -> IDENT "=" expression ";"
ifStmt      -> "if" expression block ("else" block)?
whileStmt   -> "while" expression block
fnDecl      -> "fn" IDENT "(" params? ")" (":" type)? block
returnStmt  -> "return" expression? ";"
exprStmt    -> expression ";"
block       -> "{" statement* "}"
expression  -> or
or          -> and ("or" and)*
and         -> equality ("and" equality)*
equality    -> comparison (("==" | "!=") comparison)*
comparison  -> term (("<" | ">" | "<=" | ">=") term)*
term        -> factor (("+" | "-") factor)*
factor      -> unary (("*" | "/") unary)*
unary       -> ("!" | "-") unary | call
call        -> primary ("(" args? ")")*
primary     -> NUMBER | STRING | BOOLEAN | IDENT | "(" expression ")"
type        -> "number" | "string" | "bool"`;

export function parseSource(source: string): ParseResult {
  const lexed = lexSource(source);
  if (lexed.errors.length > 0) {
    return {
      grammar: DFS_LANG_NAME,
      label: LANGUAGE_SIMULATION_LABEL,
      ok: false,
      ast: null,
      parseTree: null,
      errors: lexed.errors,
      tokens: lexed.tokens,
    };
  }
  const parser = new Parser(lexed.tokens);
  const { ast, tree } = parser.parseProgram();
  return {
    grammar: DFS_LANG_NAME,
    label: LANGUAGE_SIMULATION_LABEL,
    ok: parser.errors.length === 0,
    ast: parser.errors.length === 0 ? ast : ast,
    parseTree: tree,
    errors: parser.errors,
    tokens: lexed.tokens,
  };
}

export function startPos(): SourcePos {
  return { index: 0, line: 1, column: 1 };
}
