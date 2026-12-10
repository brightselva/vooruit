/* eslint-disable @typescript-eslint/no-non-null-assertion --
   Typed-array reads in numeric kernels are in bounds by construction. */

/** One M1 bar, bid prices in integer points (market data spec §4). */
export interface Bar {
  /** UTC unix seconds of the bar open, a multiple of 60. */
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
  /** Tick volume ≥ 0. */
  tv: number;
  /** Spread in points as reported. */
  sp: number;
}

/** Column-oriented bars: typed arrays, no per-bar objects (market data spec §6.2). */
export interface Bars {
  readonly n: number;
  readonly t: Uint32Array;
  readonly o: Int32Array;
  readonly h: Int32Array;
  readonly l: Int32Array;
  readonly c: Int32Array;
  readonly tv: Uint32Array;
  readonly sp: Uint16Array;
}

export const MAX_TICK_VOLUME = 0xffff_ffff;
export const MAX_SPREAD = 0xffff;

export function emptyBars(): Bars {
  return {
    n: 0,
    t: new Uint32Array(0),
    o: new Int32Array(0),
    h: new Int32Array(0),
    l: new Int32Array(0),
    c: new Int32Array(0),
    tv: new Uint32Array(0),
    sp: new Uint16Array(0),
  };
}

export function barAt(bars: Bars, i: number): Bar {
  return {
    t: bars.t[i]!,
    o: bars.o[i]!,
    h: bars.h[i]!,
    l: bars.l[i]!,
    c: bars.c[i]!,
    tv: bars.tv[i]!,
    sp: bars.sp[i]!,
  };
}

/** Zero-copy view of bars `[from, to)`. */
export function sliceBars(bars: Bars, from: number, to: number): Bars {
  return {
    n: to - from,
    t: bars.t.subarray(from, to),
    o: bars.o.subarray(from, to),
    h: bars.h.subarray(from, to),
    l: bars.l.subarray(from, to),
    c: bars.c.subarray(from, to),
    tv: bars.tv.subarray(from, to),
    sp: bars.sp.subarray(from, to),
  };
}

function sameArray(a: ArrayLike<number>, b: ArrayLike<number>): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

export function barsEqual(a: Bars, b: Bars): boolean {
  return (
    a.n === b.n &&
    sameArray(a.t, b.t) &&
    sameArray(a.o, b.o) &&
    sameArray(a.h, b.h) &&
    sameArray(a.l, b.l) &&
    sameArray(a.c, b.c) &&
    sameArray(a.tv, b.tv) &&
    sameArray(a.sp, b.sp)
  );
}

/** Growable bar store for streaming parsers. */
export class BarsBuilder {
  private cap = 1 << 16;
  private len = 0;
  private t = new Uint32Array(this.cap);
  private o = new Int32Array(this.cap);
  private h = new Int32Array(this.cap);
  private l = new Int32Array(this.cap);
  private c = new Int32Array(this.cap);
  private tv = new Uint32Array(this.cap);
  private sp = new Uint16Array(this.cap);

  get length(): number {
    return this.len;
  }

  /** Time of the last bar, or `undefined` when empty. */
  get lastTime(): number | undefined {
    return this.len === 0 ? undefined : this.t[this.len - 1];
  }

  push(bar: Bar): void {
    if (this.len === this.cap) this.grow();
    const i = this.len++;
    this.t[i] = bar.t;
    this.o[i] = bar.o;
    this.h[i] = bar.h;
    this.l[i] = bar.l;
    this.c[i] = bar.c;
    this.tv[i] = bar.tv;
    this.sp[i] = bar.sp;
  }

  /** Drops every bar with `t >= time` and returns how many were dropped. */
  truncateFrom(time: number): number {
    let lo = 0;
    let hi = this.len;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (this.t[mid]! < time) lo = mid + 1;
      else hi = mid;
    }
    const dropped = this.len - lo;
    this.len = lo;
    return dropped;
  }

  build(): Bars {
    const n = this.len;
    return {
      n,
      t: this.t.slice(0, n),
      o: this.o.slice(0, n),
      h: this.h.slice(0, n),
      l: this.l.slice(0, n),
      c: this.c.slice(0, n),
      tv: this.tv.slice(0, n),
      sp: this.sp.slice(0, n),
    };
  }

  private grow(): void {
    this.cap *= 2;
    this.t = grown(this.t, this.cap);
    this.o = grown(this.o, this.cap);
    this.h = grown(this.h, this.cap);
    this.l = grown(this.l, this.cap);
    this.c = grown(this.c, this.cap);
    this.tv = grown(this.tv, this.cap);
    this.sp = grown(this.sp, this.cap);
  }
}

function grown<T extends Uint32Array | Int32Array | Uint16Array>(a: T, cap: number): T {
  const next = new (a.constructor as new (n: number) => T)(cap);
  next.set(a);
  return next;
}
