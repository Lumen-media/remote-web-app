import { DndContext } from '@dnd-kit/core';
import { SortableContext } from '@dnd-kit/sortable';
import { Card } from '@/components/ui/card';
import type { QueueItem } from '@/stores/useQueueStore';
import { QueueItemRow } from './QueueItemRow';

interface QueueListProps {
  items: QueueItem[];
  onPlay: (item: QueueItem) => void;
  onRemove: (item: QueueItem) => void;
  onReorder: (id: string, position: number) => void;
}

export function QueueList({ items, onPlay, onRemove, onReorder }: QueueListProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col gap-1.5">
        <Card className="rounded-xl border border-dashed border-lumen-outline-variant/40 bg-transparent px-3 py-4 text-center text-[12px] leading-[18px] text-lumen-outline shadow-none">
          Fila vazia. Adicione mídias pelo Lumen Desktop ou pela aba Biblioteca.
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <DndContext
        onDragEnd={(event) => {
          const { active, over } = event;
          if (!over || active.id === over.id) return;
          const overIndex = items.findIndex((item) => item.id === over.id);
          if (overIndex !== -1) {
            onReorder(String(active.id), overIndex);
          }
        }}
      >
        <SortableContext items={items.map((item) => item.id)}>
          {items.map((item, index) => (
            <QueueItemRow
              key={item.id}
              item={item}
              index={index}
              onPlay={() => onPlay(item)}
              onRemove={() => onRemove(item)}
            />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}
