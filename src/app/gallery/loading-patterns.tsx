import { useEffect, useState } from 'react';
import { ChartSkeleton, SegmentedProgress, type ProgressSegment } from '@/ui/motion/skeletons';
import { Button } from '@/ui/primitives/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/ui/primitives/sheet';
import { Skeleton } from '@/ui/primitives/skeleton';
import { GallerySection } from './gallery-section';

const QUARTERS = ['2025-Q1', '2025-Q2', '2025-Q3', '2025-Q4'];
const idle = (): ProgressSegment[] => QUARTERS.map((q) => ({ id: q, label: q, progress: 0, state: 'pending' }));

// Gallery only: real downloads report bytes received (E04-S02-T02).
function advance(segments: ProgressSegment[]): ProgressSegment[] {
  const i = segments.findIndex((s) => s.state !== 'done');
  if (i === -1) return segments;
  return segments.map((s, j) => {
    if (j !== i) return s;
    const progress = Math.min(s.progress + 0.25, 1);
    return { ...s, progress, state: progress === 1 ? 'done' : 'loading' };
  });
}

export function LoadingPatterns() {
  const [chartKey, setChartKey] = useState(0);
  const [segments, setSegments] = useState(idle);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSegments(advance), 150);
    return () => window.clearInterval(timer);
  }, [running]);

  const done = segments.every((s) => s.state === 'done');

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <GallerySection id="m12" title="M-12 Skeletons and loaders (CSS only)">
        <ChartSkeleton key={chartKey} className="h-40" />
        <div className="mt-3 flex flex-col gap-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <div className="mt-4">
          <SegmentedProgress segments={segments} label="Downloading EURUSD" />
        </div>
        <div className="mt-3 flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setChartKey((k) => k + 1)}>
            Replay skeleton
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setSegments(idle());
              setRunning(true);
            }}
            disabled={running && !done}
          >
            Simulate download
          </Button>
        </div>
      </GallerySection>

      <GallerySection id="m10" title="M-10 Spring panels (click again mid-motion to reverse)">
        <div className="flex gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">Open order sheet</Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Order</SheetTitle>
                <SheetDescription>Bottom sheet on mobile, side sheet here.</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">Open bottom sheet</Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="p-4">
              <SheetTitle>Positions</SheetTitle>
            </SheetContent>
          </Sheet>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">The app side nav collapses with the same spring.</p>
      </GallerySection>
    </div>
  );
}
