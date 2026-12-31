import { AudioLines, CirclePause, CirclePlay, SkipForward, Volume2, VolumeX } from 'lucide-react';
import type { ClientEvent } from '@/api/lumen-socket';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { usePlayerStore } from '@/stores/usePlayerStore';

export function MiniPlayer({ onSend }: { onSend: (event: ClientEvent) => void }) {
  const {
    currentMedia,
    position,
    duration,
    state,
    volume,
    isMuted,
    togglePlayPause,
    setVolume,
    toggleMute,
  } = usePlayerStore();
  const progress = duration > 0 ? Math.min(100, (position / duration) * 100) : 0;
  const isPlaying = state === 'playing';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[72px] z-30 px-3.5 pb-[env(safe-area-inset-bottom,0px)]">
      <div className="pointer-events-auto flex flex-col gap-1.5 rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container-lowest/90 p-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.5)] backdrop-blur-xl">
        <div className="h-1 w-full overflow-hidden rounded-full bg-lumen-surface-container-highest">
          <div
            className="h-full rounded-full bg-lumen-primary-container"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-lumen-surface-container text-lumen-primary">
              <AudioLines className="size-4" />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-display text-[10px] font-bold uppercase tracking-[0.06em] text-lumen-primary">
                {currentMedia?.title || 'Nenhuma mídia ativa'}
              </span>
              <span className="truncate text-[12px] leading-4 text-lumen-on-surface-variant">
                {currentMedia?.artist || 'Aguardando sincronização'}
              </span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
              onClick={() => {
                onSend({ event: 'play_pause' });
                togglePlayPause();
              }}
              className="h-8 w-8 rounded-lg text-lumen-on-surface hover:bg-lumen-surface-container-high hover:text-lumen-primary"
            >
              {isPlaying ? <CirclePause className="size-5" /> : <CirclePlay className="size-5" />}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Próxima faixa"
              onClick={() => onSend({ event: 'next' })}
              className="h-8 w-8 rounded-lg text-lumen-on-surface-variant hover:bg-lumen-surface-container-high hover:text-lumen-on-surface"
            >
              <SkipForward className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={isMuted ? 'Ativar som' : 'Silenciar'}
              onClick={() => {
                onSend({ event: 'mute' });
                toggleMute();
              }}
              className="h-8 w-8 rounded-lg text-lumen-on-surface-variant hover:bg-lumen-surface-container-high hover:text-lumen-on-surface"
            >
              {isMuted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            </Button>
            <Slider
              value={[isMuted ? 0 : volume]}
              min={0}
              max={100}
              step={1}
              aria-label="Volume"
              onValueChange={(value) => setVolume(value[0] ?? 0)}
              onValueCommit={(value) => onSend({ event: 'set_volume', value: value[0] ?? 0 })}
              className="w-14"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
