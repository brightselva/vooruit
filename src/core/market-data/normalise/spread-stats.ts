/* eslint-disable @typescript-eslint/no-non-null-assertion --
   Typed-array reads in numeric kernels are in bounds by construction. */
import { MAX_SPREAD, type Bars } from '../bars.ts';
import { DAY, utcToServer } from '../timezone.ts';

interface SpreadSummary {
  /** Share of bars with a zero spread, in percent with one decimal. */
  zeroPct: number;
  p50: number;
  p95: number;
  p99: number;
  max: number;
}

const SESSIONS = ['asia', 'london', 'overlap', 'lateNy'] as const;
type Session = (typeof SESSIONS)[number];

export interface SpreadStats extends SpreadSummary {
  /** By server-hour bucket: Asia 00–09, London 09–15, London/NY overlap 15–19, late NY 19–24 (data spec §1.3). */
  sessions: Record<Session, Pick<SpreadSummary, 'zeroPct' | 'p50' | 'p95'>>;
}

function sessionOf(serverHour: number): Session {
  if (serverHour < 9) return 'asia';
  if (serverHour < 15) return 'london';
  return serverHour < 19 ? 'overlap' : 'lateNy';
}

/** Nearest-rank percentile of a spread histogram. */
function percentile(hist: Uint32Array, total: number, p: number): number {
  const rank = Math.max(1, Math.ceil((p / 100) * total));
  let seen = 0;
  for (let v = 0; v < hist.length; v++) {
    seen += hist[v]!;
    if (seen >= rank) return v;
  }
  return 0;
}

function summarise(hist: Uint32Array, total: number): SpreadSummary {
  if (total === 0) return { zeroPct: 0, p50: 0, p95: 0, p99: 0, max: 0 };
  let max = 0;
  for (let v = hist.length - 1; v >= 0; v--) {
    if (hist[v]! > 0) {
      max = v;
      break;
    }
  }
  return {
    zeroPct: Math.round((hist[0]! / total) * 1000) / 10,
    p50: percentile(hist, total, 50),
    p95: percentile(hist, total, 95),
    p99: percentile(hist, total, 99),
    max,
  };
}

/** T-SPREAD: spread quality, recomputed for every dataset version (data spec §1.3). */
export function spreadStats(bars: Bars): SpreadStats {
  const overall = new Uint32Array(MAX_SPREAD + 1);
  const bySession = new Map<Session, Uint32Array>(SESSIONS.map((s) => [s, new Uint32Array(MAX_SPREAD + 1)]));
  const counts = new Map<Session, number>(SESSIONS.map((s) => [s, 0]));
  for (let i = 0; i < bars.n; i++) {
    const sp = bars.sp[i]!;
    overall[sp]!++;
    const session = sessionOf(Math.floor((utcToServer(bars.t[i]!) % DAY) / 3600));
    bySession.get(session)![sp]!++;
    counts.set(session, counts.get(session)! + 1);
  }
  const sessions = {} as SpreadStats['sessions'];
  for (const s of SESSIONS) {
    const { zeroPct, p50, p95 } = summarise(bySession.get(s)!, counts.get(s)!);
    sessions[s] = { zeroPct, p50, p95 };
  }
  return { ...summarise(overall, bars.n), sessions };
}
