import { Music2, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { formatTime } from '@/lib/format';
import type { PlayerState } from '@/stores/usePlayerStore';

interface PresentationBackgroundCardProps {
  currentMedia: PlayerState['currentMedia'];
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  position: number;
  duration: number;
  onPreviousMedia: () => void;
  onPlayPause: () => void;
  onNextMedia: () => void;
  onToggleMute: () => void;
  onVolumeChange: (value: number) => void;
  onVolumeCommit: (value: number) => void;
}

export function PresentationBackgroundCard({
  currentMedia,
  isPlaying,
  isMuted,
  volume,
  position,
  duration,
  onPreviousMedia,
  onPlayPause,
  onNextMedia,
  onToggleMute,
  onVolumeChange,
  onVolumeCommit,
}: PresentationBackgroundCardProps) {
  return (
    <Card className="flex shrink-0 flex-col gap-2 rounded-2xl border border-lumen-outline-variant/30 bg-lumen-surface-container-low p-3 text-lumen-on-surface shadow-md">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-lumen-outline-variant/25 bg-lumen-surface-container text-lumen-primary">
            <Music2 className="size-[18px]" />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-display text-[11px] font-semibold uppercase tracking-wide text-lumen-on-surface">
              {currentMedia?.title || 'BGM • Sem faixa'}
            </span>
            <span className="truncate font-display text-[10px] tracking-[0.08em] text-lumen-on-surface-variant">
              {currentMedia?.artist || (isPlaying ? 'Em reprodução' : 'Aguardando mídia')}
            </span>
          </div>
        </div>
        <span className="shrink-0 font-display text-[11px] font-bold tracking-[0.08em] text-lumen-primary">
          {formatTime(position)} / {formatTime(duration)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-lumen-outline-variant/20 pt-2">
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Mídia anterior"
            onClick={onPreviousMedia}
            className="h-9 w-9 rounded-xl border border-lumen-outline-variant/20 bg-lumen-surface-container text-lumen-secondary hover:bg-lumen-surface-container-high hover:text-lumen-on-surface"
          >
            <SkipBack className="size-[18px]" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={isPlaying ? 'Pausar mídia' : 'Reproduzir mídia'}
            onClick={onPlayPause}
            className="h-9 w-10 rounded-xl border border-lumen-primary/30 bg-lumen-surface-container-high text-lumen-primary shadow-sm hover:bg-lumen-surface-container-highest"
          >
            {isPlaying ? <Pause className="size-[18px]" /> : <Play className="size-[18px]" />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Próxima mídia"
            onClick={onNextMedia}
            className="h-9 w-9 rounded-xl border border-lumen-outline-variant/20 bg-lumen-surface-container text-lumen-secondary hover:bg-lumen-surface-container-high hover:text-lumen-on-surface"
          >
            <SkipForward className="size-[18px]" />
          </Button>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-lumen-outline-variant/20 bg-lumen-surface-container/80 px-2 py-1.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={isMuted ? 'Ativar som' : 'Silenciar'}
            onClick={onToggleMute}
            className="h-7 w-7 rounded-lg text-lumen-secondary hover:bg-lumen-surface-container-high hover:text-lumen-on-surface"
          >
            {isMuted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </Button>
          <Slider
            value={[isMuted ? 0 : volume]}
            min={0}
            max={100}
            step={1}
            aria-label="Volume"
            onValueChange={(value) => onVolumeChange(value[0] ?? 0)}
            onValueCommit={(value) => onVolumeCommit(value[0] ?? 0)}
            className="w-16"
          />
          <span className="font-display text-[10px] font-bold text-lumen-on-surface-variant">
            {Math.round(isMuted ? 0 : volume)}%
          </span>
        </div>
      </div>
    </Card>
  );
}
