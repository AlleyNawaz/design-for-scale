/**
 * Educational SQL evaluator for the Step 40 labs.
 * Supported subset: SELECT, WITH, JOIN, WHERE, GROUP BY, HAVING, ORDER BY,
 * LIMIT, DISTINCT, aggregates, CASE, and a few window functions.
 * This is not PostgreSQL and not a full SQLite engine.
 */

export const SQL_EVALUATOR_LABEL =
  'Educational SQL evaluator. It supports the documented lab subset only. It is not PostgreSQL and not a full SQLite engine.';

export const SQL_EVALUATOR_LIMITS = [
  'No INSERT, UPDATE, DELETE, or DDL.',
  'No recursive CTEs in the browser evaluator. Recursive examples are checked with local sqlite3 in tests.',
  'No indexes, EXPLAIN, or query-plan execution.',
  'Window frames other than the default running frame are limited to the documented rolling-average form.',
];

export type SqlValue = string | number | null;
export type SqlRow = Record<string, SqlValue>;
export type SqlCatalog = Record<string, SqlRow[]>;

interface Token {
  type: 'id' | 'num' | 'str' | 'sym' | 'eof';
  value: string;
}

function tokenize(sql: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const src = sql.replace(/--.*$/gm, ' ');
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (ch === "'" ) {
      let j = i + 1;
      let value = '';
      while (j < src.length && src[j] !== "'") {
        value += src[j];
        j += 1;
      }
      tokens.push({ type: 'str', value });
      i = j + 1;
      continue;
    }
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) j += 1;
      tokens.push({ type: 'num', value: src.slice(i, j) });
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j += 1;
      tokens.push({ type: 'id', value: src.slice(i, j) });
      i = j;
      continue;
    }
    const two = src.slice(i, i + 2);
    if (['<=', '>=', '<>', '!='].includes(two)) {
      tokens.push({ type: 'sym', value: two });
      i += 2;
      continue;
    }
    tokens.push({ type: 'sym', value: ch });
    i += 1;
  }
  tokens.push({ type: 'eof', value: '' });
  return tokens;
}

class Parser {
  tokens: Token[];
  index = 0;
  constructor(sql: string) {
    this.tokens = tokenize(sql);
  }
  peek() {
    return this.tokens[this.index];
  }
  eat(value?: string) {
    const token = this.peek();
    if (value && token.value.toUpperCase() !== value.toUpperCase() && token.value !== value) {
      throw new Error(`Expected ${value}, found ${token.value || 'end of query'}`);
    }
    this.index += 1;
    return token;
  }
  match(value: string) {
    const token = this.peek();
    if (token.type === 'id' && token.value.toUpperCase() === value.toUpperCase()) {
      this.index += 1;
      return true;
    }
    if (token.value === value) {
      this.index += 1;
      return true;
    }
    return false;
  }
}

type Expr =
  | { kind: 'lit'; value: SqlValue }
  | { kind: 'col'; name: string }
  | { kind: 'bin'; op: string; left: Expr; right: Expr }
  | { kind: 'un'; op: string; expr: Expr }
  | { kind: 'call'; name: string; args: Expr[]; distinct?: boolean }
  | { kind: 'case'; branches: Array<{ when: Expr; then: Expr }>; otherwise: Expr | null }
  | { kind: 'isnull'; expr: Expr; negated: boolean }
  | { kind: 'window'; fn: Expr; partition: Expr[]; order: Array<{ expr: Expr; dir: 'ASC' | 'DESC' }>; preceding: number | null };

function parseExpr(parser: Parser): Expr {
  return parseOr(parser);
}

function parseOr(parser: Parser): Expr {
  let left = parseAnd(parser);
  while (parser.match('OR')) left = { kind: 'bin', op: 'OR', left, right: parseAnd(parser) };
  return left;
}

function parseAnd(parser: Parser): Expr {
  let left = parseCmp(parser);
  while (parser.match('AND')) left = { kind: 'bin', op: 'AND', left, right: parseCmp(parser) };
  return left;
}

function parseCmp(parser: Parser): Expr {
  const left = parseAdd(parser);
  if (parser.match('IS')) {
    const negated = parser.match('NOT');
    parser.eat('NULL');
    return { kind: 'isnull', expr: left, negated };
  }
  const op = parser.peek().value;
  if (['=', '<', '>', '<=', '>=', '<>', '!='].includes(op)) {
    parser.eat();
    return { kind: 'bin', op, left, right: parseAdd(parser) };
  }
  if (parser.match('LIKE')) {
    return { kind: 'bin', op: 'LIKE', left, right: parseAdd(parser) };
  }
  return left;
}

function parseAdd(parser: Parser): Expr {
  let left = parseMul(parser);
  while (parser.peek().value === '+' || parser.peek().value === '-') {
    const op = parser.eat().value;
    left = { kind: 'bin', op, left, right: parseMul(parser) };
  }
  return left;
}

function parseMul(parser: Parser): Expr {
  let left = parseUnary(parser);
  while (parser.peek().value === '*' || parser.peek().value === '/') {
    const op = parser.eat().value;
    left = { kind: 'bin', op, left, right: parseUnary(parser) };
  }
  return left;
}

function parseUnary(parser: Parser): Expr {
  if (parser.match('NOT')) return { kind: 'un', op: 'NOT', expr: parseUnary(parser) };
  if (parser.peek().value === '-') {
    parser.eat();
    return { kind: 'un', op: '-', expr: parseUnary(parser) };
  }
  return parsePrimary(parser);
}

function parsePrimary(parser: Parser): Expr {
  const token = parser.peek();
  if (token.type === 'num') {
    parser.eat();
    return { kind: 'lit', value: Number(token.value) };
  }
  if (token.type === 'str') {
    parser.eat();
    return { kind: 'lit', value: token.value };
  }
  if (parser.match('NULL')) return { kind: 'lit', value: null };
  if (parser.match('CASE')) {
    const branches: Array<{ when: Expr; then: Expr }> = [];
    while (parser.match('WHEN')) {
      const when = parseExpr(parser);
      parser.eat('THEN');
      branches.push({ when, then: parseExpr(parser) });
    }
    let otherwise: Expr | null = null;
    if (parser.match('ELSE')) otherwise = parseExpr(parser);
    parser.eat('END');
    return { kind: 'case', branches, otherwise };
  }
  if (parser.peek().value === '(') {
    parser.eat('(');
    const expr = parseExpr(parser);
    parser.eat(')');
    return expr;
  }
  if (token.type === 'id') {
    const name = parser.eat().value;
    if (parser.peek().value === '(') {
      parser.eat('(');
      let distinct = false;
      if (parser.match('DISTINCT')) distinct = true;
      const args: Expr[] = [];
      if (parser.peek().value !== ')') {
        if (parser.peek().value === '*') {
          parser.eat('*');
          args.push({ kind: 'col', name: '*' });
        } else {
          args.push(parseExpr(parser));
          while (parser.match(',')) args.push(parseExpr(parser));
        }
      }
      parser.eat(')');
      const call: Expr = { kind: 'call', name: name.toUpperCase(), args, distinct };
      if (parser.match('OVER')) {
        parser.eat('(');
        const partition: Expr[] = [];
        const order: Array<{ expr: Expr; dir: 'ASC' | 'DESC' }> = [];
        if (parser.match('PARTITION')) {
          parser.eat('BY');
          partition.push(parseExpr(parser));
          while (parser.match(',')) partition.push(parseExpr(parser));
        }
        if (parser.match('ORDER')) {
          parser.eat('BY');
          const readOrder = () => {
            const expr = parseExpr(parser);
            const dir = parser.match('DESC') ? 'DESC' : (parser.match('ASC'), 'ASC');
            order.push({ expr, dir });
          };
          readOrder();
          while (parser.match(',')) readOrder();
        }
        let preceding: number | null = null;
        if (parser.match('ROWS')) {
          parser.eat('BETWEEN');
          preceding = Number(parser.eat().value);
          parser.eat('PRECEDING');
          parser.eat('AND');
          parser.eat('CURRENT');
          parser.eat('ROW');
        }
        parser.eat(')');
        return { kind: 'window', fn: call, partition, order, preceding };
      }
      return call;
    }
    let col = name;
    if (parser.match('.')) col = `${name}.${parser.eat().value}`;
    return { kind: 'col', name: col };
  }
  throw new Error(`Unexpected token ${token.value}`);
}

interface SelectStmt {
  distinct: boolean;
  columns: Array<{ expr: Expr; alias: string }>;
  from: { name: string; alias: string; subquery?: SelectStmt | CteQuery };
  joins: Array<{ type: 'INNER' | 'LEFT'; name: string; alias: string; on: Expr; subquery?: SelectStmt | CteQuery }>;
  where?: Expr;
  groupBy: Expr[];
  having?: Expr;
  orderBy: Array<{ expr: Expr; dir: 'ASC' | 'DESC' }>;
  limit?: number;
}

interface CteQuery {
  ctes: Array<{ name: string; query: SelectStmt }>;
  query: SelectStmt;
}

function parseSelect(parser: Parser): SelectStmt {
  parser.eat('SELECT');
  const distinct = parser.match('DISTINCT');
  const columns: Array<{ expr: Expr; alias: string }> = [];
  const readCol = () => {
    if (parser.peek().value === '*') {
      parser.eat('*');
      columns.push({ expr: { kind: 'col', name: '*' }, alias: '*' });
      return;
    }
    const expr = parseExpr(parser);
    let alias = expr.kind === 'col' ? expr.name.split('.').pop() ?? 'col' : `expr${columns.length + 1}`;
    if (parser.match('AS')) alias = parser.eat().value;
    else if (parser.peek().type === 'id' && !['FROM', 'WHERE', 'GROUP', 'ORDER', 'LIMIT', 'HAVING', 'JOIN', 'INNER', 'LEFT'].includes(parser.peek().value.toUpperCase())) {
      alias = parser.eat().value;
    }
    columns.push({ expr, alias });
  };
  readCol();
  while (parser.match(',')) readCol();
  parser.eat('FROM');
  const from = parseSource(parser);
  const joins: SelectStmt['joins'] = [];
  while (true) {
    let type: 'INNER' | 'LEFT' | null = null;
    if (parser.match('LEFT')) {
      parser.match('OUTER');
      parser.eat('JOIN');
      type = 'LEFT';
    } else if (parser.match('INNER')) {
      parser.eat('JOIN');
      type = 'INNER';
    } else if (parser.match('JOIN')) type = 'INNER';
    if (!type) break;
    const source = parseSource(parser);
    parser.eat('ON');
    joins.push({ type, ...source, on: parseExpr(parser) });
  }
  const stmt: SelectStmt = { distinct, columns, from, joins, groupBy: [], orderBy: [] };
  if (parser.match('WHERE')) stmt.where = parseExpr(parser);
  if (parser.match('GROUP')) {
    parser.eat('BY');
    stmt.groupBy.push(parseExpr(parser));
    while (parser.match(',')) stmt.groupBy.push(parseExpr(parser));
  }
  if (parser.match('HAVING')) stmt.having = parseExpr(parser);
  if (parser.match('ORDER')) {
    parser.eat('BY');
    const readOrder = () => {
      const expr = parseExpr(parser);
      const dir = parser.match('DESC') ? 'DESC' : (parser.match('ASC'), 'ASC');
      stmt.orderBy.push({ expr, dir });
    };
    readOrder();
    while (parser.match(',')) readOrder();
  }
  if (parser.match('LIMIT')) stmt.limit = Number(parser.eat().value);
  return stmt;
}

function parseSource(parser: Parser): { name: string; alias: string; subquery?: SelectStmt | CteQuery } {
  if (parser.peek().value === '(') {
    parser.eat('(');
    const subquery = parser.peek().value.toUpperCase() === 'WITH' ? parseQuery(parser) : parseSelect(parser);
    parser.eat(')');
    parser.match('AS');
    const alias = parser.peek().type === 'id' ? parser.eat().value : 'sub';
    return { name: alias, alias, subquery };
  }
  const name = parser.eat().value;
  parser.match('AS');
  const alias = parser.peek().type === 'id' && !['ON', 'WHERE', 'JOIN', 'INNER', 'LEFT', 'GROUP', 'ORDER', 'LIMIT'].includes(parser.peek().value.toUpperCase())
    ? parser.eat().value
    : name;
  return { name, alias };
}

function parseQuery(parser: Parser): CteQuery {
  const ctes: Array<{ name: string; query: SelectStmt }> = [];
  if (parser.match('WITH')) {
    if (parser.match('RECURSIVE')) throw new Error('Recursive CTEs are outside the browser evaluator. Run the reference SQL with local sqlite3.');
    const readCte = () => {
      const name = parser.eat().value;
      parser.eat('AS');
      parser.eat('(');
      const query = parseSelect(parser);
      parser.eat(')');
      ctes.push({ name, query });
    };
    readCte();
    while (parser.match(',')) readCte();
  }
  return { ctes, query: parseSelect(parser) };
}

function truthy(value: SqlValue): boolean {
  return value !== null && value !== 0 && value !== '';
}

function likeMatch(value: SqlValue, pattern: SqlValue): boolean {
  if (value === null || pattern === null) return false;
  const escaped = String(pattern).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.');
  return new RegExp(`^${escaped}$`).test(String(value));
}

function evalExpr(expr: Expr, row: SqlRow, groups?: SqlRow[]): SqlValue {
  if (expr.kind === 'lit') return expr.value;
  if (expr.kind === 'col') {
    if (expr.name === '*') return 1;
    if (expr.name in row) return row[expr.name];
    const suffix = Object.keys(row).find((key) => key.endsWith(`.${expr.name}`) || key === expr.name);
    return suffix ? row[suffix] : null;
  }
  if (expr.kind === 'un') {
    const value = evalExpr(expr.expr, row, groups);
    if (expr.op === 'NOT') return truthy(value) ? 0 : 1;
    return value === null ? null : -Number(value);
  }
  if (expr.kind === 'isnull') {
    const isNull = evalExpr(expr.expr, row, groups) === null;
    return (expr.negated ? !isNull : isNull) ? 1 : 0;
  }
  if (expr.kind === 'bin') {
    const left = evalExpr(expr.left, row, groups);
    const right = evalExpr(expr.right, row, groups);
    if (expr.op === 'AND') return truthy(left) && truthy(right) ? 1 : 0;
    if (expr.op === 'OR') return truthy(left) || truthy(right) ? 1 : 0;
    if (expr.op === 'LIKE') return likeMatch(left, right) ? 1 : 0;
    if (left === null || right === null) return expr.op === '=' ? (left === right ? 1 : 0) : 0;
    if (expr.op === '=') return left === right || Number(left) === Number(right) && String(left) !== '' ? 1 : 0;
    if (expr.op === '!=' || expr.op === '<>') return left !== right ? 1 : 0;
    if (expr.op === '<') return left < right ? 1 : 0;
    if (expr.op === '>') return left > right ? 1 : 0;
    if (expr.op === '<=') return left <= right ? 1 : 0;
    if (expr.op === '>=') return left >= right ? 1 : 0;
    if (expr.op === '+') return Number(left) + Number(right);
    if (expr.op === '-') return Number(left) - Number(right);
    if (expr.op === '*') return Number(left) * Number(right);
    if (expr.op === '/') return Number(right) === 0 ? null : Number(left) / Number(right);
  }
  if (expr.kind === 'case') {
    for (const branch of expr.branches) {
      if (truthy(evalExpr(branch.when, row, groups))) return evalExpr(branch.then, row, groups);
    }
    return expr.otherwise ? evalExpr(expr.otherwise, row, groups) : null;
  }
  if (expr.kind === 'call') {
    const name = expr.name;
    if (['COUNT', 'SUM', 'AVG', 'MIN', 'MAX'].includes(name) && groups) {
      const values = groups.map((item) => (expr.args[0]?.kind === 'col' && expr.args[0].name === '*' ? 1 : evalExpr(expr.args[0], item, undefined)));
      if (name === 'COUNT') {
        const filtered = expr.distinct ? [...new Set(values.filter((value) => value !== null).map(String))] : values.filter((value) => expr.args[0]?.kind === 'col' && expr.args[0].name === '*' ? true : value !== null);
        return filtered.length;
      }
      const nums = values.filter((value) => value !== null).map(Number);
      if (name === 'SUM') return nums.reduce((sum, value) => sum + value, 0);
      if (name === 'AVG') return nums.length ? nums.reduce((sum, value) => sum + value, 0) / nums.length : null;
      if (name === 'MIN') return nums.length ? Math.min(...nums) : null;
      if (name === 'MAX') return nums.length ? Math.max(...nums) : null;
    }
    const args = expr.args.map((arg) => evalExpr(arg, row, groups));
    if (name === 'SUBSTR') {
      const text = String(args[0] ?? '');
      const start = Number(args[1] ?? 1);
      const len = args[2] === undefined ? undefined : Number(args[2]);
      return text.substr(Math.max(0, start - 1), len);
    }
    if (name === 'ROUND') {
      const digits = Number(args[1] ?? 0);
      const factor = 10 ** digits;
      return Math.round(Number(args[0]) * factor) / factor;
    }
    if (name === 'COALESCE') return args.find((value) => value !== null) ?? null;
  }
  if (expr.kind === 'window') return null;
  return null;
}

function qualify(alias: string, row: SqlRow): SqlRow {
  const out: SqlRow = { ...row };
  for (const [key, value] of Object.entries(row)) out[`${alias}.${key}`] = value;
  return out;
}

function mergeRows(left: SqlRow, right: SqlRow | null, rightAlias: string, rightCols: string[]): SqlRow {
  const out = { ...left };
  for (const col of rightCols) {
    const value = right ? right[col] ?? null : null;
    out[col] = out[col] === undefined ? value : out[col];
    out[`${rightAlias}.${col}`] = value;
  }
  return out;
}

function executeSelect(stmt: SelectStmt, catalog: SqlCatalog): { columns: string[]; rows: SqlRow[] } {
  const resolve = (name: string, alias: string, subquery?: SelectStmt | CteQuery) => {
    if (subquery) {
      const result = 'query' in subquery ? executeQuery(subquery, catalog) : executeSelect(subquery, catalog);
      return result.rows.map((row) => qualify(alias, row));
    }
    const table = catalog[name];
    if (!table) throw new Error(`Unknown table ${name}`);
    return table.map((row) => qualify(alias, row));
  };
  let rows = resolve(stmt.from.name, stmt.from.alias, stmt.from.subquery);
  for (const join of stmt.joins) {
    const rightRows = resolve(join.name, join.alias, join.subquery);
    const rightCols = rightRows[0] ? Object.keys(rightRows[0]).filter((key) => !key.includes('.')) : catalog[join.name]?.[0] ? Object.keys(catalog[join.name][0]) : [];
    const next: SqlRow[] = [];
    for (const left of rows) {
      let matched = false;
      for (const right of rightRows) {
        const combined = { ...left, ...right };
        if (truthy(evalExpr(join.on, combined))) {
          next.push(combined);
          matched = true;
        }
      }
      if (!matched && join.type === 'LEFT') next.push(mergeRows(left, null, join.alias, rightCols));
    }
    rows = next;
  }
  if (stmt.where) rows = rows.filter((row) => truthy(evalExpr(stmt.where!, row)));

  const hasAgg = stmt.columns.some((col) => containsAgg(col.expr)) || stmt.groupBy.length > 0;
  let projected: SqlRow[] = [];
  if (hasAgg) {
    const groups = new Map<string, SqlRow[]>();
    for (const row of rows) {
      const key = stmt.groupBy.map((expr) => String(resolveAlias(expr, stmt, row))).join('|') || 'all';
      const list = groups.get(key) ?? [];
      list.push(row);
      groups.set(key, list);
    }
    if (groups.size === 0 && stmt.groupBy.length === 0) groups.set('all', []);
    for (const group of groups.values()) {
      const sample = group[0] ?? {};
      const out: SqlRow = {};
      for (const col of stmt.columns) out[col.alias] = evalExpr(col.expr, sample, group);
      if (stmt.having && !truthy(evalExpr(stmt.having, { ...sample, ...out }, group))) continue;
      projected.push(out);
    }
    applyWindows(stmt, projected, projected);
  } else {
    projected = rows.map((row) => {
      const out: SqlRow = { ...row };
      for (const col of stmt.columns) {
        if (col.alias === '*') continue;
        out[col.alias] = col.expr.kind === 'window' ? null : evalExpr(col.expr, row);
      }
      return out;
    });
    applyWindows(stmt, rows, projected);
  }

  if (stmt.distinct) {
    const seen = new Set<string>();
    projected = projected.filter((row) => {
      const key = stmt.columns.map((col) => String(row[col.alias])).join('|');
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  if (stmt.orderBy.length) {
    projected.sort((a, b) => {
      for (const item of stmt.orderBy) {
        const left = orderValue(item.expr, a);
        const right = orderValue(item.expr, b);
        if (left === right) continue;
        const cmp = left! < right! ? -1 : 1;
        return item.dir === 'DESC' ? -cmp : cmp;
      }
      return 0;
    });
  }
  if (stmt.limit !== undefined) projected = projected.slice(0, stmt.limit);
  const columns = stmt.columns[0]?.alias === '*' ? Object.keys(projected[0] ?? {}).filter((key) => !key.includes('.')) : stmt.columns.map((col) => col.alias);
  return {
    columns,
    rows: projected.map((row) => {
      const out: SqlRow = {};
      for (const col of columns) out[col] = row[col] ?? null;
      return out;
    }),
  };
}

function resolveAlias(expr: Expr, stmt: SelectStmt, row: SqlRow): SqlValue {
  if (expr.kind === 'col') {
    const match = stmt.columns.find((col) => col.alias === expr.name);
    if (match) return evalExpr(match.expr, row);
  }
  return evalExpr(expr, row);
}

function orderValue(expr: Expr, row: SqlRow): SqlValue {
  if (expr.kind === 'col') return row[expr.name] ?? row[expr.name.split('.').pop() ?? ''] ?? null;
  return evalExpr(expr, row);
}

function containsAgg(expr: Expr): boolean {
  if (expr.kind === 'window') return false;
  if (expr.kind === 'call' && ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX'].includes(expr.name) ) return true;
  if (expr.kind === 'bin') return containsAgg(expr.left) || containsAgg(expr.right);
  if (expr.kind === 'un' || expr.kind === 'isnull') return containsAgg(expr.expr);
  if (expr.kind === 'case') return expr.branches.some((branch) => containsAgg(branch.when) || containsAgg(branch.then)) || Boolean(expr.otherwise && containsAgg(expr.otherwise));
  if (expr.kind === 'call') return expr.args.some((arg) => containsAgg(arg));
  return false;
}

function applyWindows(stmt: SelectStmt, sourceRows: SqlRow[], projected: SqlRow[]) {
  stmt.columns.forEach((col) => {
    if (col.expr.kind !== 'window') return;
    const windowExpr = col.expr;
    const partitions = new Map<string, number[]>();
    sourceRows.forEach((row, index) => {
      const key = windowExpr.partition.map((expr) => String(evalExpr(expr, row))).join('|');
      const list = partitions.get(key) ?? [];
      list.push(index);
      partitions.set(key, list);
    });
    for (const indexes of partitions.values()) {
      const ordered = [...indexes].sort((a, b) => {
        for (const item of windowExpr.order) {
          const left = evalExpr(item.expr, sourceRows[a]);
          const right = evalExpr(item.expr, sourceRows[b]);
          if (left === right) continue;
          const cmp = (left ?? 0) < (right ?? 0) ? -1 : 1;
          return item.dir === 'DESC' ? -cmp : cmp;
        }
        return 0;
      });
      ordered.forEach((rowIndex, position) => {
        const fn = windowExpr.fn;
        if (fn.kind !== 'call') return;
        if (fn.name === 'ROW_NUMBER') projected[rowIndex][col.alias] = position + 1;
        else if (fn.name === 'RANK') {
          const current = windowExpr.order.map((item) => evalExpr(item.expr, sourceRows[rowIndex])).join('|');
          const first = ordered.findIndex((idx) => windowExpr.order.map((item) => evalExpr(item.expr, sourceRows[idx])).join('|') === current);
          projected[rowIndex][col.alias] = first + 1;
        } else if (fn.name === 'LAG') {
          const prev = ordered[position - 1];
          projected[rowIndex][col.alias] = prev === undefined ? null : evalExpr(fn.args[0], sourceRows[prev]);
        } else if (fn.name === 'SUM' || fn.name === 'AVG') {
          const start = windowExpr.preceding === null ? 0 : Math.max(0, position - windowExpr.preceding);
          const frame = ordered.slice(start, position + 1);
          const values = frame.map((idx) => {
            const raw = evalExpr(fn.args[0], sourceRows[idx]);
            if (raw !== null && raw !== undefined) return Number(raw);
            if (fn.args[0].kind === 'col') return Number(sourceRows[idx][fn.args[0].name] ?? 0);
            return 0;
          });
          const sum = values.reduce((total, value) => total + value, 0);
          projected[rowIndex][col.alias] = fn.name === 'SUM' ? sum : Number((sum / values.length).toFixed(2));
        }
      });
    }
  });
}

function executeQuery(query: CteQuery, catalog: SqlCatalog) {
  const next = { ...catalog };
  for (const cte of query.ctes) {
    const result = executeSelect(cte.query, next);
    next[cte.name] = result.rows;
  }
  return executeSelect(query.query, next);
}

export function evaluateEducationalSql(sql: string, catalog: SqlCatalog) {
  try {
    if (/\b(insert|update|delete|drop|alter|create)\b/i.test(sql)) {
      return { ok: false as const, error: 'Only read-only SELECT statements are allowed.', label: SQL_EVALUATOR_LABEL, limits: SQL_EVALUATOR_LIMITS };
    }
    const parser = new Parser(sql.trim().replace(/;+\s*$/, ''));
    const query = parseQuery(parser);
    if (parser.peek().type !== 'eof') throw new Error(`Unexpected token ${parser.peek().value}`);
    const result = executeQuery(query, catalog);
    return { ok: true as const, ...result, label: SQL_EVALUATOR_LABEL, limits: SQL_EVALUATOR_LIMITS };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : 'The evaluator could not run this query.',
      label: SQL_EVALUATOR_LABEL,
      limits: SQL_EVALUATOR_LIMITS,
    };
  }
}

export function resultsMatch(actual: SqlRow[], expected: SqlRow[], columns: string[]) {
  if (actual.length !== expected.length) return false;
  return actual.every((row, index) =>
    columns.every((column) => normalize(row[column]) === normalize(expected[index][column])),
  );
}

function normalize(value: SqlValue | undefined) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return Number(value.toFixed(4)).toString();
  const numeric = Number(value);
  if (value !== '' && !Number.isNaN(numeric) && /^-?\d+(\.\d+)?$/.test(String(value))) return Number(numeric.toFixed(4)).toString();
  return String(value);
}
