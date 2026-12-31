import { ListPlus, Play, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface QueueLibraryCardProps {
  mediaInput: string;
  onMediaInputChange: (value: string) => void;
  onQueueAdd: () => void;
  onLoadNow: () => void;
}

export function QueueLibraryCard({
  mediaInput,
  onMediaInputChange,
  onQueueAdd,
  onLoadNow,
}: QueueLibraryCardProps) {
  const hasInput = Boolean(mediaInput.trim());

  return (
    <Card className="flex flex-col gap-3 rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-3.5 text-lumen-on-surface shadow-none">
      <div className="flex flex-col gap-1.5">
        <Label
          htmlFor="media-url"
          className="font-display text-[11px] font-bold uppercase tracking-[0.08em] text-lumen-outline"
        >
          URL ou ID da mídia
        </Label>
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 size-4 text-lumen-outline" />
          <Input
            id="media-url"
            type="text"
            value={mediaInput}
            onChange={(e) => onMediaInputChange(e.target.value)}
            placeholder="https://... ou 123"
            className="h-11 rounded-xl border-lumen-outline-variant/30 bg-lumen-surface-container-low pl-9 text-[14px] text-lumen-on-surface placeholder:text-lumen-outline focus-visible:border-lumen-primary/60 focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={onQueueAdd}
          disabled={!hasInput}
          className="h-11 gap-1.5 rounded-lg bg-lumen-primary-container font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-on-primary hover:bg-lumen-primary-fixed-dim disabled:opacity-50"
        >
          <ListPlus className="size-4" />
          + Fila
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onLoadNow}
          disabled={!hasInput}
          className="h-11 gap-1.5 rounded-lg bg-lumen-surface-container-high font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-on-surface hover:bg-lumen-surface-container-highest disabled:opacity-50"
        >
          <Play className="size-4" />
          Tocar agora
        </Button>
      </div>
      <p className="text-[11px] leading-4 text-lumen-outline">
        A biblioteca completa fica no Lumen Desktop. Aqui você envia uma URL ou o ID de uma mídia
        direto para a fila.
      </p>
    </Card>
  );
}
