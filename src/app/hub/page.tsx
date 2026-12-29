import { createRoute, useNavigate } from '@tanstack/react-router';
import {
  Cable,
  Clapperboard,
  Image as ImageIcon,
  MessageSquare,
  MonitorPlay,
  Music,
  Presentation,
  RefreshCw,
  Settings2,
  ShieldCheck,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  User,
  VideoOff,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { MiniPlayer } from '@/components/layout/MiniPlayer';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { usePermission } from '@/stores/useConnectionStore';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { usePresentationStore } from '@/stores/usePresentationStore';
import { useQueueStore } from '@/stores/useQueueStore';

import { Route as RootRoute } from '../__root';

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/hub',
  component: HubPage,
});

function HubPage() {
  const navigate = useNavigate();
  const { isConnected, send } = useLumenSocket();
  const canPresentation = usePermission('presentation');
  const canChat = usePermission('chat');
  const { pairedDevices } = useDeviceStore();
  const { currentMedia } = usePlayerStore();
  const {
    currentSlide,
    totalSlides,
    currentDeck,
    isBlackout,
    isWallpaper,
    setBlackout,
    setWallpaper,
    prev,
    next,
  } = usePresentationStore();
  const { items } = useQueueStore();
  const [locked, setLocked] = useState(false);

  const lastDevice = [...pairedDevices].sort(
    (a, b) => (b.lastConnectedAt || 0) - (a.lastConnectedAt || 0)
  )[0];
  const desktopName = lastDevice?.desktopName || 'Lumen Desktop';
  const hostPort = lastDevice ? `${lastDevice.host}:${lastDevice.port}` : 'Sem estação pareada';

  const requirePresentation = () => {
    if (!canPresentation) {
      toast.error('Sem permissão para controlar a apresentação');
      return false;
    }
    return true;
  };

  const toggleBlackout = () => {
    if (!requirePresentation()) return;
    const nextValue = !isBlackout;
    send({ event: 'blackout', on: nextValue });
    setBlackout(nextValue);
    toast(nextValue ? 'Blackout ativado' : 'Projeção restaurada');
  };

  const toggleWallpaper = () => {
    if (!requirePresentation()) return;
    const nextValue = !isWallpaper;
    send({ event: 'wallpaper', on: nextValue });
    setWallpaper(nextValue);
    toast(nextValue ? 'Wallpaper ativado' : 'Wallpaper desativado');
  };

  const handlePrevSlide = () => {
    if (!requirePresentation()) return;
    send({ event: 'slide_prev' });
    prev();
  };

  const handleNextSlide = () => {
    if (!requirePresentation()) return;
    send({ event: 'slide_next' });
    next();
  };

  const triggers = [
    {
      label: 'Blackout',
      icon: VideoOff,
      color: 'text-lumen-on-surface',
      onClick: toggleBlackout,
    },
    {
      label: 'Wallpaper',
      icon: ImageIcon,
      color: 'text-lumen-primary',
      onClick: toggleWallpaper,
    },
    {
      label: 'Anterior',
      icon: SkipBack,
      color: 'text-lumen-primary-fixed',
      onClick: handlePrevSlide,
    },
    {
      label: 'Próximo',
      icon: SkipForward,
      color: 'text-lumen-primary-fixed-dim',
      onClick: handleNextSlide,
    },
  ];

  const modules = [
    {
      title: 'Lyrics & Louvor',
      subtitle: currentMedia?.title || 'Nenhuma faixa sincronizada',
      icon: Music,
      color: 'text-lumen-primary',
      path: '/player/page' as const,
    },
    {
      title: 'PPTX & Slides',
      subtitle: totalSlides > 0 ? `${totalSlides} slides carregados` : 'Nenhum deck carregado',
      icon: Presentation,
      color: 'text-lumen-primary-fixed-dim',
      path: '/presentation/page' as const,
    },
    {
      title: 'Mídia & BGM',
      subtitle: items.length > 0 ? `${items.length} itens na fila` : 'Fila vazia',
      icon: Clapperboard,
      color: 'text-lumen-secondary',
      path: '/queue/page' as const,
    },
    {
      title: 'Chat & Interação',
      subtitle: 'Mensagens e reações',
      icon: MessageSquare,
      color: 'text-lumen-tertiary',
      path: '/chat/page' as const,
    },
    {
      title: 'Conexão & Pareamento',
      subtitle: 'Estações, QR Code e token',
      icon: Cable,
      color: 'text-lumen-primary-fixed',
      path: '/' as const,
    },
    {
      title: 'Ajustes do Dispositivo',
      subtitle: 'Nome do dispositivo',
      icon: Settings2,
      color: 'text-lumen-secondary-fixed',
      path: '/settings/page' as const,
    },
  ];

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
              aria-label="Personalizar módulos"
              title="Personalizar módulos"
              onClick={() => toast('Personalização de módulos disponível no Lumen Desktop')}
              className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface-variant hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
            >
              <SlidersHorizontal className="size-[18px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Trava master de operação"
              title="Trava master de operação"
              onClick={() => {
                setLocked((v) => !v);
                toast(locked ? 'Trava master liberada' : 'Trava master ativada');
              }}
              className={`h-9 w-9 rounded-lg bg-lumen-surface-container-high hover:bg-lumen-surface-container-highest ${
                locked ? 'text-lumen-error' : 'text-lumen-on-surface-variant hover:text-lumen-primary'
              }`}
            >
              <ShieldCheck className="size-[18px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Sincronizar módulos"
              title="Sincronizar módulos"
              onClick={() => {
                if (canChat) {
                  send({ event: 'chat_history', limit: 100 });
                }
                toast('Sincronização solicitada');
              }}
              className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface-variant hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
            >
              <RefreshCw className="size-[18px]" />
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
          </>
        }
      />

      <main
        className="relative flex w-full flex-col px-3.5"
        style={{ paddingTop: 'calc(4rem + env(safe-area-inset-top, 0px))' }}
      >
        <div className="flex w-full flex-col gap-3.5 pb-40">
          {/* Pairing Status & Top Telemetry Strip */}
          <Card className="flex items-center justify-between gap-2 rounded-xl border-lumen-outline-variant/20 bg-lumen-surface-container-low px-3.5 py-2 text-lumen-on-surface shadow-none">
            <div className="flex min-w-0 items-center gap-2">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                {isConnected && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-lumen-primary-container opacity-75" />
                )}
                <span
                  className={`relative h-2.5 w-2.5 rounded-full ${
                    isConnected ? 'bg-lumen-primary-container' : 'bg-lumen-outline'
                  }`}
                />
              </span>
              <div className="flex min-w-0 flex-col">
                <span className="truncate font-display text-[13px] font-bold tracking-[0.08em] text-lumen-on-surface">
                  {desktopName}
                </span>
                <span className="truncate text-[13px] leading-[18px] text-lumen-on-surface-variant">
                  {hostPort}
                </span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="flex items-center gap-1 rounded-full bg-lumen-surface-container-high px-2.5 py-0.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isConnected ? 'bg-lumen-primary-container' : 'bg-lumen-outline'
                  }`}
                />
                <span className="font-display text-[10px] font-bold uppercase tracking-wider text-lumen-primary">
                  {isConnected ? 'Show ativo' : 'Offline'}
                </span>
              </span>
            </div>
          </Card>

          {/* Live State Hero Card */}
          <Card className="flex flex-col gap-3.5 overflow-hidden rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container-low p-3.5 text-lumen-on-surface shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 rounded-full bg-lumen-surface-container-highest px-2.5 py-1">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isBlackout ? 'bg-lumen-error' : 'animate-pulse bg-lumen-primary-container'
                  }`}
                />
                <span className="font-display text-[10px] font-bold uppercase tracking-wider text-lumen-primary">
                  {isBlackout ? 'Blackout ativo' : 'Ao vivo • Plateia'}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-display text-[13px] font-bold tracking-[0.08em] text-lumen-primary">
                  {totalSlides > 0
                    ? `SLIDE ${String(currentSlide + 1).padStart(2, '0')}`
                    : 'SEM DECK'}
                </span>
                {totalSlides > 0 && (
                  <span className="font-display text-[13px] font-bold tracking-[0.08em] text-lumen-outline">
                    / {String(totalSlides).padStart(2, '0')}
                  </span>
                )}
              </div>
            </div>

            <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg bg-lumen-surface-container-lowest shadow-inner">
              <div className="absolute inset-0 bg-gradient-to-br from-lumen-primary-container/15 via-lumen-surface-container to-lumen-surface-container-lowest" />
              <div className="absolute inset-0 bg-gradient-to-t from-lumen-surface-container-lowest/90 via-lumen-surface-container-lowest/20 to-transparent" />
              <div className="relative z-10 flex h-full flex-col items-center justify-center gap-2 px-4 pb-10 text-center">
                {isBlackout ? (
                  <VideoOff className="size-7 text-lumen-error" />
                ) : (
                  <Presentation className="size-7 text-lumen-primary" />
                )}
                <span className="font-display text-[12px] font-bold uppercase tracking-wider text-lumen-on-surface">
                  {isBlackout
                    ? 'Tela em blackout'
                    : totalSlides > 0
                      ? `Slide ${currentSlide + 1} de ${totalSlides}`
                      : 'Sem apresentação ativa'}
                </span>
                <span className="text-[12px] leading-4 text-lumen-on-surface-variant">
                  {currentMedia?.title ||
                    (isWallpaper ? 'Wallpaper ativo' : 'Aguardando sincronização do desktop')}
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col p-3">
                <span className="font-display text-[10px] font-bold uppercase tracking-wider text-lumen-primary-fixed-dim">
                  Apresentação corrente
                </span>
                <h2 className="truncate text-[20px] font-semibold leading-[26px] text-lumen-on-surface">
                  {totalSlides > 0
                    ? currentDeck ||
                      `Slide ${String(currentSlide + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`
                    : 'Nenhum deck carregado'}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => navigate({ to: '/presentation/page' })}
                className="h-12 gap-1.5 rounded-lg bg-lumen-primary-container text-lumen-on-primary-container hover:bg-lumen-primary-fixed-dim"
              >
                <MonitorPlay className="size-5" />
                <span className="truncate text-[14px] font-semibold">Controle Dedicado</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={toggleBlackout}
                className={`h-12 gap-1.5 rounded-lg text-[14px] font-semibold hover:bg-lumen-error-container ${
                  isBlackout
                    ? 'bg-lumen-error-container text-lumen-on-error'
                    : 'bg-lumen-surface-container-highest text-lumen-error'
                }`}
              >
                <VideoOff className="size-5" />
                <span className="truncate">{isBlackout ? 'Restaurar' : 'Blackout'}</span>
              </Button>
            </div>
          </Card>

          {/* Quick Actions Bar */}
          <section className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="font-display text-[10px] font-bold uppercase tracking-wider text-lumen-outline">
                Gatilhos Rápidos de Mesa
              </span>
              <span className="font-display text-[10px] font-bold tracking-[0.06em] text-lumen-primary-fixed-dim">
                {isConnected ? 'Sincronizado' : 'Offline'}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {triggers.map((trigger) => {
                const Icon = trigger.icon;
                return (
                  <Button
                    key={trigger.label}
                    type="button"
                    variant="ghost"
                    onClick={trigger.onClick}
                    className="h-auto min-h-[76px] flex-col gap-1.5 rounded-xl bg-lumen-surface-container p-2 text-center hover:bg-lumen-surface-container-high active:scale-95"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-lumen-surface-container-highest">
                      <Icon className={`size-5 ${trigger.color}`} />
                    </div>
                    <span className="w-full truncate font-display text-[10px] font-semibold uppercase tracking-[0.05em] text-lumen-on-surface">
                      {trigger.label}
                    </span>
                  </Button>
                );
              })}
            </div>
          </section>

          {/* Module Launcher Grid */}
          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-[16px] font-semibold leading-[22px] text-lumen-on-surface">
                Módulos do Sistema
              </h3>
              <span className="font-display text-[13px] font-bold tracking-[0.08em] text-lumen-primary-fixed-dim">
                {modules.length} disponíveis
              </span>
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {modules.map((module) => {
                const Icon = module.icon;
                return (
                  <Card
                    key={module.title}
                    className="flex items-center justify-between gap-2 rounded-xl border-lumen-outline-variant/15 bg-lumen-surface-container-low p-3.5 text-lumen-on-surface shadow-none transition-colors hover:bg-lumen-surface-container"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-lumen-surface-container-high ${module.color}`}
                      >
                        <Icon className="size-6" />
                      </div>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-[16px] font-semibold leading-[22px] text-lumen-on-surface">
                          {module.title}
                        </span>
                        <span className="truncate text-[13px] leading-[18px] text-lumen-on-surface-variant">
                          {module.subtitle}
                        </span>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => navigate({ to: module.path })}
                      className="h-10 shrink-0 rounded-lg bg-lumen-surface-container-highest px-3 font-display text-[13px] font-bold tracking-[0.08em] text-lumen-on-surface hover:text-lumen-primary"
                    >
                      Abrir
                    </Button>
                  </Card>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <MiniPlayer onSend={send} />
      <BottomNav active="hub" />
    </div>
  );
}
