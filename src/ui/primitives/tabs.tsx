import { Tabs as TabsPrimitive } from 'radix-ui';
import { createContext, use, useId, useState, type ComponentProps } from 'react';
import { cn } from '@/ui/cn';
import { TabHighlighter } from '@/ui/motion/tab-highlighter';

const TabsGroupContext = createContext<{ value: string; groupId: string } | null>(null);

type TabsProps = Omit<ComponentProps<typeof TabsPrimitive.Root>, 'value' | 'defaultValue'> &
  ({ value: string; defaultValue?: never } | { value?: never; defaultValue: string });

/** Tracks the active value so the sliding highlighter (M-02) knows where to sit. */
function Tabs({ className, value, defaultValue, onValueChange, ...props }: TabsProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue ?? '');
  const current = value ?? uncontrolled;
  const groupId = useId();
  return (
    <TabsGroupContext value={{ value: current, groupId }}>
      <TabsPrimitive.Root
        data-slot="tabs"
        value={current}
        onValueChange={(next) => {
          setUncontrolled(next);
          onValueChange?.(next);
        }}
        className={cn('flex flex-col gap-2', className)}
        {...props}
      />
    </TabsGroupContext>
  );
}

function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        'inline-flex h-9 w-fit items-center justify-center rounded-lg bg-muted p-[3px] text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}

function TabsTrigger({ className, value, children, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  const group = use(TabsGroupContext);
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      value={value}
      className={cn(
        'relative inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/60 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:text-foreground',
        className,
      )}
      {...props}
    >
      {group?.value === value && <TabHighlighter layoutId={group.groupId} />}
      <span className="relative inline-flex items-center gap-1.5">{children}</span>
    </TabsPrimitive.Trigger>
  );
}

function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn('flex-1 outline-none', className)} {...props} />;
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
