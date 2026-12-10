import type { CSSProperties } from 'react';
import { cn } from '@/ui/cn';

// Fixed heights so the ghost chart looks the same on every render (no layout shift, no randomness).
const GHOST_CANDLES = [38, 52, 44, 61, 57, 70, 64, 48, 55, 67, 74, 69, 58, 63, 77, 72, 60, 66, 81, 75, 68, 73, 85, 79];

/** M-12: ghost candles rise in a stagger. Pure CSS (`.ghost-candle` in theme.css), no JS timers. */
export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div
      role="status"
      aria-label="Loading chart"
      className={cn('flex h-full min-h-40 items-end gap-1.5 rounded-lg bg-surface p-4', className)}
    >
      {GHOST_CANDLES.map((height, i) => (
        <span
          key={i}
          className="ghost-candle flex-1 rounded-sm bg-surface-2"
          style={{ height: `${height}%`, '--i': i } as CSSProperties}
        />
      ))}
    </div>
  );
}

export type ProgressSegment = {
  id: string;
  label: string;
  /** 0…1, from real bytes received. */
  progress: number;
  state: 'pending' | 'loading' | 'done' | 'error';
};

export function overallProgress(segments: readonly ProgressSegment[]): number {
  if (segments.length === 0) return 0;
  const total = segments.reduce((sum, s) => sum + (s.state === 'done' ? 1 : Math.min(Math.max(s.progress, 0), 1)), 0);
  return Math.round((total / segments.length) * 100);
}

/** M-12: one segment per data partition (quarter), filled from real progress. */
export function SegmentedProgress({ segments, label }: { segments: readonly ProgressSegment[]; label: string }) {
  const percent = overallProgress(segments);
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
      <div className="flex gap-1">
        {segments.map((s) => (
          <div key={s.id} title={s.label} className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
            <div
              className={cn('segment-fill h-full origin-left', s.state === 'error' ? 'bg-warning' : 'bg-accent')}
              style={{ transform: `scaleX(${s.state === 'done' ? 1 : s.progress})` }}
            />
          </div>
        ))}
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">
        {label} · {percent}%
      </p>
    </div>
  );
}
