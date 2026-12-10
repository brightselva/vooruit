import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { cn } from '@/ui/cn';
import { useShouldReduceMotion } from './motion-preference';

type SortableListProps<T extends { id: string }> = {
  items: readonly T[];
  onReorder: (items: T[]) => void;
  renderItem: (item: T) => ReactNode;
  /** Accessible name of each drag handle, e.g. "Reorder EURUSD". */
  handleLabel: (item: T) => string;
  className?: string;
};

/** M-09: drag (pointer or keyboard: Space, arrows, Space) with an overlay and an animated drop. */
export function SortableList<T extends { id: string }>({
  items,
  onReorder,
  renderItem,
  handleLabel,
  className,
}: SortableListProps<T>) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const active = items.find((i) => i.id === activeId);
  const reduce = useShouldReduceMotion();

  const onDragEnd = ({ active: dragged, over }: DragEndEvent) => {
    setActiveId(null);
    if (!over || dragged.id === over.id) return;
    const from = items.findIndex((i) => i.id === dragged.id);
    const to = items.findIndex((i) => i.id === over.id);
    onReorder(arrayMove([...items], from, to));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={({ active: dragged }) => setActiveId(String(dragged.id))}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <ul className={cn('flex flex-col gap-2', className)}>
          {items.map((item) => (
            <SortableRow key={item.id} id={item.id} handleLabel={handleLabel(item)}>
              {renderItem(item)}
            </SortableRow>
          ))}
        </ul>
      </SortableContext>
      <DragOverlay {...(reduce && { dropAnimation: null })}>
        {active && <RowShell className="bg-surface-2 shadow-lg">{renderItem(active)}</RowShell>}
      </DragOverlay>
    </DndContext>
  );
}

function SortableRow({ id, handleLabel, children }: { id: string; handleLabel: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });
  const reduce = useShouldReduceMotion();
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), ...(!reduce && transition && { transition }) }}
    >
      <RowShell className={cn(isDragging && 'opacity-40')}>
        <button
          ref={setActivatorNodeRef}
          type="button"
          aria-label={handleLabel}
          className="cursor-grab touch-none rounded-sm text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
        {children}
      </RowShell>
    </li>
  );
}

function RowShell({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn('flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2', className)}>
      {children}
    </div>
  );
}
