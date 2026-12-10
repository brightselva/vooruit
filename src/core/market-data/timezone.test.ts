import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  civilFromDays,
  DAY,
  daysFromCivil,
  isNewYorkDst,
  newYorkWall,
  serverToUtc,
  usDstSwitchDays,
  utcToServer,
  wallSeconds,
  weekday,
} from './timezone.ts';

const server = (y: number, mo: number, d: number, h: number, mi = 0) => wallSeconds(y, mo, d, h, mi, 0);
const utc = (y: number, mo: number, d: number, h: number, mi = 0) => Date.UTC(y, mo - 1, d, h, mi) / 1000;

describe('civil calendar', () => {
  it('matches Date for random days', () => {
    fc.assert(
      fc.property(fc.integer({ min: -20_000, max: 40_000 }), (days) => {
        const { year, month, day } = civilFromDays(days);
        const d = new Date(days * DAY * 1000);
        expect([year, month, day]).toEqual([d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]);
        expect(daysFromCivil(year, month, day)).toBe(days);
        expect(weekday(days)).toBe(d.getUTCDay());
      }),
    );
  });
});

describe('serverToUtc (server = New York + 7 h)', () => {
  it('is UTC+2 in New York winter and UTC+3 in summer', () => {
    expect(serverToUtc(server(2023, 1, 5, 0))).toBe(utc(2023, 1, 4, 22));
    expect(serverToUtc(server(2024, 7, 15, 10))).toBe(utc(2024, 7, 15, 7));
  });

  it('puts the weekly open (server Monday 00:00) at Sunday 17:00 New York in every season', () => {
    expect(serverToUtc(server(2024, 1, 15, 0))).toBe(utc(2024, 1, 14, 22));
    expect(serverToUtc(server(2024, 7, 15, 0))).toBe(utc(2024, 7, 14, 21));
  });

  it('follows the US switch dates, not the European ones', () => {
    // US spring forward 2024-03-10; EU 2024-03-31. Server Monday 00:00 on 03-11 is already summer time.
    expect(serverToUtc(server(2024, 3, 11, 0))).toBe(utc(2024, 3, 10, 21));
    expect(serverToUtc(server(2024, 3, 4, 0))).toBe(utc(2024, 3, 3, 22));
    // US fall back 2024-11-03.
    expect(serverToUtc(server(2024, 11, 4, 0))).toBe(utc(2024, 11, 3, 22));
    expect(serverToUtc(server(2024, 10, 28, 0))).toBe(utc(2024, 10, 27, 21));
  });

  it('rejects times that do not exist or repeat in New York', () => {
    // Server = NY + 7 h: NY 02:30 on 2024-03-10 does not exist → server 09:30.
    expect(serverToUtc(server(2024, 3, 10, 9, 30))).toBeNull();
    // NY 01:30 on 2024-11-03 happens twice → server 08:30.
    expect(serverToUtc(server(2024, 11, 3, 8, 30))).toBeNull();
    expect(serverToUtc(server(2024, 3, 10, 10, 0))).not.toBeNull();
    expect(serverToUtc(server(2024, 11, 3, 9, 0))).not.toBeNull();
  });

  it('is strictly monotonic over weekday minutes across DST switches', () => {
    for (const start of [utc(2024, 3, 8, 12), utc(2024, 11, 1, 12), utc(2025, 3, 7, 12)]) {
      let last = -Infinity;
      for (let t = start; t < start + 4 * DAY; t += 60) {
        const s = utcToServer(t);
        const back = serverToUtc(s);
        if (back === null) continue; // closed-market hours around the switch
        expect(back).toBeGreaterThan(last);
        last = back;
      }
    }
  });

  it('round-trips with utcToServer on random weekday instants', () => {
    fc.assert(
      fc.property(fc.integer({ min: utc(2023, 1, 1, 0), max: utc(2027, 1, 1, 0) }), (t0) => {
        const t = t0 - (t0 % 60);
        const back = serverToUtc(utcToServer(t));
        if (back !== null) expect(back).toBe(t);
      }),
    );
  });
});

describe('New York helpers', () => {
  it('finds the US switch Sundays', () => {
    expect(usDstSwitchDays(2024)).toEqual({ spring: daysFromCivil(2024, 3, 10), fall: daysFromCivil(2024, 11, 3) });
    expect(usDstSwitchDays(2026)).toEqual({ spring: daysFromCivil(2026, 3, 8), fall: daysFromCivil(2026, 11, 1) });
  });

  it('detects daylight saving on both sides of each switch', () => {
    expect(isNewYorkDst(utc(2024, 3, 10, 6, 59))).toBe(false);
    expect(isNewYorkDst(utc(2024, 3, 10, 7, 0))).toBe(true);
    expect(isNewYorkDst(utc(2024, 11, 3, 5, 59))).toBe(true);
    expect(isNewYorkDst(utc(2024, 11, 3, 6, 0))).toBe(false);
    expect(newYorkWall(utc(2024, 7, 1, 12))).toBe(utc(2024, 7, 1, 8));
    expect(newYorkWall(utc(2024, 1, 1, 12))).toBe(utc(2024, 1, 1, 7));
  });
});
