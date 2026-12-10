import { describe, expect, it } from 'vitest';
import { BarsBuilder } from '../bars.ts';
import { softFlags } from './soft-rules.ts';

function series(
  mutate: (i: number) => { o?: number; h?: number; l?: number; c?: number; sp?: number; skip?: boolean },
  n = 3000,
) {
  const b = new BarsBuilder();
  let t = 0;
  for (let i = 0; i < n; i++) {
    const m = mutate(i);
    t += m.skip ? 120 : 60;
    b.push({ t, o: m.o ?? 1000, h: m.h ?? 1004, l: m.l ?? 1000, c: m.c ?? 1000, tv: 1, sp: m.sp ?? 2 });
  }
  return b.build();
}

describe('softFlags', () => {
  it('flags nothing on a calm series', () => {
    const f = softFlags(series(() => ({})));
    expect([f.q01.count, f.q02.count, f.q03.count]).toEqual([0, 0, 0]);
  });

  it('Q-01 flags a range spike above 20× the rolling median', () => {
    const f = softFlags(series((i) => (i === 2000 ? { h: 1200 } : {})));
    expect(f.q01.count).toBe(1);
    expect(f.q01.examples[0]).toMatchObject({ value: 200, threshold: 80 });
  });

  it('Q-02 flags an open far from the previous close, only between adjacent minutes', () => {
    const jump = (skip: boolean) =>
      softFlags(series((i) => (i === 2000 ? { o: 1500, h: 1500, l: 1500, c: 1500, skip } : {})));
    // The jump out and the jump back are both flagged when adjacent; only the way back after a time gap.
    expect(jump(false).q02.count).toBe(2);
    expect(jump(true).q02.count).toBe(1);
  });

  it('Q-03 flags spreads above 50× the median and caps the stored examples', () => {
    const f = softFlags(series((i) => (i % 100 === 0 ? { sp: 500 } : {})));
    expect(f.q03.count).toBe(30);
    expect(f.q03.examples).toHaveLength(20);
  });

  it('skips the warm-up and treats a zero median as one point', () => {
    const f = softFlags(series((i) => ({ h: 1000, l: 1000, sp: 0, ...(i === 10 ? { h: 1030 } : {}) }), 100));
    expect(f.q01.count).toBe(0);
    const g = softFlags(series((i) => ({ h: 1000, l: 1000, sp: 0, ...(i === 90 ? { h: 1030 } : {}) }), 100));
    expect(g.q01.count).toBe(1);
  });
});
