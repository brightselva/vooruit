import { ChartSkeleton } from '@/ui/motion/skeletons';
import { Button } from '@/ui/primitives/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/primitives/tabs';

/**
 * Layout shell of the trading workspace (UI design system §4). The chart (E05), replay toolbar (E06),
 * order panel (E08) and tables (E08/E09) replace these placeholders.
 */
export function WorkspacePage() {
  return (
    <div className="grid h-full min-h-[32rem] grid-rows-[1fr_14rem] gap-px bg-border lg:grid-cols-[1fr_18rem]">
      <section aria-label="Chart" className="relative bg-bg p-3">
        <div aria-hidden className="h-full opacity-60">
          <ChartSkeleton className="h-full" />
        </div>
        <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
          Start a session to load a chart.
        </p>
      </section>

      <aside aria-label="Order" className="hidden flex-col gap-3 bg-surface p-4 lg:row-span-2 lg:flex">
        <h2 className="text-sm font-medium">Order</h2>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="buy" disabled>
            Buy
          </Button>
          <Button variant="sell" disabled>
            Sell
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">Open a session to place simulated trades.</p>
      </aside>

      <section aria-label="Trades" className="bg-surface p-3">
        <Tabs defaultValue="positions">
          <TabsList>
            <TabsTrigger value="positions">Positions</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="stats">Stats</TabsTrigger>
          </TabsList>
          <TabsContent value="positions" className="p-2 text-sm text-muted-foreground">
            No open positions.
          </TabsContent>
          <TabsContent value="history" className="p-2 text-sm text-muted-foreground">
            No closed trades.
          </TabsContent>
          <TabsContent value="stats" className="p-2 text-sm text-muted-foreground">
            Stats appear after your first trade.
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
