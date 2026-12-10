import { err, ok, type Result } from '../result.ts';
import type { Bars } from './bars.ts';

/**
 * VBAR v1: column-oriented M1 bars (market data spec §6.2). Little-endian, gzip is applied by the caller.
 * The browser decodes straight into typed-array views, so there are no per-bar objects.
 */
const VBAR_VERSION = 1;
const HEADER_BYTES = 64;
const BYTES_PER_BAR = 26; // t 4 + o/h/l/c 16 + tv 4 + sp 2
const SYMBOL_OFFSET = 16;
const SYMBOL_BYTES = 12;

if (new Uint8Array(new Uint16Array([1]).buffer)[0] !== 1) throw new Error('VBAR needs a little-endian platform');

export interface VbarMeta {
  symbol: string;
  digits: number;
  /** The instrument's last partition: its quarter is not fully covered. */
  partial: boolean;
}

export interface VbarHeader extends VbarMeta {
  version: number;
  n: number;
  firstTime: number;
  lastTime: number;
}

export type VbarError = 'TOO_SHORT' | 'BAD_MAGIC' | 'BAD_VERSION' | 'BAD_LENGTH' | 'BAD_HEADER';

export function encodeVbar(bars: Bars, meta: VbarMeta): Uint8Array {
  const { n } = bars;
  if (n === 0) throw new Error('A VBAR partition needs at least one bar');
  if (!/^[\x20-\x7e]{1,12}$/.test(meta.symbol)) throw new Error('Symbol must be 1–12 ASCII characters');
  const out = new Uint8Array(HEADER_BYTES + BYTES_PER_BAR * n);
  const view = new DataView(out.buffer);
  out.set([0x56, 0x42, 0x41, 0x52]); // "VBAR"
  view.setUint16(4, VBAR_VERSION, true);
  view.setUint16(6, meta.partial ? 1 : 0, true);
  view.setUint32(8, n, true);
  view.setUint8(12, meta.digits);
  out.set(new TextEncoder().encode(meta.symbol), SYMBOL_OFFSET);
  view.setUint32(28, bars.t[0] ?? 0, true);
  view.setUint32(32, bars.t[n - 1] ?? 0, true);

  let at = HEADER_BYTES;
  for (const column of [bars.t, bars.o, bars.h, bars.l, bars.c, bars.tv, bars.sp]) {
    out.set(new Uint8Array(column.buffer, column.byteOffset, column.byteLength), at);
    at += column.byteLength;
  }
  return out;
}

export function decodeVbar(input: Uint8Array): Result<{ header: VbarHeader; bars: Bars }, VbarError> {
  if (input.byteLength < HEADER_BYTES) return err('TOO_SHORT');
  // Typed-array views need 4-byte alignment; copy once when the caller handed us an odd offset.
  const bytes = input.byteOffset % 4 === 0 ? input : input.slice();
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0, false) !== 0x5642_4152) return err('BAD_MAGIC');
  const version = view.getUint16(4, true);
  if (version !== VBAR_VERSION) return err('BAD_VERSION');
  const n = view.getUint32(8, true);
  if (bytes.byteLength !== HEADER_BYTES + BYTES_PER_BAR * n) return err('BAD_LENGTH');

  const symbolBytes = bytes.subarray(SYMBOL_OFFSET, SYMBOL_OFFSET + SYMBOL_BYTES);
  const end = symbolBytes.indexOf(0);
  const symbol = new TextDecoder().decode(end < 0 ? symbolBytes : symbolBytes.subarray(0, end));
  const header: VbarHeader = {
    version,
    symbol,
    partial: (view.getUint16(6, true) & 1) === 1,
    digits: view.getUint8(12),
    n,
    firstTime: view.getUint32(28, true),
    lastTime: view.getUint32(32, true),
  };

  const base = bytes.byteOffset;
  const buffer = bytes.buffer;
  const bars: Bars = {
    n,
    t: new Uint32Array(buffer, base + HEADER_BYTES, n),
    o: new Int32Array(buffer, base + HEADER_BYTES + 4 * n, n),
    h: new Int32Array(buffer, base + HEADER_BYTES + 8 * n, n),
    l: new Int32Array(buffer, base + HEADER_BYTES + 12 * n, n),
    c: new Int32Array(buffer, base + HEADER_BYTES + 16 * n, n),
    tv: new Uint32Array(buffer, base + HEADER_BYTES + 20 * n, n),
    sp: new Uint16Array(buffer, base + HEADER_BYTES + 24 * n, n),
  };
  if (n > 0 && (bars.t[0] !== header.firstTime || bars.t[n - 1] !== header.lastTime)) return err('BAD_HEADER');
  return ok({ header, bars });
}
