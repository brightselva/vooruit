/**
 * Time zone rules (market data spec §3). The MT5 demo server clock is New York wall time + 7 h all year,
 * so server = UTC+2 while New York is on standard time and UTC+3 during US daylight saving.
 * Pure integer arithmetic, no Intl: it must give identical results in Node, workers and every browser.
 */
const HOUR = 3600;
export const DAY = 86_400;
const SERVER_AHEAD_OF_NY = 7 * HOUR;

/** Days since 1970-01-01 for a proleptic Gregorian date (Hinnant's algorithm). */
export function daysFromCivil(year: number, month: number, day: number): number {
  const y = month <= 2 ? year - 1 : year;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (month + (month > 2 ? -3 : 9)) + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}

export function civilFromDays(days: number): { year: number; month: number; day: number } {
  const z = days + 719_468;
  const era = Math.floor(z / 146_097);
  const doe = z - era * 146_097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36_524) - Math.floor(doe / 146_096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const day = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  return { year: yoe + era * 400 + (month <= 2 ? 1 : 0), month, day };
}

/** 0 = Sunday … 6 = Saturday. */
export function weekday(days: number): number {
  return (((days + 4) % 7) + 7) % 7;
}

function nthSunday(year: number, month: number, n: number): number {
  const first = daysFromCivil(year, month, 1);
  return first + ((7 - weekday(first)) % 7) + (n - 1) * 7;
}

/** The two US switch Sundays of a year, as days since the epoch: spring forward and fall back. */
export function usDstSwitchDays(year: number): { spring: number; fall: number } {
  return { spring: nthSunday(year, 3, 2), fall: nthSunday(year, 11, 1) };
}

interface DstWall {
  /** New York wall clock (as seconds-as-if-UTC) when clocks jump 02:00 → 03:00. */
  spring: number;
  /** New York wall clock when clocks fall back 02:00 → 01:00. */
  fall: number;
}

const dstCache = new Map<number, DstWall>();

function dstWall(year: number): DstWall {
  let w = dstCache.get(year);
  if (!w) {
    const days = usDstSwitchDays(year);
    w = { spring: days.spring * DAY + 2 * HOUR, fall: days.fall * DAY + 2 * HOUR };
    dstCache.set(year, w);
  }
  return w;
}

function yearOf(seconds: number): number {
  return civilFromDays(Math.floor(seconds / DAY)).year;
}

/** Seconds-as-if-UTC for a wall-clock reading. Used for server times and for New York wall times. */
export function wallSeconds(year: number, month: number, day: number, h: number, m: number, s: number): number {
  return daysFromCivil(year, month, day) * DAY + h * HOUR + m * 60 + s;
}

/**
 * Server wall-clock seconds (as printed in the CSV) → UTC unix seconds.
 * Returns `null` for New York times that do not exist (spring gap) or occur twice (autumn hour).
 * The market is closed then, so a bar there means the data or the rule is wrong.
 */
export function serverToUtc(serverSeconds: number): number | null {
  const wall = serverSeconds - SERVER_AHEAD_OF_NY;
  const { spring, fall } = dstWall(yearOf(wall));
  if (wall >= spring && wall < spring + HOUR) return null;
  if (wall >= fall - HOUR && wall < fall) return null;
  const dst = wall >= spring + HOUR && wall < fall - HOUR;
  return wall + (dst ? 4 : 5) * HOUR;
}

export function isNewYorkDst(utc: number): boolean {
  const { spring, fall } = dstWall(yearOf(utc));
  return utc >= spring + 5 * HOUR && utc < fall + 4 * HOUR;
}

/** New York wall clock (seconds-as-if-UTC) at a UTC instant. */
export function newYorkWall(utc: number): number {
  return utc - (isNewYorkDst(utc) ? 4 : 5) * HOUR;
}

/** UTC unix seconds → server wall-clock seconds. Inverse of {@link serverToUtc} for real bar times. */
export function utcToServer(utc: number): number {
  return newYorkWall(utc) + SERVER_AHEAD_OF_NY;
}
