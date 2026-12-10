import { BarsBuilder, type Bars } from './bars.ts';
import type { Category } from './instruments.ts';
import { MT5_HEADER } from './normalise/mt5-row.ts';
import { civilFromDays, DAY, newYorkWall, utcToServer, weekday } from './timezone.ts';

/**
 * Seeded synthetic M1 data for tests and demos. The repo is public, so test data is never derived from
 * licensed or demo data (testing strategy §5). The series has realistic structure: weekends, a daily
 * break for metals, a New Year closure, one outage and scattered missing minutes.
 */
export interface SyntheticOptions {
  symbol: string;
  category: Category;
  digits: number;
  /** UTC unix seconds, inclusive start and exclusive end. */
  from: number;
  to: number;
  seed: number;
  /** Starting price in points. */
  startPoints: number;
  /** UTC minutes with a tick-volume spike (scheduled news), so timezone checks have something to find. */
  spikes?: readonly number[];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function marketOpen(utc: number, category: Category): boolean {
  const wall = newYorkWall(utc);
  const days = Math.floor(wall / DAY);
  const weekdayNow = weekday(days);
  const hour = (wall - days * DAY) / 3600;
  if (weekdayNow === 6 || (weekdayNow === 5 && hour >= 17) || (weekdayNow === 0 && hour < 17)) return false;
  if (category === 'metals' && hour >= 17 && hour < 18) return false;
  const { month, day } = civilFromDays(days);
  return !(month === 1 && day === 1);
}

export function generateSyntheticBars(o: SyntheticOptions): Bars {
  const random = mulberry32(o.seed);
  const spikes = new Set(o.spikes);
  const builder = new BarsBuilder();
  const outageStart = o.from + Math.floor((o.to - o.from) / 3 / 60) * 60;
  const volatility = Math.max(2, Math.round(o.startPoints / 20_000));
  let price = o.startPoints;
  for (let t = o.from - (o.from % 60); t < o.to; t += 60) {
    if (!marketOpen(t, o.category)) continue;
    if (t >= outageStart && t < outageStart + 3 * 3600) continue;
    if (random() < 0.002) continue;
    const open = price;
    const close = Math.max(10, open + Math.round((random() - 0.5) * 2 * volatility));
    const high = Math.max(open, close) + Math.floor(random() * volatility);
    const low = Math.max(1, Math.min(open, close) - Math.floor(random() * volatility));
    const spread = random() < 0.5 ? 0 : 1 + Math.floor(random() * 3);
    builder.push({
      t,
      o: open,
      h: high,
      l: low,
      c: close,
      tv: spikes.has(t) ? 50_000 : 1 + Math.floor(random() * 60),
      sp: random() < 0.001 ? 50 + Math.floor(random() * 150) : spread,
    });
    price = close;
  }
  return builder.build();
}

const pad = (n: number, width = 2): string => String(n).padStart(width, '0');

function priceText(points: number, digits: number): string {
  const scale = 10 ** digits;
  const whole = Math.floor(points / scale);
  return digits === 0 ? String(whole) : `${whole}.${pad(points - whole * scale, digits)}`;
}

/** Writes bars in the MT5 export format: tab-separated, CRLF, server time (market data spec §1). */
export function toMt5Csv(bars: Bars, digits: number): string {
  const lines = [MT5_HEADER];
  for (let i = 0; i < bars.n; i++) {
    const server = utcToServer(bars.t[i] ?? 0);
    const days = Math.floor(server / DAY);
    const { year, month, day } = civilFromDays(days);
    const secs = server - days * DAY;
    const clock = `${pad(Math.floor(secs / 3600))}:${pad(Math.floor((secs % 3600) / 60))}:${pad(secs % 60)}`;
    const p = (v: number | undefined): string => priceText(v ?? 0, digits);
    lines.push(
      `${year}.${pad(month)}.${pad(day)}\t${clock}\t${p(bars.o[i])}\t${p(bars.h[i])}\t${p(bars.l[i])}\t${p(bars.c[i])}\t${bars.tv[i] ?? 0}\t0\t${bars.sp[i] ?? 0}`,
    );
  }
  return `${lines.join('\r\n')}\r\n`;
}
