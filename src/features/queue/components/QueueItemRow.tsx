import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Film, GripVertical, ListPlus, Music, Play, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatTime } from '@/lib/format';
import type { QueueItem } from '@/stores/useQueueStore';

interface QueueItemRowProps {
  item: QueueItem;
  index: number;
  onPlay: () => void;
  onRemove: () => void;
}

function isVideoKind(kind: string): boolean {
  const normalized = kind.toLowerCase();
  return normalized.includes('video') || normalized.includes('mp4');
}

function ItemKindIcon({ item }: { item: QueueItem }) {
  if (item.kind === 'trigger') return <ListPlus className="size-5" />;
  if (isVideoKind(item.type || item.kind)) return <Film className="size-5" />;
  return <Music className="size-5" />;
}

export function QueueItemRow({ item, index, onPlay, onRemove }: QueueItemRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: item.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const kindLabel =
    item.kind === 'trigger' ? item.showLabel || 'Gatilho' : item.type || item.kind || 'mídia';

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="flex items-center gap-2 rounded-xl border-lumen-outline-variant/20 bg-lumen-surface-container/60 p-2 text-lumen-on-surface shadow-none transition-colors hover:bg-lumen-surface-container-high"
    >
      <button
        type="button"
        {...listeners}
        aria-label="Arrastar para reordenar"
        title="Arraste para reordenar"
        className="flex shrink-0 cursor-grab touch-none items-center justify-center rounded p-0.5 text-lumen-outline select-none active:cursor-grabbing"
      >
        <GripVertical className="size-4" />
      </button>
      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-lumen-surface-container-lowest text-lumen-primary-fixed">
        <ItemKindIcon item={item} />
        {item.media.duration > 0 && (
          <span className="absolute bottom-0.5 right-0.5 rounded bg-lumen-surface-container-lowest/90 px-1 font-display text-[9px] font-bold text-lumen-on-surface">
            {formatTime(item.media.duration)}
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-1.5">
          <span className="rounded bg-lumen-secondary-container px-1.5 py-0.5 font-display text-[10px] font-bold uppercase tracking-[0.06em] text-lumen-secondary-fixed">
            {kindLabel}
          </span>
          {item.isPlayed && (
            <span className="font-display text-[10px] font-bold uppercase tracking-[0.06em] text-lumen-outline">
              Tocada
            </span>
          )}
        </div>
        <h4 className="mt-0.5 truncate text-[14px] font-semibold leading-[20px] text-lumen-on-surface">
          {item.media.title || item.showLabel || `Item ${String(index + 2).padStart(2, '0')}`}
        </h4>
        <p className="truncate text-[12px] leading-4 text-lumen-on-surface-variant">
          {item.media.artist || (item.kind === 'trigger' ? 'Gatilho' : `ID ${item.media.id}`)}
        </p>
      </div>
      <Button
        type="button"
        variant="ghost"
        onClick={onPlay}
        className="h-9 shrink-0 gap-1 rounded-lg bg-lumen-surface-container-high px-3 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-primary-fixed-dim hover:bg-lumen-primary-container hover:text-lumen-on-primary disabled:opacity-40"
      >
        <Play className="size-4" />
        Tocar
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        title="Remover da fila"
        aria-label="Remover da fila"
        onClick={onRemove}
        className="h-8 w-8 shrink-0 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface-variant hover:bg-lumen-error-container hover:text-lumen-error disabled:opacity-40"
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
}
