import {
  CircleStop,
  Music2,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { formatPlaybackState, formatTime } from '@/lib/format';

interface NowPlayingCardProps {
  currentMedia: {
    id: string;
    title: string;
    artist: string;
    duration: number;
    type?: string;
  } | null;
  position: number;
  duration: number;
  state: 'playing' | 'paused' | 'stopped' | 'buffering';
  volume: number;
  isMuted: boolean;
  isLoop: boolean;
  isConnected: boolean;
  canPlayer: boolean;
  onPlayPause: () => void;
  onStop: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSelectPosition: (value: number) => void;
  onSeek: (value: number) => void;
  onMute: () => void;
  onVolumeChange: (value: number) => void;
  onVolumeCommit: (value: number) => void;
  onToggleLoop: () => void;
}

export function NowPlayingCard({
  currentMedia,
  position,
  duration,
  state,
  volume,
  isMuted,
  isLoop,
  isConnected,
  canPlayer,
  onPlayPause,
  onStop,
  onPrevious,
  onNext,
  onSelectPosition,
  onSeek,
  onMute,
  onVolumeChange,
  onVolumeCommit,
  onToggleLoop,
}: NowPlayingCardProps) {
  const isPlaying = state === 'playing';
  const progress = duration > 0 ? Math.min(100, (position / duration) * 100) : 0;

  return (
    <Card className="relative flex flex-col gap-3 overflow-hidden rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-3.5 text-lumen-on-surface shadow-xl">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 rounded-full bg-lumen-surface-container-highest px-2.5 py-1">
          <span
            className={`h-2 w-2 rounded-full ${
              isPlaying ? 'animate-pulse bg-lumen-primary-container' : 'bg-lumen-outline'
            }`}
          />
          <span className="font-display text-[10px] font-bold uppercase tracking-wider text-lumen-primary">
            {formatPlaybackState(state)}
          </span>
        </div>
        <span className="font-display text-[10px] font-bold uppercase tracking-[0.1em] text-lumen-outline">
          {currentMedia?.type || 'Player'}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-lumen-surface-container-lowest text-lumen-primary">
          <Music2 className="size-6" />
        </div>
        <div className="flex min-w-0 flex-col">
          <h2 className="truncate text-[18px] font-semibold leading-[24px] text-lumen-on-surface">
            {currentMedia?.title || 'Nenhuma mídia carregada'}
          </h2>
          <p className="truncate text-[13px] leading-[18px] text-lumen-on-surface-variant">
            {currentMedia?.artist ||
              (isConnected
                ? 'Aguardando sincronização do desktop'
                : 'Conecte-se ao Lumen Desktop')}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between font-display text-[11px] font-bold tracking-[0.08em]">
          <span className="text-lumen-primary">{formatTime(position)}</span>
          <span className="text-lumen-on-surface-variant">{formatTime(duration)}</span>
        </div>
        <Slider
          value={[position]}
          min={0}
          max={duration > 0 ? duration : 1}
          step={0.5}
          disabled={duration <= 0}
          aria-label="Posição"
          onValueChange={(value) => onSelectPosition(value[0] ?? 0)}
          onValueCommit={(value) => onSeek(value[0] ?? 0)}
        />
        <div className="h-1 w-full overflow-hidden rounded-full bg-lumen-surface-container-highest">
          <div
            className="h-full rounded-full bg-lumen-primary-container"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={onPrevious}
          disabled={!canPlayer}
          aria-label="Faixa anterior"
          className="h-12 rounded-xl bg-lumen-surface-container-low text-lumen-secondary hover:bg-lumen-surface-container-high hover:text-lumen-on-surface disabled:opacity-40"
        >
          <SkipBack className="size-5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onPlayPause}
          disabled={!canPlayer}
          aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
          className="h-12 rounded-xl bg-lumen-primary-container text-lumen-on-primary hover:bg-lumen-primary-fixed-dim disabled:opacity-40"
        >
          {isPlaying ? <Pause className="size-5" /> : <Play className="size-5" />}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onStop}
          disabled={!canPlayer}
          aria-label="Parar"
          className="h-12 rounded-xl bg-lumen-surface-container-low text-lumen-error hover:bg-lumen-error-container disabled:opacity-40"
        >
          <CircleStop className="size-5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onNext}
          disabled={!canPlayer}
          aria-label="Próxima faixa"
          className="h-12 rounded-xl bg-lumen-surface-container-low text-lumen-secondary hover:bg-lumen-surface-container-high hover:text-lumen-on-surface disabled:opacity-40"
        >
          <SkipForward className="size-5" />
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onMute}
          disabled={!canPlayer}
          aria-label={isMuted ? 'Ativar som' : 'Silenciar'}
          className="h-9 w-9 rounded-lg bg-lumen-surface-container-low text-lumen-secondary hover:bg-lumen-surface-container-high hover:text-lumen-on-surface disabled:opacity-40"
        >
          {isMuted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        </Button>
        <Slider
          value={[isMuted ? 0 : volume]}
          min={0}
          max={100}
          step={1}
          disabled={!canPlayer}
          aria-label="Volume"
          onValueChange={(value) => onVolumeChange(value[0] ?? 0)}
          onValueCommit={(value) => onVolumeCommit(value[0] ?? 0)}
          className="flex-1"
        />
        <span className="w-9 text-right font-display text-[11px] font-bold text-lumen-on-surface-variant">
          {Math.round(isMuted ? 0 : volume)}%
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onToggleLoop}
          disabled={!canPlayer}
          aria-label={isLoop ? 'Desativar loop' : 'Ativar loop'}
          className={`h-9 w-9 rounded-lg hover:bg-lumen-surface-container-high disabled:opacity-40 ${
            isLoop
              ? 'bg-lumen-primary-container/20 text-lumen-primary'
              : 'bg-lumen-surface-container-low text-lumen-secondary'
          }`}
        >
          <Repeat className="size-4" />
        </Button>
      </div>
    </Card>
  );
}
