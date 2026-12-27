/** Deterministic number-representation helpers. Integer wrap is modular, not clamped. */

export interface ParsedNumber {
  ok: boolean;
  value: number | null;
  error: string | null;
}

export interface IntRepresentation {
  bits: number;
  signed: boolean;
  input: number;
  stored: number;
  unsigned: number;
  binary: string;
  hex: string;
  overflowed: boolean;
  wrapped: boolean;
}

export interface Float32Inspection {
  input: number;
  stored: number;
  bits: string;
  hex: string;
  sign: 0 | 1;
  exponent: number;
  fraction: number;
  kind: 'finite' | 'zero' | 'infinity' | 'nan';
  roundingNote: string;
}

function finiteInt(raw: string): ParsedNumber {
  const trimmed = raw.trim();
  if (!/^[+-]?\d+$/.test(trimmed)) {
    return { ok: false, value: null, error: 'Enter a whole decimal integer.' };
  }
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value)) {
    return { ok: false, value: null, error: 'The integer is outside the safe teaching range.' };
  }
  return { ok: true, value, error: null };
}

export function parseDecimal(raw: string): ParsedNumber {
  return finiteInt(raw);
}

export function parseBinary(raw: string): ParsedNumber {
  const trimmed = raw.trim().replace(/^0b/i, '');
  if (!/^[01]+$/.test(trimmed) || trimmed.length > 32) {
    return { ok: false, value: null, error: 'Enter 1 to 32 binary digits.' };
  }
  return { ok: true, value: Number.parseInt(trimmed, 2), error: null };
}

export function parseHex(raw: string): ParsedNumber {
  const trimmed = raw.trim().replace(/^0x/i, '');
  if (!/^[0-9a-fA-F]+$/.test(trimmed) || trimmed.length > 8) {
    return { ok: false, value: null, error: 'Enter 1 to 8 hexadecimal digits.' };
  }
  return { ok: true, value: Number.parseInt(trimmed, 16), error: null };
}

export function parseOctal(raw: string): ParsedNumber {
  const trimmed = raw.trim().replace(/^0o/i, '');
  if (!/^[0-7]+$/.test(trimmed) || trimmed.length > 11) {
    return { ok: false, value: null, error: 'Enter 1 to 11 octal digits.' };
  }
  return { ok: true, value: Number.parseInt(trimmed, 8), error: null };
}

export function representInt(value: number, bits: 8 | 16 | 32, signed: boolean): IntRepresentation {
  const width = bits;
  const modulus = 2 ** width;
  const truncated = Math.trunc(Number.isFinite(value) ? value : 0);
  const unsigned = ((truncated % modulus) + modulus) % modulus;
  let stored = unsigned;
  if (signed && unsigned >= modulus / 2) stored = unsigned - modulus;
  const min = signed ? -(modulus / 2) : 0;
  const max = signed ? modulus / 2 - 1 : modulus - 1;
  const overflowed = truncated < min || truncated > max;
  return {
    bits,
    signed,
    input: truncated,
    stored,
    unsigned,
    binary: unsigned.toString(2).padStart(width, '0'),
    hex: `0x${unsigned.toString(16).toUpperCase().padStart(width / 4, '0')}`,
    overflowed,
    wrapped: overflowed && stored !== truncated,
  };
}

export function addSigned(a: number, b: number, bits: 8 | 16 | 32): IntRepresentation & { sum: number } {
  const left = representInt(a, bits, true);
  const right = representInt(b, bits, true);
  const result = representInt(left.stored + right.stored, bits, true);
  return { ...result, sum: result.stored };
}

export function inspectFloat32(value: number): Float32Inspection {
  const buffer = new ArrayBuffer(4);
  const view = new DataView(buffer);
  view.setFloat32(0, value, false);
  const bitsValue = view.getUint32(0, false);
  const stored = view.getFloat32(0, false);
  const sign = (bitsValue >>> 31) as 0 | 1;
  const exponent = (bitsValue >>> 23) & 0xff;
  const fraction = bitsValue & 0x7fffff;
  let kind: Float32Inspection['kind'] = 'finite';
  if (exponent === 0xff && fraction !== 0) kind = 'nan';
  else if (exponent === 0xff) kind = 'infinity';
  else if (exponent === 0 && fraction === 0) kind = 'zero';
  const roundingNote =
    kind === 'finite' && stored !== value
      ? 'The stored IEEE 754 binary32 value differs from the decimal input because many decimals are not exact binary fractions.'
      : 'The stored bits match the inspected value under IEEE 754 binary32 rules.';
  return {
    input: value,
    stored,
    bits: bitsValue.toString(2).padStart(32, '0'),
    hex: `0x${bitsValue.toString(16).toUpperCase().padStart(8, '0')}`,
    sign,
    exponent,
    fraction,
    kind,
    roundingNote,
  };
}

export function endianBytes(value: number, endian: 'little' | 'big'): string[] {
  const unsigned = representInt(value, 32, false).unsigned;
  const bytes = [
    (unsigned >>> 24) & 0xff,
    (unsigned >>> 16) & 0xff,
    (unsigned >>> 8) & 0xff,
    unsigned & 0xff,
  ];
  const ordered = endian === 'little' ? [...bytes].reverse() : bytes;
  return ordered.map((byte) => byte.toString(16).toUpperCase().padStart(2, '0'));
}

export function applyMask(value: number, mask: number): { result: number; binary: string } {
  const result = (value & mask) >>> 0;
  return { result, binary: result.toString(2).padStart(32, '0') };
}

export function signExtend(value: number, fromBits: 8 | 16, toBits: 16 | 32): IntRepresentation {
  if (toBits <= fromBits) {
    return representInt(value, toBits === 16 ? 16 : 32, true);
  }
  const source = representInt(value, fromBits, true);
  return representInt(source.stored, toBits, true);
}

export function decimalToBinary(value: number): string {
  const truncated = Math.trunc(Number.isFinite(value) ? value : 0);
  if (truncated < 0) return representInt(truncated, 32, true).binary;
  return truncated.toString(2);
}
