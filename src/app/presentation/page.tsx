import { createRoute, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  LockOpen,
  LogOut,
  Minimize2,
  Music2,
  Pause,
  Play,
  Ratio,
  SkipBack,
  SkipForward,
  Timer,
  Tv,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { useAppPreviewStream } from '@/hooks/useAppPreviewStream';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { formatTime } from '@/lib/format';
import { usePermission } from '@/stores/useConnectionStore';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { usePresentationStore } from '@/stores/usePresentationStore';

import { Route as RootRoute } from '../__root';

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/presentation',
  component: PresentationPage,
});

function PresentationPage() {
  const navigate = useNavigate();
  const { isConnected, send } = useLumenSocket();
  const canPresentation = usePermission('presentation');
  const canPlayer = usePermission('player');
  const {
    currentSlide,
    totalSlides,
    currentDeck,
    isBlackout,
    setBlackout,
    next,
    prev,
    goTo,
  } = usePresentationStore();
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
  const [isLocked, setIsLocked] = useState(false);
  const {
    videoRef,
    isStreaming,
    isConnecting: isStreamConnecting,
    error: streamError,
    canStream,
    start: startStream,
    stop: stopStream,
  } = useAppPreviewStream();

  useEffect(() => {
    if (canStream) {
      startStream();
    }
    return () => stopStream();
  }, [canStream, startStream, stopStream]);

  const isPlaying = state === 'playing';
  const mediaProgress = duration > 0 ? Math.min(100, (position / duration) * 100) : 0;
  const slideProgress =
    totalSlides > 0 ? Math.min(100, ((currentSlide + 1) / totalSlides) * 100) : 0;
  const progress = duration > 0 ? mediaProgress : slideProgress;

  const handlePrev = () => {
    if (isLocked) return;
    if (!canPresentation) {
      toast.error('Sem permissão para controlar a apresentação');
      return;
    }
    send({ event: 'slide_prev' });
    prev();
  };

  const handleNext = () => {
    if (isLocked) return;
    if (!canPresentation) {
      toast.error('Sem permissão para controlar a apresentação');
      return;
    }
    send({ event: 'slide_next' });
    next();
  };

  const handlePlayPause = () => {
    if (isLocked) return;
    if (!canPlayer) {
      toast.error('Sem permissão para controlar o player');
      return;
    }
    send({ event: 'play_pause' });
    togglePlayPause();
  };

  const toggleBlackout = () => {
    if (!canPresentation) {
      toast.error('Sem permissão para controlar a apresentação');
      return;
    }
    const nextValue = !isBlackout;
    send({ event: 'blackout', on: nextValue });
    setBlackout(nextValue);
    toast(nextValue ? 'Blackout ativado' : 'Projeção restaurada');
  };

  const handleHome = () => {
    if (isLocked || totalSlides === 0) return;
    if (!canPresentation) {
      toast.error('Sem permissão para controlar a apresentação');
      return;
    }
    send({ event: 'slide_goto', index: 0 });
    goTo(0);
  };

  const handleEnd = () => {
    if (isLocked || totalSlides === 0) return;
    if (!canPresentation) {
      toast.error('Sem permissão para controlar a apresentação');
      return;
    }
    const lastIndex = totalSlides - 1;
    send({ event: 'slide_goto', index: lastIndex });
    goTo(lastIndex);
  };

  const handlePreviousMedia = () => {
    if (!canPlayer) {
      toast.error('Sem permissão para controlar o player');
      return;
    }
    send({ event: 'previous' });
  };

  const handleNextMedia = () => {
    if (!canPlayer) {
      toast.error('Sem permissão para controlar o player');
      return;
    }
    send({ event: 'next' });
  };

  const remaining = duration > 0 ? Math.max(0, duration - position) : 0;

  const quickKeys = [
    {
      label: 'ESC',
      ariaLabel: 'Apagar tela (blackout)',
      icon: Minimize2,
      onClick: toggleBlackout,
      active: isBlackout,
      danger: false,
    },
    {
      label: 'EXIT',
      ariaLabel: 'Sair do controle de apresentação',
      icon: LogOut,
      onClick: () => navigate({ to: '/hub/page' }),
      active: false,
      danger: true,
    },
    {
      label: 'HOME',
      ariaLabel: 'Primeiro slide',
      icon: SkipBack,
      onClick: handleHome,
      active: false,
      danger: false,
    },
    {
      label: 'END',
      ariaLabel: 'Último slide',
      icon: SkipForward,
      onClick: handleEnd,
      active: false,
      danger: false,
    },
  ];

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-lumen-surface font-sans text-lumen-on-surface">
      <AppHeader
        compact
        connected={isConnected}
        actions={
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Saídas de projeção"
              title="Saídas de projeção"
              onClick={() => toast('Saída ativa: Telão central')}
              className="h-9 w-9 rounded-lg border border-lumen-outline-variant/20 bg-lumen-surface-container text-lumen-on-surface-variant hover:bg-lumen-surface-container-high hover:text-lumen-primary"
            >
              <Tv className="size-[18px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Trava de operador"
              title="Trava de segurança"
              onClick={() => {
                setIsLocked((v) => !v);
                toast(isLocked ? 'Trava liberada' : 'Controles travados');
              }}
              className={`h-9 w-9 rounded-lg border border-lumen-outline-variant/20 bg-lumen-surface-container hover:bg-lumen-surface-container-high ${
                isLocked ? 'text-lumen-error' : 'text-lumen-on-surface-variant hover:text-lumen-primary'
              }`}
            >
              {isLocked ? <Lock className="size-[18px]" /> : <LockOpen className="size-[18px]" />}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Proporção da tela"
              title="Proporção de tela"
              onClick={() => toast('Proporção 16:9 • Prévia local')}
              className="h-9 w-9 rounded-lg border border-lumen-outline-variant/20 bg-lumen-surface-container text-lumen-on-surface-variant hover:bg-lumen-surface-container-high hover:text-lumen-primary"
            >
              <Ratio className="size-[18px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Cronômetro do culto"
              title="Cronômetro do culto"
              onClick={() => toast('Cronômetro disponível no Lumen Desktop')}
              className="h-9 w-9 rounded-lg border border-lumen-outline-variant/20 bg-lumen-surface-container text-lumen-primary hover:bg-lumen-surface-container-high"
            >
              <Timer className="size-[18px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Configurações do dispositivo"
              title="Configurações do dispositivo"
              onClick={() => navigate({ to: '/settings/page' })}
              className="ml-1 h-9 w-9 shrink-0 rounded-full border border-lumen-primary/40 bg-lumen-primary/20 text-lumen-primary hover:bg-lumen-primary/30"
            >
              <User className="size-[18px]" />
            </Button>
          </>
        }
      />

      <main
        className="mx-auto flex w-full max-w-md flex-1 flex-col justify-between gap-3 overflow-hidden px-3.5"
        style={{
          paddingTop: 'calc(3.5rem + env(safe-area-inset-top, 0px) + 8px)',
          paddingBottom: 'calc(4.5rem + env(safe-area-inset-bottom, 0px) + 8px)',
        }}
      >
        <section className="flex shrink-0 flex-col overflow-hidden rounded-2xl border border-lumen-outline-variant/30 bg-lumen-surface-container-low shadow-lg shadow-black/30">
          <div className="flex h-8 items-center justify-between border-b border-lumen-outline-variant/25 bg-lumen-surface-container-lowest/90 px-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                {isConnected && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lumen-primary opacity-75" />
                )}
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    isConnected ? 'bg-lumen-primary' : 'bg-lumen-outline'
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
            <div className="relative flex aspect-video w-full flex-col justify-between overflow-hidden rounded-xl border border-lumen-outline-variant/25 bg-gradient-to-br from-lumen-surface-container-high via-lumen-surface-container to-lumen-surface-dim p-3 select-none">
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
              <div className="relative z-10 flex items-center justify-between text-[10px]">
                <div className="flex items-center gap-1.5">
                  <span className="flex items-center gap-1 rounded border border-lumen-outline-variant/30 bg-lumen-surface-container-lowest/80 px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-wider text-lumen-on-surface backdrop-blur-md">
                    <Tv className="size-3 text-lumen-primary" />
                    {isBlackout ? 'BLACKOUT' : 'LIVE'}
                  </span>
                  <span className="rounded border border-lumen-outline-variant/20 bg-lumen-surface-container-high/70 px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-wider text-lumen-on-surface-variant backdrop-blur-md">
                    {isPlaying ? 'Loop contínuo' : state === 'paused' ? 'Pausado' : 'Parado'}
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
                  onClick={handlePlayPause}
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

        <section className="my-auto flex w-full shrink-0 flex-col justify-center gap-2.5">
          <div className="grid grid-cols-4 gap-2">
            {quickKeys.map((key) => {
              const Icon = key.icon;
              return (
                <Button
                  key={key.label}
                  type="button"
                  variant="ghost"
                  aria-label={key.ariaLabel}
                  onClick={key.onClick}
                  className={`group aspect-square h-auto flex-col gap-1 rounded-xl border border-lumen-outline-variant/25 bg-lumen-surface-container-low p-2 text-lumen-secondary shadow-sm hover:bg-lumen-surface-container ${
                    key.active
                      ? 'border-lumen-error/40 bg-lumen-error-container text-lumen-error'
                      : key.danger
                        ? 'hover:text-lumen-error'
                        : 'hover:text-lumen-primary'
                  }`}
                >
                  <Icon className="size-5" />
                  <span className="font-display text-[10px] font-bold uppercase tracking-wider">
                    {key.label}
                  </span>
                </Button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <Button
              type="button"
              variant="ghost"
              disabled={isLocked}
              onClick={handlePrev}
              className="h-28 flex-col gap-2 rounded-2xl border border-lumen-outline-variant/30 bg-lumen-surface-container-low py-3 text-lumen-secondary shadow-md hover:bg-lumen-surface-container hover:text-lumen-primary disabled:opacity-40"
            >
              <ArrowLeft className="size-7" />
              <span className="font-display text-[11px] font-bold uppercase tracking-wider">
                Anterior
              </span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={isLocked}
              onClick={handlePlayPause}
              className="h-28 flex-col gap-2 rounded-2xl border border-lumen-outline-variant/30 bg-lumen-surface-container-low py-3 text-lumen-primary shadow-md hover:bg-lumen-surface-container disabled:opacity-40"
            >
              <Play className="size-8" />
              <span className="font-display text-[11px] font-bold uppercase tracking-wider">
                Disparar
              </span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={isLocked}
              onClick={handleNext}
              className="h-28 flex-col gap-2 rounded-2xl border border-lumen-primary-fixed bg-lumen-primary-container py-3 text-lumen-surface-container-lowest shadow-lg hover:bg-lumen-primary-fixed-dim disabled:opacity-40"
            >
              <ArrowRight className="size-7" />
              <span className="font-display text-[11px] font-bold uppercase tracking-wider">
                Avançar
              </span>
            </Button>
          </div>
        </section>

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
                onClick={handlePreviousMedia}
                className="h-9 w-9 rounded-xl border border-lumen-outline-variant/20 bg-lumen-surface-container text-lumen-secondary hover:bg-lumen-surface-container-high hover:text-lumen-on-surface"
              >
                <SkipBack className="size-[18px]" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={isPlaying ? 'Pausar mídia' : 'Reproduzir mídia'}
                onClick={handlePlayPause}
                className="h-9 w-10 rounded-xl border border-lumen-primary/30 bg-lumen-surface-container-high text-lumen-primary shadow-sm hover:bg-lumen-surface-container-highest"
              >
                {isPlaying ? <Pause className="size-[18px]" /> : <Play className="size-[18px]" />}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Próxima mídia"
                onClick={handleNextMedia}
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
                onClick={() => {
                  if (!canPlayer) {
                    toast.error('Sem permissão para controlar o player');
                    return;
                  }
                  send({ event: 'mute' });
                  toggleMute();
                }}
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
                onValueChange={(value) => setVolume(value[0] ?? 0)}
                onValueCommit={(value) => {
                  if (!canPlayer) return;
                  send({ event: 'set_volume', value: value[0] ?? 0 });
                }}
                className="w-16"
              />
              <span className="font-display text-[10px] font-bold text-lumen-on-surface-variant">
                {Math.round(isMuted ? 0 : volume)}%
              </span>
            </div>
          </div>
        </Card>
      </main>

      <BottomNav active="presentation" />
    </div>
  );
}
