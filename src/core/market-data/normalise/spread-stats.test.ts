import { describe, expect, it } from 'vitest';
import { BarsBuilder } from '../bars.ts';
import { spreadStats } from './spread-stats.ts';

describe('spreadStats', () => {
  it('computes nearest-rank percentiles, zero share and server-hour sessions', () => {
    const b = new BarsBuilder();
    // 100 bars on a winter weekday starting at server 00:00 (UTC 22:00 the day before): all Asia session.
    const start = Date.UTC(2024, 0, 14, 22) / 1000;
    for (let i = 0; i < 100; i++) b.push({ t: start + i * 60, o: 1, h: 1, l: 1, c: 1, tv: 1, sp: i < 50 ? 0 : i - 49 });
    // One bar at server 16:00 (overlap) with a big spread.
    b.push({ t: Date.UTC(2024, 0, 15, 14) / 1000, o: 1, h: 1, l: 1, c: 1, tv: 1, sp: 500 });
    const s = spreadStats(b.build());
    expect(s.zeroPct).toBe(49.5);
    expect(s.p50).toBe(1);
    expect(s.p95).toBe(46);
    expect(s.max).toBe(500);
    expect(s.sessions.asia.zeroPct).toBe(50);
    expect(s.sessions.overlap).toEqual({ zeroPct: 0, p50: 500, p95: 500 });
    expect(s.sessions.london).toEqual({ zeroPct: 0, p50: 0, p95: 0 });
  });

  it('handles an empty series', () => {
    expect(
      spreadStats({
        n: 0,
        t: new Uint32Array(0),
        o: new Int32Array(0),
        h: new Int32Array(0),
        l: new Int32Array(0),
        c: new Int32Array(0),
        tv: new Uint32Array(0),
        sp: new Uint16Array(0),
      }).p99,
    ).toBe(0);
  });
});
