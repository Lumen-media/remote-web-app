import { AudioLines, Captions } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { PlayerLyric } from '@/stores/usePlayerStore';

interface LyricsCardProps {
  lyric: PlayerLyric | null;
}

export function LyricsCard({ lyric }: LyricsCardProps) {
  return (
    <Card className="flex flex-col gap-2 rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-3.5 text-lumen-on-surface shadow-xl">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Captions className="size-4 text-lumen-primary" />
          <span className="font-display text-[13px] font-bold uppercase tracking-[0.08em] text-lumen-primary-fixed-dim">
            Letra sincronizada
          </span>
        </div>
        <span
          className={`rounded px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-[0.06em] ${
            lyric?.active
              ? 'bg-lumen-primary-container/20 text-lumen-primary-fixed'
              : 'bg-lumen-surface-container-highest text-lumen-outline'
          }`}
        >
          {lyric?.active ? 'Ativa' : 'Inativa'}
        </span>
      </div>
      {lyric?.active ? (
        <div className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-2 text-[13px] leading-[18px] text-lumen-on-surface-variant">
            <AudioLines className="size-4 shrink-0 text-lumen-primary" />
            <span className="truncate">{lyric.url || 'Arquivo de letra carregado'}</span>
          </span>
          <span className="shrink-0 font-display text-[11px] font-bold tracking-[0.08em] text-lumen-primary">
            {lyric.slide_index + 1} / {lyric.total_slides}
          </span>
        </div>
      ) : (
        <p className="text-[12px] leading-[18px] text-lumen-outline">
          Nenhuma letra sincronizada no momento.
        </p>
      )}
    </Card>
  );
}
