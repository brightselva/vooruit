import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { generateSyntheticBars, toMt5Csv } from '#core/market-data/synthetic.ts';
import { civilFromDays, DAY, daysFromCivil, isNewYorkDst, weekday } from '#core/market-data/timezone.ts';
import { FOMC_DAYS } from './tz-checks.ts';

const HOUR = 3600;

function newYorkToUtc(wall: number): number {
  return wall + (isNewYorkDst(wall + 5 * HOUR) ? 4 : 5) * HOUR;
}

/** Scheduled-news minutes: US jobs reports (first Friday, 08:30 New York) and FOMC decisions (14:00). */
export function newsSpikes(from: number, to: number): number[] {
  const spikes: number[] = [];
  const first = civilFromDays(Math.floor(from / DAY));
  const last = civilFromDays(Math.floor(to / DAY));
  for (let y = first.year; y <= last.year; y++) {
    for (let m = 1; m <= 12; m++) {
      const d1 = daysFromCivil(y, m, 1);
      spikes.push(newYorkToUtc((d1 + ((5 - weekday(d1) + 7) % 7)) * DAY + 8.5 * HOUR));
    }
  }
  for (const [y, m, d] of FOMC_DAYS) spikes.push(newYorkToUtc(daysFromCivil(y, m, d) * DAY + 14 * HOUR));
  return spikes.filter((t) => t >= from && t < to);
}

/** Writes a small MT5-format export (two instruments, one UTC quarter) from seeded synthetic data. */
export async function writeSyntheticExports(dir: string): Promise<string[]> {
  const from = Date.UTC(2024, 0, 1) / 1000;
  const to = Date.UTC(2024, 3, 1) / 1000;
  const spikes = newsSpikes(from, to);
  const specs = [
    { symbol: 'EURUSD', category: 'forex', digits: 5, startPoints: 108_000, seed: 11 },
    { symbol: 'XAUUSD', category: 'metals', digits: 2, startPoints: 206_000, seed: 12 },
  ] as const;
  await mkdir(dir, { recursive: true });
  const written: string[] = [];
  for (const spec of specs) {
    const bars = generateSyntheticBars({ ...spec, from, to, spikes });
    const path = join(dir, `${spec.symbol}_M1_202401010000_202403292358.csv`);
    await writeFile(path, toMt5Csv(bars, spec.digits));
    written.push(path);
  }
  return written;
}
