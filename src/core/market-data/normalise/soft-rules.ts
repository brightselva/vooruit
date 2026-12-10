/* eslint-disable @typescript-eslint/no-non-null-assertion --
   Typed-array reads in numeric kernels are in bounds by construction. */
import type { Bars } from '../bars.ts';

/** Rolling-median window of Q-01/Q-02 (market data spec §5.2). */
const ROLLING_WINDOW = 1440;
const WARM_UP = 60;
const MAX_EXAMPLES = 20;

interface Flag {
  t: number;
  value: number;
  threshold: number;
}

export interface SoftFlags {
  /** Q-01: bar range above 20 × the rolling median range. */
  q01: { count: number; examples: Flag[] };
  /** Q-02: open − previous close above 50 × the rolling median range, between adjacent minutes. */
  q02: { count: number; examples: Flag[] };
  /** Q-03: spread above 50 × the median spread. */
  q03: { count: number; examples: Flag[] };
}

/** Sorted sliding window with O(window) updates: fast enough for 1.5M bars. */
class RollingMedian {
  private readonly sorted = new Int32Array(ROLLING_WINDOW);
  private size = 0;

  get count(): number {
    return this.size;
  }

  median(): number {
    return this.sorted[this.size >> 1]!;
  }

  add(v: number): void {
    const at = this.lowerBound(v, this.size);
    this.sorted.copyWithin(at + 1, at, this.size);
    this.sorted[at] = v;
    this.size++;
  }

  remove(v: number): void {
    const at = this.lowerBound(v, this.size);
    this.sorted.copyWithin(at, at + 1, this.size);
    this.size--;
  }

  private lowerBound(v: number, n: number): number {
    let lo = 0;
    let hi = n;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (this.sorted[mid]! < v) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }
}

function medianOf(values: Uint16Array): number {
  const hist = new Uint32Array(0x1_0000);
  for (const v of values) hist[v]!++;
  let seen = 0;
  const half = values.length / 2;
  for (let v = 0; v < hist.length; v++) {
    seen += hist[v]!;
    if (seen > half) return v;
  }
  return 0;
}

/**
 * Flags suspicious data. Flags are reported and never "fixed" (data spec §5.2).
 * A median of 0 is treated as 1 point so quiet markets don't flag every bar.
 */
export function softFlags(bars: Bars): SoftFlags {
  const flags: SoftFlags = {
    q01: { count: 0, examples: [] },
    q02: { count: 0, examples: [] },
    q03: { count: 0, examples: [] },
  };
  const record = (f: SoftFlags['q01'], t: number, value: number, threshold: number): void => {
    f.count++;
    if (f.examples.length < MAX_EXAMPLES) f.examples.push({ t, value, threshold });
  };

  const ranges = new Int32Array(ROLLING_WINDOW);
  const window = new RollingMedian();
  for (let i = 0; i < bars.n; i++) {
    const range = bars.h[i]! - bars.l[i]!;
    if (window.count >= WARM_UP) {
      const median = Math.max(1, window.median());
      if (range > 20 * median) record(flags.q01, bars.t[i]!, range, 20 * median);
      const prevClose = bars.c[i - 1]!;
      if (bars.t[i]! - bars.t[i - 1]! === 60 && Math.abs(bars.o[i]! - prevClose) > 50 * median) {
        record(flags.q02, bars.t[i]!, Math.abs(bars.o[i]! - prevClose), 50 * median);
      }
    }
    if (window.count === ROLLING_WINDOW) window.remove(ranges[i % ROLLING_WINDOW]!);
    window.add(range);
    ranges[i % ROLLING_WINDOW] = range;
  }

  const limit = 50 * Math.max(1, medianOf(bars.sp));
  for (let i = 0; i < bars.n; i++) {
    if (bars.sp[i]! > limit) record(flags.q03, bars.t[i]!, bars.sp[i]!, limit);
  }
  return flags;
}
