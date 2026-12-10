/* eslint-disable @typescript-eslint/no-non-null-assertion --
   Typed-array reads in numeric kernels are in bounds by construction. */
import type { Bars } from '#core/market-data/bars.ts';
import {
  civilFromDays,
  DAY,
  daysFromCivil,
  isNewYorkDst,
  newYorkWall,
  usDstSwitchDays,
  weekday,
} from '#core/market-data/timezone.ts';

/**
 * Data release tests T-TZ-1…T-TZ-5 (testing strategy §8, data spec §3.1 checks 2–6). They run on the
 * converted EURUSD series: if the New York + 7 h rule were wrong, market events would land at the wrong UTC hour.
 */
export interface TzCheck {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
}

const HOUR = 3600;
const MINUTE_RATIO_REQUIRED = 0.98;

/** FOMC decision days 2023–2025 (federal reserve calendar): 14:00 New York, press conference 14:30. */
export const FOMC_DAYS: readonly (readonly [number, number, number])[] = [
  [2023, 2, 1],
  [2023, 3, 22],
  [2023, 5, 3],
  [2023, 6, 14],
  [2023, 7, 26],
  [2023, 9, 20],
  [2023, 11, 1],
  [2023, 12, 13],
  [2024, 1, 31],
  [2024, 3, 20],
  [2024, 5, 1],
  [2024, 6, 12],
  [2024, 7, 31],
  [2024, 9, 18],
  [2024, 11, 7],
  [2024, 12, 18],
  [2025, 1, 29],
  [2025, 3, 19],
  [2025, 5, 7],
  [2025, 6, 18],
  [2025, 7, 30],
  [2025, 9, 17],
  [2025, 10, 29],
  [2025, 12, 10],
];

function lowerBound(bars: Bars, t: number): number {
  let lo = 0;
  let hi = bars.n;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (bars.t[mid]! < t) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Index of the bar with the highest tick volume in `[from, to)`, or -1 when there are no bars. */
function peakTickVolume(bars: Bars, from: number, to: number): number {
  let best = -1;
  for (let i = lowerBound(bars, from); i < bars.n && bars.t[i]! < to; i++) {
    if (best < 0 || bars.tv[i]! > bars.tv[best]!) best = i;
  }
  return best;
}

const clock = (secondsOfDay: number): string =>
  `${String(Math.floor(secondsOfDay / HOUR)).padStart(2, '0')}:${String(Math.floor((secondsOfDay % HOUR) / 60)).padStart(2, '0')}`;
const secondsOfDay = (t: number): number => ((t % DAY) + DAY) % DAY;
const pct = (a: number, b: number): string => `${a}/${b}`;

function firstFriday(year: number, month: number): number {
  const first = daysFromCivil(year, month, 1);
  return first + ((5 - weekday(first) + 7) % 7);
}

/** T-TZ-1: the modal peak minute of US jobs-report Fridays is 12:30 UTC in US summer time, 13:30 otherwise. */
function jobsReport(bars: Bars): TzCheck {
  const peaks = { summer: new Map<number, number>(), winter: new Map<number, number>() };
  const first = civilFromDays(Math.floor(bars.t[0]! / DAY));
  const last = civilFromDays(Math.floor(bars.t[bars.n - 1]! / DAY));
  for (let y = first.year; y <= last.year; y++) {
    for (let m = 1; m <= 12; m++) {
      const day = firstFriday(y, m) * DAY;
      const i = peakTickVolume(bars, day + 11 * HOUR, day + 15 * HOUR);
      if (i < 0) continue;
      const bucket = isNewYorkDst(bars.t[i]!) ? peaks.summer : peaks.winter;
      const minute = secondsOfDay(bars.t[i]!);
      bucket.set(minute, (bucket.get(minute) ?? 0) + 1);
    }
  }
  const mode = (m: Map<number, number>): number | undefined =>
    [...m.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0];
  const summer = mode(peaks.summer);
  const winter = mode(peaks.winter);
  const hit = (m: Map<number, number>, expected: number): number => m.get(expected) ?? 0;
  const total = (m: Map<number, number>): number => [...m.values()].reduce((a, b) => a + b, 0);
  return {
    id: 'T-TZ-1',
    name: 'US jobs-report Fridays peak at 12:30 UTC (summer) / 13:30 UTC (winter)',
    passed:
      (summer !== undefined || winter !== undefined) &&
      (summer ?? 12.5 * HOUR) === 12.5 * HOUR &&
      (winter ?? 13.5 * HOUR) === 13.5 * HOUR,
    detail: `modal peak summer ${summer === undefined ? 'n/a' : clock(summer)} (${pct(hit(peaks.summer, 12.5 * HOUR), total(peaks.summer))}), winter ${winter === undefined ? 'n/a' : clock(winter)} (${pct(hit(peaks.winter, 13.5 * HOUR), total(peaks.winter))})`,
  };
}

/** T-TZ-2: weekly open ≈ Sunday 17:00 New York and close ≈ Friday 17:00 New York in ≥ 98% of weeks. */
function weekBoundaries(bars: Bars): TzCheck {
  let weeks = 0;
  let opens = 0;
  let closes = 0;
  for (let i = 1; i < bars.n; i++) {
    const gap = bars.t[i]! - bars.t[i - 1]!;
    if (gap < 36 * HOUR || gap > 72 * HOUR) continue;
    weeks++;
    const open = bars.t[i]!;
    const close = bars.t[i - 1]!;
    const openStart = (isNewYorkDst(open) ? 21 : 22) * HOUR;
    const closeStart = (isNewYorkDst(close) ? 20 : 21) * HOUR;
    if (secondsOfDay(open) >= openStart && secondsOfDay(open) < openStart + 10 * 60) opens++;
    if (secondsOfDay(close) >= closeStart && secondsOfDay(close) < closeStart + HOUR) closes++;
  }
  return {
    id: 'T-TZ-2',
    name: 'Weekly open Sunday 22:0x/21:0x UTC and close Friday 21:xx/20:xx UTC (≥ 98% of weeks)',
    passed: weeks > 0 && opens / weeks >= MINUTE_RATIO_REQUIRED && closes / weeks >= MINUTE_RATIO_REQUIRED,
    detail: `${pct(opens, weeks)} weeks open on time, ${pct(closes, weeks)} close on time`,
  };
}

/** T-TZ-3: the first bar after each US switch is Sunday 21:0x UTC (spring) or 22:0x UTC (autumn). */
function switchWeekends(bars: Bars): TzCheck {
  const firstYear = civilFromDays(Math.floor(bars.t[0]! / DAY)).year;
  const lastYear = civilFromDays(Math.floor(bars.t[bars.n - 1]! / DAY)).year;
  let checked = 0;
  let passed = 0;
  for (let y = firstYear; y <= lastYear; y++) {
    const days = usDstSwitchDays(y);
    for (const [day, expectedHour] of [
      [days.spring, 21],
      [days.fall, 22],
    ] as const) {
      const start = day * DAY;
      const i = lowerBound(bars, start);
      if (i >= bars.n || i === 0 || bars.t[i]! >= start + DAY || bars.t[0]! > start) continue;
      checked++;
      const s = secondsOfDay(bars.t[i]!);
      // A late open of up to 30 minutes still proves the hour: a DST error would be a full hour off.
      if (s >= expectedHour * HOUR && s < expectedHour * HOUR + 30 * 60) passed++;
    }
  }
  return {
    id: 'T-TZ-3',
    name: 'First bar after each US DST switch is Sunday 21:00–21:29 (spring) / 22:00–22:29 (autumn) UTC',
    passed: checked > 0 && passed === checked,
    detail: `${pct(passed, checked)} switches`,
  };
}

function lastSunday(year: number, month: number): number {
  const last = daysFromCivil(year, month + 1, 1) - 1;
  return last - weekday(last);
}

/** True when US clocks are on summer time but EU clocks are not (the weeks that rule out an EU-time server clock). */
function usEuMismatch(utc: number): boolean {
  const year = civilFromDays(Math.floor(utc / DAY)).year;
  const euStart = lastSunday(year, 3) * DAY + HOUR;
  const euEnd = lastSunday(year, 10) * DAY + HOUR;
  return isNewYorkDst(utc) && (utc < euStart || utc >= euEnd);
}

/** T-TZ-4: on FOMC days the peak minute falls in the hour after 14:00 New York, also in US/EU DST-mismatch weeks. */
function fomc(bars: Bars): TzCheck {
  let checked = 0;
  let passed = 0;
  let mismatchChecked = 0;
  let mismatchPassed = 0;
  for (const [y, m, d] of FOMC_DAYS) {
    const day = daysFromCivil(y, m, d) * DAY;
    // Search 12:30–16:30 New York only: CPI (08:30) and the 10:00 releases can out-trade the FOMC minute.
    const offset = (isNewYorkDst(day + 16 * HOUR) ? 4 : 5) * HOUR;
    const i = peakTickVolume(bars, day + 12.5 * HOUR + offset, day + 16.5 * HOUR + offset);
    if (i < 0) continue;
    const wall = secondsOfDay(newYorkWall(bars.t[i]!));
    const good = wall >= 14 * HOUR && wall < 15 * HOUR;
    const mismatch = usEuMismatch(bars.t[i]!);
    checked++;
    if (good) passed++;
    if (mismatch) {
      mismatchChecked++;
      if (good) mismatchPassed++;
    }
  }
  return {
    id: 'T-TZ-4',
    name: 'FOMC days peak within 60 min after 14:00 New York, including US/EU DST-mismatch weeks',
    passed: checked > 0 && passed === checked,
    detail: `${pct(passed, checked)} meetings (${pct(mismatchPassed, mismatchChecked)} in US/EU mismatch weeks)`,
  };
}

/** T-TZ-5: strictly increasing, minute-aligned UTC times across every DST switch. */
function ordering(bars: Bars): TzCheck {
  let violations = 0;
  for (let i = 0; i < bars.n; i++) {
    if (bars.t[i]! % 60 !== 0 || (i > 0 && bars.t[i]! <= bars.t[i - 1]!)) violations++;
  }
  return {
    id: 'T-TZ-5',
    name: 'Strict UTC ordering after conversion',
    passed: violations === 0,
    detail: `${violations} violations in ${bars.n} bars`,
  };
}

export function runTimezoneChecks(bars: Bars): TzCheck[] {
  return [jobsReport(bars), weekBoundaries(bars), switchWeekends(bars), fomc(bars), ordering(bars)];
}
