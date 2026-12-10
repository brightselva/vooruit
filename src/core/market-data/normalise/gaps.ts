/* eslint-disable @typescript-eslint/no-non-null-assertion --
   Typed-array reads in numeric kernels are in bounds by construction. */
import type { Bars } from '../bars.ts';
import type { Category } from '../instruments.ts';
import { civilFromDays, DAY, newYorkWall, weekday } from '../timezone.ts';

/** The platform never fabricates candles: every gap is classified, not filled (data spec §5.3). */
export type GapClass = 'weekend' | 'holiday' | 'daily_break' | 'no_ticks' | 'missing';

export interface Gap {
  /** Time of the bar before the gap. */
  from: number;
  /** Time of the bar after the gap. */
  to: number;
  /** Missing M1 bars between them. */
  minutes: number;
  cls: GapClass;
}

const HOLIDAY_DATES = new Set(['12-24', '12-25', '12-31', '01-01']);
const NO_TICKS_MAX_MINUTES = 59;
const DAILY_BREAK_MAX_SECONDS = 2 * 3600;
const EARLY_CLOSE_MAX_SECONDS = 6 * 3600;

function newYorkDate(utc: number): string {
  const { month, day } = civilFromDays(Math.floor(newYorkWall(utc) / DAY));
  return `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Classifies one gap between consecutive bars at `from` and `to` (`to - from > 60`). */
export function classifyGap(from: number, to: number, category: Category): GapClass {
  const delta = to - from;
  const minutes = delta / 60 - 1;
  const fromWall = newYorkWall(from);
  const toWall = newYorkWall(to);
  const fromWeekday = weekday(Math.floor(fromWall / DAY));
  const toWeekday = weekday(Math.floor(toWall / DAY));

  // Friday close → Sunday/Monday open, about 48 h.
  if (delta < 3 * DAY && fromWeekday === 5 && (toWeekday === 0 || toWeekday === 1)) return 'weekend';
  if (delta >= 3 * DAY) return 'holiday';
  if (minutes >= 60 && (HOLIDAY_DATES.has(newYorkDate(from)) || HOLIDAY_DATES.has(newYorkDate(to)))) return 'holiday';
  // Metals follow US futures hours: before a US holiday they close early and reopen at the usual 18:00 New York.
  const reopenMinute = (((toWall % DAY) + DAY) % DAY) / 60;
  if (
    category === 'metals' &&
    delta > DAILY_BREAK_MAX_SECONDS &&
    delta <= EARLY_CLOSE_MAX_SECONDS &&
    reopenMinute >= 17 * 60 + 55 &&
    reopenMinute <= 18 * 60 + 10
  ) {
    return 'holiday';
  }
  // Metals pause for about an hour at server midnight (17:00 New York).
  const serverDay = (wall: number): number => Math.floor((wall + 7 * 3600) / DAY);
  if (category === 'metals' && delta <= DAILY_BREAK_MAX_SECONDS && serverDay(fromWall) !== serverDay(toWall))
    return 'daily_break';
  if (minutes <= NO_TICKS_MAX_MINUTES) return 'no_ticks';
  return 'missing';
}

export function classifyGaps(bars: Bars, category: Category): Gap[] {
  const gaps: Gap[] = [];
  for (let i = 1; i < bars.n; i++) {
    const from = bars.t[i - 1]!;
    const to = bars.t[i]!;
    if (to - from > 60) gaps.push({ from, to, minutes: (to - from) / 60 - 1, cls: classifyGap(from, to, category) });
  }
  return gaps;
}

export function countGaps(gaps: readonly Gap[]): Record<GapClass, number> {
  const counts: Record<GapClass, number> = { weekend: 0, holiday: 0, daily_break: 0, no_ticks: 0, missing: 0 };
  for (const gap of gaps) counts[gap.cls]++;
  return counts;
}
