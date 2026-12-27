import {
  DFS_LANG_LIMITS,
  DFS_LANG_NAME,
  LANGUAGE_SIMULATION_LABEL,
  type Diagnostic,
  type SourcePos,
  type Token,
} from './ast';

const KEYWORDS = new Set([
  'let',
  'if',
  'else',
  'while',
  'fn',
  'return',
  'true',
  'false',
  'and',
  'or',
  'number',
  'string',
  'bool',
]);

const TWO_CHAR = new Set(['==', '!=', '<=', '>=']);
const ONE_CHAR_OPS = new Set(['+', '-', '*', '/', '<', '>', '=', '!']);
const PUNCT = new Set(['(', ')', '{', '}', ',', ';', ':']);

export interface LexResult {
  grammar: typeof DFS_LANG_NAME;
  label: string;
  tokens: Token[];
  errors: Diagnostic[];
}

function pos(index: number, line: number, column: number): SourcePos {
  return { index, line, column };
}

export function lexSource(source: string): LexResult {
  const errors: Diagnostic[] = [];
  const tokens: Token[] = [];
  if (source.length > DFS_LANG_LIMITS.maxSourceChars) {
    const start = pos(0, 1, 1);
    return {
      grammar: DFS_LANG_NAME,
      label: LANGUAGE_SIMULATION_LABEL,
      tokens: [{ kind: 'eof', lexeme: '', start, end: start }],
      errors: [{ message: `Source exceeds ${DFS_LANG_LIMITS.maxSourceChars} characters.`, start, end: start }],
    };
  }

  let index = 0;
  let line = 1;
  let column = 1;

  const peek = (offset = 0) => source[index + offset] ?? '';
  const advance = () => {
    const ch = source[index] ?? '';
    index += 1;
    if (ch === '\n') {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
    return ch;
  };

  while (index < source.length) {
    const start = pos(index, line, column);
    const ch = peek();
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
      advance();
      continue;
    }
    if (ch === '/' && peek(1) === '/') {
      while (index < source.length && peek() !== '\n') advance();
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let lexeme = '';
      while (/[A-Za-z0-9_]/.test(peek())) lexeme += advance();
      const end = pos(index, line, column);
      if (lexeme === 'true' || lexeme === 'false') {
        tokens.push({ kind: 'boolean', lexeme, value: lexeme === 'true', start, end });
      } else if (KEYWORDS.has(lexeme)) {
        tokens.push({ kind: 'keyword', lexeme, start, end });
      } else {
        tokens.push({ kind: 'identifier', lexeme, value: lexeme, start, end });
      }
    } else if (/[0-9]/.test(ch)) {
      let lexeme = '';
      let dots = 0;
      while (/[0-9.]/.test(peek())) {
        if (peek() === '.') dots += 1;
        lexeme += advance();
      }
      const end = pos(index, line, column);
      if (dots > 1 || lexeme.endsWith('.')) {
        errors.push({ message: `Invalid number ${JSON.stringify(lexeme)}.`, start, end });
      } else {
        tokens.push({ kind: 'number', lexeme, value: Number(lexeme), start, end });
      }
    } else if (ch === '"') {
      advance();
      let value = '';
      let closed = false;
      while (index < source.length) {
        const current = peek();
        if (current === '"') {
          advance();
          closed = true;
          break;
        }
        if (current === '\n') break;
        if (current === '\\') {
          advance();
          const escaped = advance();
          if (escaped === 'n') value += '\n';
          else if (escaped === 't') value += '\t';
          else if (escaped === '"' || escaped === '\\') value += escaped;
          else {
            errors.push({
              message: `Unknown escape \\${escaped}.`,
              start,
              end: pos(index, line, column),
            });
            value += escaped;
          }
        } else {
          value += advance();
        }
      }
      const end = pos(index, line, column);
      if (!closed) errors.push({ message: 'Unterminated string.', start, end });
      else tokens.push({ kind: 'string', lexeme: source.slice(start.index, index), value, start, end });
    } else if (TWO_CHAR.has(ch + peek(1))) {
      const lexeme = `${advance()}${advance()}`;
      tokens.push({ kind: 'operator', lexeme, start, end: pos(index, line, column) });
    } else if (ONE_CHAR_OPS.has(ch)) {
      const lexeme = advance();
      tokens.push({ kind: 'operator', lexeme, start, end: pos(index, line, column) });
    } else if (PUNCT.has(ch)) {
      const lexeme = advance();
      tokens.push({ kind: 'punct', lexeme, start, end: pos(index, line, column) });
    } else {
      const lexeme = advance();
      errors.push({
        message: `Unexpected character ${JSON.stringify(lexeme)}.`,
        start,
        end: pos(index, line, column),
      });
    }
    if (tokens.length > DFS_LANG_LIMITS.maxTokens) {
      errors.push({
        message: `Token count exceeds ${DFS_LANG_LIMITS.maxTokens}.`,
        start,
        end: pos(index, line, column),
      });
      break;
    }
  }

  const end = pos(index, line, column);
  tokens.push({ kind: 'eof', lexeme: '', start: end, end });
  return { grammar: DFS_LANG_NAME, label: LANGUAGE_SIMULATION_LABEL, tokens, errors };
}

export const LEXER_GRAMMAR_NOTES = [
  'Identifiers start with a letter or underscore and continue with letters, digits, or underscores.',
  'Keywords are let, if, else, while, fn, return, true, false, and, or, number, string, and bool.',
  'Numbers are decimal integers or a single fractional part. 1.2.3 is a lexical error.',
  'Strings use double quotes and the escapes \\n, \\t, \\", and \\\\.',
  'Comments start with // and continue to the end of the line.',
  'This lexer does not tokenize JavaScript, Python, or any other host language.',
] as const;
