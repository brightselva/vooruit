import { useVirtualizer } from '@tanstack/react-virtual';
import { Trash2 } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { useRowReorderLayout } from '@/ui/motion/animated-rows';
import { MorphIcon } from '@/ui/motion/morph-icon';
import { SortableList } from '@/ui/motion/sortable-list';
import { duration, spring } from '@/ui/motion/tokens';
import { useUndoDelete } from '@/ui/motion/undo-delete';
import { Button } from '@/ui/primitives/button';
import { GallerySection } from './gallery-section';

const makeTrades = (count: number) =>
  Array.from({ length: count }, (_, i) => ({ id: `T${i + 1}`, pnl: Math.round(Math.sin(i * 7.3) * 50_00) / 100 }));

export function ListPatterns() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <SortingDemo />
      <DragDemo />
      <UndoDemo />
    </div>
  );
}

const ROW_HEIGHT = 32;

function SortingDemo() {
  const [rowCount, setRowCount] = useState(200);
  const [descending, setDescending] = useState(false);
  const rows = useMemo(() => {
    const trades = makeTrades(rowCount);
    return trades.sort((a, b) => (descending ? b.pnl - a.pnl : a.pnl - b.pnl));
  }, [rowCount, descending]);
  const ids = useMemo(() => rows.map((r) => r.id), [rows]);
  const layout = useRowReorderLayout(ids);
  const scrollRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Virtual is the approved table virtualiser.
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
  });

  return (
    <GallerySection id="m08" title="M-08 Animated sorting (virtualised; off above 300 moved rows)">
      <div className="mb-2 flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setDescending((d) => !d)}>
          <MorphIcon name="sortAscDesc" toggled={descending} />
          Sort by P/L
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setRowCount((c) => (c === 200 ? 1000 : 200))}>
          {rowCount} rows
        </Button>
        <span className="text-xs text-muted-foreground">Animation {layout ? 'on' : 'off'}</span>
      </div>
      <div ref={scrollRef} role="table" aria-label="Trades" className="h-48 overflow-auto rounded-md bg-surface-2">
        <div role="rowgroup" className="relative" style={{ height: virtualizer.getTotalSize() }}>
          {virtualizer.getVirtualItems().map((item) => {
            const row = rows[item.index];
            if (!row) return null;
            return (
              <m.div
                key={row.id}
                role="row"
                layout={layout}
                transition={spring.smooth}
                className="absolute inset-x-0 flex justify-between border-b border-border px-3 text-sm"
                style={{ top: item.start, height: ROW_HEIGHT, lineHeight: `${ROW_HEIGHT}px` }}
              >
                <span role="cell">{row.id}</span>
                <span role="cell" className={`font-mono ${row.pnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                  {row.pnl.toFixed(2)}
                </span>
              </m.div>
            );
          })}
        </div>
      </div>
    </GallerySection>
  );
}

function DragDemo() {
  const [items, setItems] = useState([{ id: 'EURUSD' }, { id: 'XAUUSD' }, { id: 'GBPUSD' }, { id: 'USDJPY' }]);
  return (
    <GallerySection id="m09" title="M-09 Drag and drop (keyboard: Space, arrows, Space)">
      <SortableList
        items={items}
        onReorder={setItems}
        handleLabel={(item) => `Reorder ${item.id}`}
        renderItem={(item) => <span className="text-sm">{item.id}</span>}
      />
    </GallerySection>
  );
}

function UndoDemo() {
  const [sessions, setSessions] = useState(['EURUSD · Q1 2025', 'XAUUSD · Mar 2024', 'GBPUSD · 2023']);
  const { isPending, remove } = useUndoDelete({
    onCommit: (id) => setSessions((all) => all.filter((s) => s !== id)),
  });
  return (
    <GallerySection id="m11" title="M-11 Delete with undo (6 s)">
      <ul className="flex flex-col gap-2">
        <AnimatePresence initial={false} mode="popLayout">
          {sessions
            .filter((s) => !isPending(s))
            .map((s) => (
              <m.li
                key={s}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98, transition: { duration: duration.fast } }}
                transition={spring.smooth}
                className="flex items-center justify-between rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm"
              >
                {s}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Delete ${s}`}
                  onClick={() => remove(s, 'Session deleted')}
                >
                  <Trash2 />
                </Button>
              </m.li>
            ))}
        </AnimatePresence>
      </ul>
    </GallerySection>
  );
}
