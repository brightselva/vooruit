import { Crosshair, Minus, Pencil, Square } from 'lucide-react';
import { useState } from 'react';
import { AnimatedNumber } from '@/ui/motion/animated-number';
import { DirectionalSlide, type SlideDirection } from '@/ui/motion/directional-slide';
import { ExpandingCard } from '@/ui/motion/expanding-card';
import { ExpandingIconButton } from '@/ui/motion/expanding-icon-button';
import { IconSwap, MorphIcon, type MorphIconName } from '@/ui/motion/morph-icon';
import { Button } from '@/ui/primitives/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/primitives/tabs';
import { GallerySection } from './gallery-section';

const usd = { style: 'currency', currency: 'USD' } as const;
const STEPS = ['Instrument', 'Date range', 'Account', 'Costs'];

export function MotionPatterns() {
  const [balance, setBalance] = useState(10_000);
  const [fastReplay, setFastReplay] = useState(false);
  const [toggles, setToggles] = useState<Record<MorphIconName, boolean>>({
    playPause: false,
    menuClose: false,
    sortAscDesc: false,
  });
  const [step, setStep] = useState({ index: 0, direction: 'forward' as SlideDirection });
  const [swapped, setSwapped] = useState(false);

  const go = (delta: 1 | -1) =>
    setStep(({ index }) => ({
      index: Math.min(Math.max(index + delta, 0), STEPS.length - 1),
      direction: delta === 1 ? 'forward' : 'back',
    }));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <GallerySection id="m02" title="M-02 Sliding tab highlighter">
        <Tabs defaultValue="M15">
          <TabsList>
            {['M1', 'M5', 'M15', 'H1', 'H4', 'D1'].map((tf) => (
              <TabsTrigger key={tf} value={tf}>
                {tf}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="M15" className="text-sm text-muted-foreground">
            Timeframe panel
          </TabsContent>
        </Tabs>
      </GallerySection>

      <GallerySection id="m03" title="M-03 Count-up numbers">
        <p className="font-mono text-2xl" data-testid="balance">
          <AnimatedNumber value={balance} format={usd} barsPerSecond={fastReplay ? 50 : 0} />
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => setBalance((b) => Math.round(b + (Math.random() - 0.45) * 800))}>
            Change balance
          </Button>
          <Button size="sm" variant="outline" aria-pressed={fastReplay} onClick={() => setFastReplay((f) => !f)}>
            {fastReplay ? 'Fast replay: on' : 'Fast replay: off'}
          </Button>
        </div>
      </GallerySection>

      <GallerySection id="m04" title="M-04 Expanding cards (list keeps its scroll)">
        <div className="flex max-h-48 flex-col gap-2 overflow-auto pr-1">
          {['EURUSD · Q1 2025', 'XAUUSD · Mar 2024', 'GBPUSD · 2023', 'USDJPY · Q3 2026'].map((name) => (
            <ExpandingCard
              key={name}
              title={name}
              summary="12 trades · +3.4%"
              detail={<p className="text-sm">Win rate 58% · Profit factor 1.6 · Max drawdown 2.1%</p>}
            />
          ))}
        </div>
      </GallerySection>

      <GallerySection id="m05" title="M-05 Icon morphing">
        <div className="flex gap-2">
          {(Object.keys(toggles) as MorphIconName[]).map((name) => (
            <Button
              key={name}
              variant="outline"
              size="icon"
              aria-label={name}
              aria-pressed={toggles[name]}
              onClick={() => setToggles((t) => ({ ...t, [name]: !t[name] }))}
            >
              <MorphIcon name={name} toggled={toggles[name]} className="size-5" />
            </Button>
          ))}
          <Button variant="outline" size="icon" aria-label="Crossfade swap" onClick={() => setSwapped((s) => !s)}>
            <IconSwap swapKey={swapped ? 'pencil' : 'square'}>
              {swapped ? <Pencil className="size-4" /> : <Square className="size-4" />}
            </IconSwap>
          </Button>
        </div>
      </GallerySection>

      <GallerySection id="m06" title="M-06 Expanding icon buttons">
        <div className="flex gap-1">
          <ExpandingIconButton icon={<Crosshair className="size-4" />} label="Crosshair" />
          <ExpandingIconButton icon={<Minus className="size-4" />} label="Horizontal line" />
          <ExpandingIconButton icon={<Pencil className="size-4" />} label="Trend line" />
          <ExpandingIconButton icon={<Square className="size-4" />} label="Rectangle" expanded />
        </div>
      </GallerySection>

      <GallerySection id="m07" title="M-07 Direction-aware slides">
        <DirectionalSlide slideKey={step.index} direction={step.direction} className="h-16 rounded-md bg-surface-2">
          <p className="p-4 text-sm" data-testid="wizard-step">
            Step {step.index + 1} of {STEPS.length}: {STEPS[step.index]}
          </p>
        </DirectionalSlide>
        <div className="mt-3 flex gap-2">
          <Button size="sm" variant="outline" disabled={step.index === 0} onClick={() => go(-1)}>
            Back
          </Button>
          <Button size="sm" disabled={step.index === STEPS.length - 1} onClick={() => go(1)}>
            Next
          </Button>
        </div>
      </GallerySection>
    </div>
  );
}
