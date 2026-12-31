import { Music, RotateCcw, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatPlaybackState, formatTime } from '@/lib/format';
import { usePlayerStore } from '@/stores/usePlayerStore';

interface NowPlayingCardProps {
  onReplay: () => void;
  onSkip: () => void;
}

export function NowPlayingCard({ onReplay, onSkip }: NowPlayingCardProps) {
  const { currentMedia, position, duration, state } = usePlayerStore();
  const progress = duration > 0 ? Math.min(100, (position / duration) * 100) : 0;

  return (
    <Card className="relative flex flex-col overflow-hidden rounded-xl border border-lumen-primary/20 bg-lumen-surface-container-high/90 p-3.5 text-lumen-on-surface shadow-[0_0_24px_-4px_rgba(0,211,242,0.45)]">
      <div className="absolute inset-x-0 top-0 h-1 bg-lumen-primary-container" />
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 rounded-full bg-lumen-primary-container/20 px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-widest text-lumen-primary">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lumen-primary-container" />
            No ar
          </span>
          <span className="font-display text-[13px] font-bold tracking-[0.08em] text-lumen-on-surface-variant">
            {formatTime(position)} / {formatTime(duration)}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Reiniciar item"
            aria-label="Reiniciar item"
            onClick={onReplay}
            className="h-8 w-8 rounded-lg bg-lumen-surface-container text-lumen-on-surface-variant hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
          >
            <RotateCcw className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Pular item"
            aria-label="Pular item"
            onClick={onSkip}
            className="h-8 w-8 rounded-lg bg-lumen-surface-container text-lumen-on-surface-variant hover:bg-lumen-surface-container-highest hover:text-lumen-error"
          >
            <SkipForward className="size-4" />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-lumen-surface-container-lowest shadow-sm">
          {currentMedia?.thumbnail ? (
            <img src={currentMedia.thumbnail} alt="" className="h-full w-full object-cover" />
          ) : (
            <Music className="size-5 text-lumen-primary-fixed" />
          )}
          <div className="absolute inset-0 bg-lumen-primary-container/10" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="truncate text-[16px] font-semibold leading-[22px] text-lumen-on-surface">
            {currentMedia?.title || 'Nenhuma mídia no ar'}
          </h3>
          <p className="truncate text-[13px] leading-[18px] text-lumen-on-surface-variant">
            {currentMedia?.artist || 'Aguardando mídia do Lumen Desktop'}
          </p>
          <span className="mt-0.5 font-display text-[10px] font-bold uppercase tracking-wider text-lumen-primary-fixed-dim">
            {formatPlaybackState(state)}
          </span>
        </div>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-lumen-surface-container-lowest">
        <div
          className="h-full rounded-full bg-lumen-primary-container shadow-[0_0_8px_rgba(0,211,242,0.8)]"
          style={{ width: `${progress}%` }}
        />
      </div>
    </Card>
  );
}
