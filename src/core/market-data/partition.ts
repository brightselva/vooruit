import { sliceBars, type Bars } from './bars.ts';
import type { Category } from './instruments.ts';
import { civilFromDays, DAY, daysFromCivil } from './timezone.ts';

/** One partition = one instrument × one UTC calendar quarter (market data spec §6.1). */
export function quarterId(utc: number): string {
  const { year, month } = civilFromDays(Math.floor(utc / DAY));
  return `${year}-Q${Math.ceil(month / 3)}`;
}

/** `[start, end)` in UTC unix seconds of a quarter id such as `2024-Q3`. */
export function quarterBounds(id: string): { start: number; end: number } {
  const [yearText, q] = id.split('-Q');
  const year = Number(yearText);
  const quarter = Number(q);
  const start = daysFromCivil(year, (quarter - 1) * 3 + 1, 1) * DAY;
  const end = (quarter === 4 ? daysFromCivil(year + 1, 1, 1) : daysFromCivil(year, quarter * 3 + 1, 1)) * DAY;
  return { start, end };
}

export function partitionId(category: Category, symbol: string, quarter: string): string {
  return `${category}/${symbol}/M1/${quarter}`;
}

/** Splits a time-ordered series into quarter slices (zero-copy views). */
export function splitByQuarter(bars: Bars): { quarter: string; bars: Bars }[] {
  const parts: { quarter: string; bars: Bars }[] = [];
  let start = 0;
  while (start < bars.n) {
    const quarter = quarterId(bars.t[start] ?? 0);
    const { end } = quarterBounds(quarter);
    let stop = start + 1;
    while (stop < bars.n && (bars.t[stop] ?? 0) < end) stop++;
    parts.push({ quarter, bars: sliceBars(bars, start, stop) });
    start = stop;
  }
  return parts;
}
