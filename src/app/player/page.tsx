import { createRoute, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  AudioLines,
  Captions,
  CircleStop,
  MonitorUp,
  Music2,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  SkipBack,
  SkipForward,
  SquarePlus,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState } from 'react';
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

import { Route as RootRoute } from '../__root';

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/player',
  component: PlayerPage,
});

function PlayerPage() {
  const navigate = useNavigate();
  const { isConnected, send } = useLumenSocket();
  const canPlayer = usePermission('player');
  const canStream = usePermission('streaming');
  const canPresentation = usePermission('presentation');
  const {
    currentMedia,
    position,
    duration,
    state,
    lyric,
    volume,
    isMuted,
    isLoop,
    setPosition,
    togglePlayPause,
    stop,
    setVolume,
    toggleMute,
    setLoop,
  } = usePlayerStore();
  const [streamOn, setStreamOn] = useState(false);
  const {
    videoRef,
    isStreaming,
    isConnecting: isStreamConnecting,
    error: streamError,
    canStream: streamAvailable,
    start: startStream,
    stop: stopStream,
  } = useAppPreviewStream();

  const isPlaying = state === 'playing';
  const progress = duration > 0 ? Math.min(100, (position / duration) * 100) : 0;

  const requirePlayer = () => {
    if (!canPlayer) {
      toast.error('Sem permissão para controlar o player');
      return false;
    }
    return true;
  };

  const handlePlayPause = () => {
    if (!requirePlayer()) return;
    send({ event: 'play_pause' });
    togglePlayPause();
  };

  const handleStop = () => {
    if (!requirePlayer()) return;
    send({ event: 'stop' });
    stop();
  };

  const handlePrevious = () => {
    if (!requirePlayer()) return;
    send({ event: 'previous' });
  };

  const handleNext = () => {
    if (!requirePlayer()) return;
    send({ event: 'next' });
  };

  const handleSeek = (value: number) => {
    if (!requirePlayer()) return;
    send({ event: 'seek', value });
    setPosition(value);
  };

  const handleToggleLoop = () => {
    if (!requirePlayer()) return;
    const nextValue = !isLoop;
    send({ event: 'set_loop', value: nextValue ? 1 : 0 });
    setLoop(nextValue);
    toast(nextValue ? 'Loop ativado' : 'Loop desativado');
  };

  const handleMute = () => {
    if (!requirePlayer()) return;
    send({ event: 'mute' });
    toggleMute();
  };

  const handleToggleStream = () => {
    if (streamOn) {
      stopStream();
      setStreamOn(false);
      return;
    }
    if (!canStream) {
      toast.error('Sem permissão de streaming');
      return;
    }
    startStream();
    setStreamOn(true);
  };

  const handleToggleScreen = () => {
    if (!canPresentation) {
      toast.error('Sem permissão para controlar a tela de apresentação');
      return;
    }
    send({ event: 'toggle_screen' });
  };

  const stateLabel =
    state === 'playing'
      ? 'Em reprodução'
      : state === 'paused'
        ? 'Pausado'
        : state === 'buffering'
          ? 'Carregando'
          : 'Parado';

  return (
    <div className="min-h-screen bg-lumen-surface font-sans text-lumen-on-surface">
      <AppHeader
        connected={isConnected}
        actions={
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Voltar ao Hub"
              title="Voltar ao Hub"
              onClick={() => navigate({ to: '/hub/page' })}
              className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
            >
              <ArrowLeft className="size-[18px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Configurações do dispositivo"
              title="Configurações do dispositivo"
              onClick={() => navigate({ to: '/settings/page' })}
              className="ml-0.5 h-9 w-9 shrink-0 rounded-full bg-lumen-primary text-lumen-on-primary hover:bg-lumen-primary/90"
            >
              <User className="size-[18px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Alternar tela cheia"
              title="Alternar tela cheia"
              onClick={handleToggleScreen}
              disabled={!canPresentation}
              className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface hover:bg-lumen-surface-container-highest hover:text-lumen-primary disabled:opacity-40"
            >
              <SquarePlus className="size-[18px]" />
            </Button>
          </>
        }
      />

      <main
        className="relative flex w-full flex-col px-3.5"
        style={{ paddingTop: 'calc(4rem + env(safe-area-inset-top, 0px))' }}
      >
        <div className="flex w-full flex-col gap-3.5 pb-28">
          {/* Now Playing Card */}
          <Card className="relative flex flex-col gap-3 overflow-hidden rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-3.5 text-lumen-on-surface shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 rounded-full bg-lumen-surface-container-highest px-2.5 py-1">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isPlaying ? 'animate-pulse bg-lumen-primary-container' : 'bg-lumen-outline'
                  }`}
                />
                <span className="font-display text-[10px] font-bold uppercase tracking-wider text-lumen-primary">
                  {stateLabel}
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
                onValueChange={(value) => setPosition(value[0] ?? 0)}
                onValueCommit={(value) => handleSeek(value[0] ?? 0)}
              />
              <div className="h-1 w-full overflow-hidden rounded-full bg-lumen-surface-container-highest">
                <div
                  className="h-full rounded-full bg-lumen-primary-container"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Transport Controls */}
            <div className="grid grid-cols-4 gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={handlePrevious}
                disabled={!canPlayer}
                aria-label="Faixa anterior"
                className="h-12 rounded-xl bg-lumen-surface-container-low text-lumen-secondary hover:bg-lumen-surface-container-high hover:text-lumen-on-surface disabled:opacity-40"
              >
                <SkipBack className="size-5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={handlePlayPause}
                disabled={!canPlayer}
                aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
                className="h-12 rounded-xl bg-lumen-primary-container text-lumen-on-primary hover:bg-lumen-primary-fixed-dim disabled:opacity-40"
              >
                {isPlaying ? <Pause className="size-5" /> : <Play className="size-5" />}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={handleStop}
                disabled={!canPlayer}
                aria-label="Parar"
                className="h-12 rounded-xl bg-lumen-surface-container-low text-lumen-error hover:bg-lumen-error-container disabled:opacity-40"
              >
                <CircleStop className="size-5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={handleNext}
                disabled={!canPlayer}
                aria-label="Próxima faixa"
                className="h-12 rounded-xl bg-lumen-surface-container-low text-lumen-secondary hover:bg-lumen-surface-container-high hover:text-lumen-on-surface disabled:opacity-40"
              >
                <SkipForward className="size-5" />
              </Button>
            </div>

            {/* Volume + Loop */}
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleMute}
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
                onValueChange={(value) => setVolume(value[0] ?? 0)}
                onValueCommit={(value) => {
                  if (!requirePlayer()) return;
                  send({ event: 'set_volume', value: value[0] ?? 0 });
                }}
                className="flex-1"
              />
              <span className="w-9 text-right font-display text-[11px] font-bold text-lumen-on-surface-variant">
                {Math.round(isMuted ? 0 : volume)}%
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleToggleLoop}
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

          {/* Stream Preview Card */}
          <Card className="flex flex-col gap-3 rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-3.5 text-lumen-on-surface shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MonitorUp className="size-4 text-lumen-primary" />
                <span className="font-display text-[13px] font-bold uppercase tracking-[0.08em] text-lumen-primary-fixed-dim">
                  Prévia do desktop
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                onClick={handleToggleStream}
                disabled={!canStream && !streamOn}
                className={`h-8 gap-1.5 rounded-lg px-2.5 font-display text-[11px] font-bold uppercase tracking-[0.1em] disabled:opacity-40 ${
                  streamOn
                    ? 'bg-lumen-error-container text-lumen-error hover:bg-lumen-surface-container-highest'
                    : 'bg-lumen-surface-container-high text-lumen-on-surface hover:bg-lumen-surface-container-highest hover:text-lumen-primary'
                }`}
              >
                <RefreshCw className={`size-4 ${isStreamConnecting ? 'animate-spin' : ''}`} />
                {streamOn ? 'Parar prévia' : 'Ativar prévia'}
              </Button>
            </div>

            <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border border-lumen-outline-variant/25 bg-lumen-surface-container-lowest">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`absolute inset-0 h-full w-full object-cover ${
                  isStreaming ? 'opacity-100' : 'opacity-0'
                }`}
              />
              {!isStreaming && (
                <div className="flex flex-col items-center gap-1 px-4 text-center">
                  <MonitorUp className="size-6 text-lumen-outline" />
                  <span className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-outline">
                    {!canStream
                      ? 'Streaming sem permissão'
                      : !streamAvailable
                        ? 'Conecte-se para ver a prévia'
                        : streamError
                          ? streamError
                          : isStreamConnecting
                            ? 'Conectando prévia...'
                            : 'Prévia desligada'}
                  </span>
                </div>
              )}
            </div>
          </Card>

          {/* Lyrics Card */}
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
        </div>
      </main>

      <BottomNav active="hub" />
    </div>
  );
}
