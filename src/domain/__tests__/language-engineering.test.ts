import { describe, expect, it } from 'vitest';
import {
  addReference,
  allocateObject,
  compactHeap,
  compileBytecodeSource,
  createHeap,
  createVm,
  interpretSource,
  lexSource,
  markAndSweep,
  optimizeIr,
  parseSource,
  heapUsage,
  reachableIds,
  runPipeline,
  runVm,
  SAMPLE_PROGRAMS,
  seedGcExample,
  simulateConcurrency,
  stepVm,
  typecheckSource,
  compileIr,
} from '@/domain/language-engineering';

describe('language engineering engines', () => {
  it('lexes a small program with positions and reports lexical errors', () => {
    const lexed = lexSource('let x = 2 + 3 * 4;');
    expect(lexed.errors).toEqual([]);
    expect(lexed.tokens.map((token) => token.lexeme)).toEqual(['let', 'x', '=', '2', '+', '3', '*', '4', ';', '']);
    expect(lexed.tokens[0].start.line).toBe(1);
    const bad = lexSource('let x = "oops;');
    expect(bad.errors.some((error) => /Unterminated string/.test(error.message))).toBe(true);
  });

  it('parses precedence into a stable AST and reports syntax errors', () => {
    const parsed = parseSource(SAMPLE_PROGRAMS.arithmetic);
    expect(parsed.ok).toBe(true);
    expect(parsed.ast?.body[0]).toMatchObject({ kind: 'let', name: 'x' });
    const init = parsed.ast?.body[0] && parsed.ast.body[0].kind === 'let' ? parsed.ast.body[0].init : null;
    expect(init).toMatchObject({ kind: 'binary', op: '+' });
    if (init && init.kind === 'binary') expect(init.right).toMatchObject({ kind: 'binary', op: '*' });
    const broken = parseSource('let x = 1');
    expect(broken.ok).toBe(false);
    expect(broken.errors.length).toBeGreaterThan(0);
  });

  it('interprets arithmetic, functions, loops, closures, and runtime errors', () => {
    expect(interpretSource(SAMPLE_PROGRAMS.arithmetic).output).toEqual(['14']);
    expect(interpretSource(SAMPLE_PROGRAMS.function).output).toEqual(['7']);
    expect(interpretSource(SAMPLE_PROGRAMS.loop).output).toEqual(['3']);
    expect(interpretSource(SAMPLE_PROGRAMS.branch).output).toEqual(['big']);
    expect(interpretSource(SAMPLE_PROGRAMS.closure).output).toEqual(['1', '2']);
    const div = interpretSource('print(1 / 0);');
    expect(div.ok).toBe(false);
    expect(div.error).toMatch(/Division by zero/);
    expect(interpretSource(SAMPLE_PROGRAMS.arithmetic).trace.length).toBeGreaterThan(0);
  });

  it('typechecks the subset and explains mismatches', () => {
    expect(typecheckSource(SAMPLE_PROGRAMS.arithmetic).ok).toBe(true);
    const bad = typecheckSource(SAMPLE_PROGRAMS.typed);
    expect(bad.ok).toBe(false);
    expect(bad.errors.some((error) => /annotated number/.test(error.message))).toBe(true);
  });

  it('compiles and steps bytecode for a named function', () => {
    const compiled = compileBytecodeSource(SAMPLE_PROGRAMS.function);
    expect(compiled.ok).toBe(true);
    expect(compiled.bytecode?.instructions.some((instr) => instr.op === 'CALL')).toBe(true);
    const finished = runVm(compiled.bytecode!);
    expect(finished.error).toBeNull();
    expect(finished.output).toEqual(['7']);
    let state = createVm(compiled.bytecode!);
    state = stepVm(compiled.bytecode!, state);
    expect(state.last.length).toBeGreaterThan(0);
  });

  it('folds constants and collects unreachable heap objects', () => {
    const parsed = parseSource(SAMPLE_PROGRAMS.fold);
    const optimized = optimizeIr(compileIr(parsed.ast!));
    expect(optimized.notes.some((note) => /Folded/.test(note))).toBe(true);
    const heap = seedGcExample();
    expect(reachableIds(heap).sort()).toEqual(['o1', 'o2', 'o3']);
    const collected = markAndSweep(heap);
    expect(collected.objects.filter((object) => object.freed).map((object) => object.id).sort()).toEqual(['o4', 'o5', 'o6']);
    let custom = createHeap();
    custom = allocateObject(custom, 'a', 2, true);
    custom = allocateObject(custom, 'b', 2);
    custom = addReference(custom, 'o1', 'o2');
    expect(markAndSweep(custom).objects.every((object) => !object.freed)).toBe(true);
    let fragmented = createHeap();
    fragmented = allocateObject(fragmented, 'keepA', 3, true);
    fragmented = allocateObject(fragmented, 'hole', 3);
    fragmented = allocateObject(fragmented, 'keepB', 3, true);
    fragmented = markAndSweep(fragmented);
    expect(fragmented.objects.find((object) => object.id === 'o2')?.freed).toBe(true);
    expect(heapUsage(fragmented).freeUnits).toBe(10);
    expect(heapUsage(fragmented).contiguousFreeUnits).toBe(7);
    expect(heapUsage(fragmented).fragmentedUnits).toBe(3);
    expect(allocateObject(fragmented, 'tooWide', 8).objects.some((object) => object.label === 'tooWide')).toBe(false);
    const compacted = compactHeap(fragmented);
    expect(heapUsage(compacted).fragmentedUnits).toBe(0);
    expect(allocateObject(compacted, 'fits', 8).objects.some((object) => object.label === 'fits' && !object.freed)).toBe(true);
  });

  it('keeps concurrency schedules deterministic', () => {
    expect(simulateConcurrency('race').finalCounter).toBe(1);
    expect(simulateConcurrency('lock').finalCounter).toBe(2);
    expect(simulateConcurrency('atomic').finalCounter).toBe(2);
    expect(simulateConcurrency('message').finalCounter).toBe(2);
    expect(simulateConcurrency('async').finalCounter).toBe(2);
  });

  it('runs the pipeline for a valid sample', () => {
    const pipeline = runPipeline(SAMPLE_PROGRAMS.arithmetic);
    expect(pipeline.ast).toMatch(/Binary \+/);
    expect(pipeline.interpreterOutput).toBe('14');
    expect(pipeline.vmOutput).toBe('14');
  });
});
