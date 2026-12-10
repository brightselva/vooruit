import { motionStore, type MotionPreference } from '@/ui/motion/motion-preference';
import { RadioGroup, RadioGroupItem } from '@/ui/primitives/radio-group';

const OPTIONS: { value: MotionPreference; label: string; hint: string }[] = [
  { value: 'system', label: 'Match my device', hint: 'Follows your operating system’s reduce-motion setting.' },
  { value: 'reduce', label: 'Reduce motion', hint: 'Slides, morphs and count-ups become instant or short fades.' },
  { value: 'full', label: 'Full motion', hint: 'All animations, even if your device asks for less.' },
];

const isPreference = (value: string): value is MotionPreference => OPTIONS.some((o) => o.value === value);

/** UX-14: in-app motion setting. Overrides the OS preference either way. */
export function SettingsPage() {
  const preference = motionStore((s) => s.preference);
  const setPreference = motionStore((s) => s.setPreference);
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 p-6">
      <h1 className="text-xl font-semibold">Settings</h1>
      <section aria-labelledby="motion-heading" className="rounded-lg border border-border bg-surface p-4">
        <h2 id="motion-heading" className="font-medium">
          Motion
        </h2>
        <RadioGroup
          value={preference}
          onValueChange={(value) => isPreference(value) && setPreference(value)}
          aria-labelledby="motion-heading"
          className="mt-4"
        >
          {OPTIONS.map((o) => (
            <div key={o.value} className="flex items-start gap-3">
              <RadioGroupItem id={`motion-${o.value}`} value={o.value} className="mt-0.5" />
              <label htmlFor={`motion-${o.value}`} className="cursor-pointer">
                <span className="block text-sm">{o.label}</span>
                <span className="block text-xs text-muted-foreground">{o.hint}</span>
              </label>
            </div>
          ))}
        </RadioGroup>
      </section>
    </div>
  );
}
