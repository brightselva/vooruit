/* eslint-disable @typescript-eslint/no-non-null-assertion --
   Typed-array reads in numeric kernels are in bounds by construction. */
import { err, ok, type Result } from '../../result.ts';
import { MAX_SPREAD, MAX_TICK_VOLUME, type Bar } from '../bars.ts';
import { civilFromDays, daysFromCivil, serverToUtc, wallSeconds } from '../timezone.ts';

type RuleId = 'V-01' | 'V-02' | 'V-03' | 'V-04' | 'V-05' | 'V-06' | 'V-07' | 'V-08' | 'V-09';

export interface RuleIssue {
  rule: RuleId;
  message: string;
}

const issue = (rule: RuleId, message: string): Result<never, RuleIssue> => err({ rule, message });

export const MT5_HEADER = '<DATE>\t<TIME>\t<OPEN>\t<HIGH>\t<LOW>\t<CLOSE>\t<TICKVOL>\t<VOL>\t<SPREAD>';

/** V-01: the header must match the MT5 column set exactly. */
export function checkHeader(line: string): Result<true, RuleIssue> {
  return stripCr(line) === MT5_HEADER ? ok(true) : issue('V-01', `header is not "${MT5_HEADER.replaceAll('\t', ' ')}"`);
}

const stripCr = (line: string): string => (line.endsWith('\r') ? line.slice(0, -1) : line);
const digit = (code: number): boolean => code >= 48 && code <= 57;

/** Parses `[start, end)` as an unsigned integer. -1 when malformed, -2 when negative. */
function parseCount(s: string, start: number, end: number): number {
  if (start >= end) return -1;
  if (s.charCodeAt(start) === 45) return -2;
  let v = 0;
  for (let i = start; i < end; i++) {
    const c = s.charCodeAt(i);
    if (!digit(c)) return -1;
    v = v * 10 + (c - 48);
  }
  return v;
}

/**
 * Parses a decimal price straight to integer points with no floating point (V-03: no precision loss).
 * -1 when malformed, -2 when it has more decimals than `digits`.
 */
function parsePoints(s: string, start: number, end: number, digits: number): number {
  let int = 0;
  let i = start;
  for (; i < end && s.charCodeAt(i) !== 46; i++) {
    const c = s.charCodeAt(i);
    if (!digit(c)) return -1;
    int = int * 10 + (c - 48);
  }
  if (i === start) return -1;
  let frac = 0;
  let decimals = 0;
  if (i < end) {
    for (i++; i < end; i++) {
      const c = s.charCodeAt(i);
      if (!digit(c)) return -1;
      decimals++;
      if (decimals > digits) {
        if (c !== 48) return -2;
        continue;
      }
      frac = frac * 10 + (c - 48);
    }
    if (decimals === 0) return -1;
  }
  return int * 10 ** digits + frac * 10 ** (digits - Math.min(decimals, digits));
}

const bounds = new Int32Array(10);

/** Parses one data row (V-02…V-05, V-07) and converts the server time to UTC. */
export function parseRow(rawLine: string, digits: number): Result<Bar, RuleIssue> {
  const line = stripCr(rawLine);
  bounds[0] = -1;
  for (let f = 1; f <= 8; f++) {
    const at = line.indexOf('\t', bounds[f - 1]! + 1);
    if (at < 0) return issue('V-02', `expected 9 tab-separated fields, found ${f}`);
    bounds[f] = at;
  }
  if (line.includes('\t', bounds[8]! + 1)) return issue('V-02', 'expected 9 tab-separated fields, found more');
  bounds[9] = line.length;
  const from = (f: number): number => bounds[f]! + 1;
  const to = (f: number): number => bounds[f + 1]!;

  const serverSeconds = parseServerTime(line, from(0), to(0), from(1), to(1));
  if (typeof serverSeconds !== 'number') return serverSeconds;
  if (serverSeconds % 60 !== 0) return issue('V-07', 'timestamp is not minute-aligned (seconds ≠ 0)');
  const t = serverToUtc(serverSeconds);
  if (t === null) return issue('V-02', 'server time is not a valid New York wall time (daylight-saving gap or repeat)');

  const prices = [2, 3, 4, 5].map((f) => parsePoints(line, from(f), to(f), digits));
  for (const [i, p] of prices.entries()) {
    const name = ['open', 'high', 'low', 'close'][i];
    if (p === -1) return issue('V-02', `${name} is not a decimal number`);
    if (p === -2) return issue('V-03', `${name} has more than ${digits} decimals`);
  }
  const [o, h, l, c] = prices as [number, number, number, number];
  if (l <= 0 || l > Math.min(o, c) || h < Math.max(o, c)) return issue('V-04', 'OHLC is inconsistent or non-positive');

  if (parseCount(line, from(7), to(7)) < 0) return issue('V-02', 'volume is not a non-negative number'); // VOL is dropped but must parse
  const tv = parseCount(line, from(6), to(6));
  if (tv === -1) return issue('V-02', 'tick volume is not a number');
  const sp = parseCount(line, from(8), to(8));
  if (sp === -1) return issue('V-02', 'spread is not a number');
  if (tv < 0 || sp < 0) return issue('V-05', 'tick volume and spread must be ≥ 0');
  if (tv > MAX_TICK_VOLUME || sp > MAX_SPREAD)
    return issue('V-05', 'tick volume or spread exceeds the VBAR field size');
  return ok({ t, o, h, l, c, tv, sp });
}

function parseServerTime(s: string, d0: number, d1: number, t0: number, t1: number): number | Result<never, RuleIssue> {
  if (d1 - d0 !== 10 || s.charCodeAt(d0 + 4) !== 46 || s.charCodeAt(d0 + 7) !== 46)
    return issue('V-02', 'date is not YYYY.MM.DD');
  if (t1 - t0 !== 8 || s.charCodeAt(t0 + 2) !== 58 || s.charCodeAt(t0 + 5) !== 58)
    return issue('V-02', 'time is not HH:MM:SS');
  const year = parseCount(s, d0, d0 + 4);
  const month = parseCount(s, d0 + 5, d0 + 7);
  const day = parseCount(s, d0 + 8, d1);
  const h = parseCount(s, t0, t0 + 2);
  const m = parseCount(s, t0 + 3, t0 + 5);
  const sec = parseCount(s, t0 + 6, t1);
  if (
    [year, month, day, h, m, sec].some((v) => v < 0) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    h > 23 ||
    m > 59 ||
    sec > 59
  ) {
    return issue('V-02', 'date or time is out of range');
  }
  const real = civilFromDays(daysFromCivil(year, month, day));
  if (real.month !== month || real.day !== day) return issue('V-02', 'date does not exist');
  return wallSeconds(year, month, day, h, m, sec);
}
