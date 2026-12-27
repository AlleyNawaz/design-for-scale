import { formatAst, formatParseTree, LANGUAGE_SIMULATION_LABEL } from './ast';
import { analyzeProgram } from './analyze';
import { compileBytecode, formatBytecode, runVm } from './bytecode';
import { interpretProgram } from './interpreter';
import { compileIr, formatIr, optimizeIr } from './ir';
import { lexSource } from './lexer';
import { parseSource } from './parser';

export interface PipelineView {
  label: string;
  ok: boolean;
  source: string;
  tokens: string;
  parseTree: string;
  ast: string;
  symbols: string;
  types: string;
  ir: string;
  optimizedIr: string;
  optimizationNotes: string[];
  bytecode: string;
  interpreterOutput: string;
  vmOutput: string;
  error: string | null;
}

export const SAMPLE_PROGRAMS = {
  arithmetic: 'let x = 2 + 3 * 4;\nprint(x);',
  branch: 'let n = 4;\nif n > 3 {\n  print("big");\n} else {\n  print("small");\n}',
  loop: 'let n = 0;\nwhile n < 3 {\n  n = n + 1;\n}\nprint(n);',
  function: 'fn add(a, b) {\n  return a + b;\n}\nprint(add(2, 5));',
  closure: 'fn makeCounter() {\n  let n = 0;\n  fn inc() {\n    n = n + 1;\n    return n;\n  }\n  return inc;\n}\nlet c = makeCounter();\nprint(c());\nprint(c());',
  typed: 'let x: number = 1;\nlet y: string = "a";\nlet z: number = y;',
  fold: 'let x = 2 + 3;\nlet y = x + 4;\nprint(y);',
} as const;

export function runPipeline(source: string): PipelineView {
  const label = `${LANGUAGE_SIMULATION_LABEL} Pipeline stages are educational transformations.`;
  const lexed = lexSource(source);
  const parsed = parseSource(source);
  if (!parsed.ok || !parsed.ast) {
    return {
      label,
      ok: false,
      source,
      tokens: lexed.tokens.map((token) => `${token.kind}:${token.lexeme || 'EOF'}@${token.start.line}:${token.start.column}`).join('\n'),
      parseTree: parsed.parseTree ? formatParseTree(parsed.parseTree) : '',
      ast: '',
      symbols: '',
      types: parsed.errors.map((item) => item.message).join('\n'),
      ir: '',
      optimizedIr: '',
      optimizationNotes: [],
      bytecode: '',
      interpreterOutput: '',
      vmOutput: '',
      error: parsed.errors.map((item) => item.message).join(' '),
    };
  }
  const types = analyzeProgram(parsed.ast);
  const ir = compileIr(parsed.ast);
  const optimized = optimizeIr(ir);
  const interpreted = interpretProgram(parsed.ast);
  let bytecodeText = '';
  let vmOutput = '';
  try {
    const bytecode = compileBytecode(parsed.ast);
    bytecodeText = formatBytecode(bytecode);
    const vm = runVm(bytecode);
    vmOutput = vm.error ? vm.error : vm.output.join('\n');
  } catch (error) {
    vmOutput = error instanceof Error ? error.message : 'Bytecode compile failed.';
  }
  return {
    label,
    ok: types.ok && interpreted.ok,
    source,
    tokens: lexed.tokens.map((token) => `${token.kind}:${token.lexeme || 'EOF'}@${token.start.line}:${token.start.column}`).join('\n'),
    parseTree: parsed.parseTree ? formatParseTree(parsed.parseTree) : '',
    ast: formatAst(parsed.ast),
    symbols: types.symbols.map((item) => `${item.scope} ${item.kind} ${item.name}: ${item.type}`).join('\n'),
    types: types.ok ? 'No type errors in dfs-lang-v1.' : types.errors.map((item) => item.message).join('\n'),
    ir: formatIr(ir),
    optimizedIr: formatIr(optimized.optimized),
    optimizationNotes: optimized.notes,
    bytecode: bytecodeText,
    interpreterOutput: interpreted.error ?? interpreted.output.join('\n'),
    vmOutput,
    error: interpreted.error,
  };
}
