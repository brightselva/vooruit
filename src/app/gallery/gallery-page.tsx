import { LayoutMotion } from '@/ui/motion/motion-provider';
import { motionStore, useShouldReduceMotion, type MotionPreference } from '@/ui/motion/motion-preference';
import { RadioGroup, RadioGroupItem } from '@/ui/primitives/radio-group';
import { ListPatterns } from './list-patterns';
import { LoadingPatterns } from './loading-patterns';
import { MotionPatterns } from './motion-patterns';
import { PrimitiveGallery } from './primitive-gallery';

/** Dev-only `/__ui` gallery (UI design system §5): every primitive and motion pattern M-01…M-12. */
export function GalleryPage() {
  return (
    <LayoutMotion>
      <div className="mx-auto flex max-w-5xl flex-col gap-8 p-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">UI gallery</h1>
            <p className="text-sm text-muted-foreground">Dev builds only. Primitives and motion patterns M-01…M-12.</p>
          </div>
          <MotionToggle />
        </header>
        <PrimitiveGallery />
        <MotionPatterns />
        <ListPatterns />
        <LoadingPatterns />
      </div>
    </LayoutMotion>
  );
}

const PREFERENCES: MotionPreference[] = ['system', 'reduce', 'full'];

function MotionToggle() {
  const preference = motionStore((s) => s.preference);
  const setPreference = motionStore((s) => s.setPreference);
  const reduced = useShouldReduceMotion();
  return (
    <div className="flex flex-col gap-2">
      <RadioGroup
        aria-label="Motion"
        value={preference}
        onValueChange={(value) => {
          const next = PREFERENCES.find((p) => p === value);
          if (next) setPreference(next);
        }}
        className="flex gap-4"
      >
        {PREFERENCES.map((p) => (
          <div key={p} className="flex items-center gap-2">
            <RadioGroupItem id={`gallery-motion-${p}`} value={p} />
            <label htmlFor={`gallery-motion-${p}`} className="text-sm capitalize">
              {p}
            </label>
          </div>
        ))}
      </RadioGroup>
      <p data-testid="reduced-state" className="text-xs text-muted-foreground">
        Reduced motion: {reduced ? 'on' : 'off'}
      </p>
    </div>
  );
}
