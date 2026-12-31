import { AudioLines, ListMusic } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { QueueTab } from '../hooks/useQueueControls';

interface QueueTabsProps {
  tab: QueueTab;
  itemCount: number;
  onChange: (tab: QueueTab) => void;
}

function tabClassName(active: boolean): string {
  return `h-auto flex-1 gap-2 rounded-lg py-2 text-[16px] font-semibold hover:bg-transparent ${
    active
      ? 'bg-lumen-surface-container-high text-lumen-primary shadow-sm'
      : 'text-lumen-on-surface-variant hover:text-lumen-on-surface'
  }`;
}

export function QueueTabs({ tab, itemCount, onChange }: QueueTabsProps) {
  return (
    <div className="flex items-center rounded-xl bg-lumen-surface-container-low p-1">
      <Button
        type="button"
        variant="ghost"
        onClick={() => onChange('queue')}
        className={tabClassName(tab === 'queue')}
      >
        <ListMusic className="size-[18px]" />
        Fila
        <span className="rounded-full bg-lumen-primary-container px-1.5 py-0.5 font-display text-[10px] font-bold text-lumen-on-primary-fixed">
          {itemCount}
        </span>
      </Button>
      <Button
        type="button"
        variant="ghost"
        onClick={() => onChange('library')}
        className={tabClassName(tab === 'library')}
      >
        <AudioLines className="size-[18px]" />
        Biblioteca
      </Button>
    </div>
  );
}
