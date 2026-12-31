import { Pause, Play, Tv } from 'lucide-react';
import type { RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { formatTime } from '@/lib/format';
import type { PlayerState } from '@/stores/usePlayerStore';

interface PresentationPreviewProps {
  connected: boolean;
  canStream: boolean;
  videoRef: RefObject<HTMLVideoElement | null>;
  isStreaming: boolean;
  isStreamConnecting: boolean;
  streamError: string | null;
  isBlackout: boolean;
  isPlaying: boolean;
  playbackState: PlayerState['state'];
  isLocked: boolean;
  currentMedia: PlayerState['currentMedia'];
  currentDeck: string | null;
  currentSlide: number;
  totalSlides: number;
  position: number;
  duration: number;
  remaining: number;
  progress: number;
  onPlayPause: () => void;
}

export function PresentationPreview({
  connected,
  canStream,
  videoRef,
  isStreaming,
  isStreamConnecting,
  streamError,
  isBlackout,
  isPlaying,
  playbackState,
  isLocked,
  currentMedia,
  currentDeck,
  currentSlide,
  totalSlides,
  position,
  duration,
  remaining,
  progress,
  onPlayPause,
}: PresentationPreviewProps) {
  return (
    <section className="flex shrink-0 flex-col overflow-hidden rounded-2xl border border-lumen-outline-variant/30 bg-lumen-surface-container-low shadow-lg shadow-black/30">
      <div className="flex h-8 items-center justify-between border-b border-lumen-outline-variant/25 bg-lumen-surface-container-lowest/90 px-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            {connected && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lumen-primary opacity-75" />
            )}
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${
                connected ? 'bg-lumen-primary' : 'bg-lumen-outline'
              }`}
            />
          </span>
          <span className="font-display text-[10px] font-bold uppercase tracking-wider text-lumen-primary">
            Apresentação • Telão 1
          </span>
        </div>
        <span className="font-display text-[11px] font-bold tracking-wider text-lumen-on-surface">
          {totalSlides > 0
            ? `SLIDE ${String(currentSlide + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`
            : 'SEM DECK'}
        </span>
        <span className="flex items-center gap-1 rounded-full border border-lumen-outline-variant/30 bg-lumen-surface-container-high px-2 py-0.5 font-display text-[10px] font-medium text-lumen-secondary">
          <Tv className="size-3 text-lumen-primary" />
          Telão 1
        </span>
      </div>

      <div className="bg-lumen-surface-container-lowest p-2.5">
        <div className="relative flex aspect-video max-h-[38dvh] w-full flex-col justify-between overflow-hidden rounded-xl border border-lumen-outline-variant/25 bg-gradient-to-br from-lumen-surface-container-high via-lumen-surface-container to-lumen-surface-dim p-3 shadow-inner select-none">
          {canStream && (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 h-full w-full object-cover transition-opacity ${
                isStreaming ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-lumen-surface-dim/90 via-transparent to-lumen-surface-container-lowest/95" />
          <div className="relative z-10 flex items-center justify-between text-[10px]">
            <div className="flex items-center gap-1.5">
              <span className="flex items-center gap-1 rounded border border-lumen-outline-variant/30 bg-lumen-surface-container-lowest/80 px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-wider text-lumen-on-surface backdrop-blur-md">
                <Tv className="size-3 text-lumen-primary" />
                {isBlackout ? 'BLACKOUT' : 'LIVE'}
              </span>
              <span className="rounded border border-lumen-outline-variant/20 bg-lumen-surface-container-high/70 px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-wider text-lumen-on-surface-variant backdrop-blur-md">
                {isPlaying ? 'Loop contínuo' : playbackState === 'paused' ? 'Pausado' : 'Parado'}
              </span>
            </div>
            <span className="rounded border border-lumen-outline-variant/20 bg-lumen-surface-container-lowest/70 px-2 py-0.5 font-display text-[10px] font-semibold text-lumen-on-surface-variant backdrop-blur-md">
              PROJ-01
            </span>
          </div>

          <div className="relative z-10 my-auto flex flex-col items-center justify-center text-center">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={isPlaying ? 'Pausar mídia' : 'Reproduzir mídia'}
              disabled={isLocked}
              onClick={onPlayPause}
              className="h-11 w-11 rounded-full border border-lumen-primary/40 bg-lumen-surface-container-lowest/60 text-lumen-primary backdrop-blur-md hover:bg-lumen-surface-container-high disabled:opacity-40"
            >
              {isPlaying ? <Pause className="size-5" /> : <Play className="size-5" />}
            </Button>
            <h3 className="mt-2 line-clamp-1 text-[13px] font-semibold tracking-wide text-lumen-on-surface drop-shadow-md">
              {currentMedia?.title ||
                currentDeck ||
                (totalSlides > 0
                  ? `Slide ${String(currentSlide + 1).padStart(2, '0')}`
                  : 'Nenhuma mídia em reprodução')}
            </h3>
            <span className="line-clamp-1 font-display text-[10px] text-lumen-on-surface-variant/80 drop-shadow-sm">
              {currentMedia?.artist ||
                (isBlackout ? 'Projeção em blackout' : 'Aguardando sincronização do desktop')}
            </span>
            {canStream && !isStreaming && (
              <span className="mt-1 font-display text-[10px] text-lumen-primary-fixed-dim/80 drop-shadow-sm">
                {streamError ||
                  (isStreamConnecting ? 'Conectando prévia...' : 'Aguardando prévia do desktop')}
              </span>
            )}
          </div>

          <div className="relative z-10 flex flex-col gap-1.5">
            <div className="flex items-center justify-between font-display text-[10px] tracking-[0.08em]">
              <span className="font-bold text-lumen-primary">{formatTime(position)}</span>
              <span className="text-lumen-secondary/80">
                {duration > 0
                  ? `-${formatTime(remaining)} (Total ${formatTime(duration)})`
                  : `${totalSlides > 0 ? `${currentSlide + 1} de ${totalSlides} slides` : 'Sem duração'}`}
              </span>
            </div>
            <div className="flex h-1.5 w-full items-center overflow-hidden rounded-full border border-lumen-outline-variant/20 bg-lumen-surface-container-highest/80 backdrop-blur-sm">
              <div
                className="h-full rounded-full bg-lumen-primary shadow-[0_0_8px_#00d3f2]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between border-t border-lumen-outline-variant/15 pt-1 font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-lumen-on-surface-variant/80">
              <span className="flex items-center gap-1">
                <Tv className="size-3 text-lumen-primary" />
                Telão Central
              </span>
              <span className="text-lumen-secondary/90">Saída: Lumen Desktop</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
