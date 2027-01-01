import { useNavigate } from '@tanstack/react-router';
import { Image as ImageIcon, SkipBack, SkipForward, VideoOff } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { HeaderActionsSlot } from '@/components/layout/HeaderActionsSlot';
import { ROUTES } from '@/lib/routes';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { HubHeaderActions } from './components/HubHeaderActions';
import { HubLiveCard } from './components/HubLiveCard';
import { HubModulesGrid } from './components/HubModulesGrid';
import { HubQuickActions, type HubTrigger } from './components/HubQuickActions';
import { HubStatusStrip } from './components/HubStatusStrip';
import { useHubControls } from './hooks/useHubControls';
import { useHubModules } from './hooks/useHubModules';

export function HubPage() {
  const navigate = useNavigate();
  const { pairedDevices } = useDeviceStore();
  const { currentMedia } = usePlayerStore();
  const modules = useHubModules();
  const {
    isConnected,
    send,
    locked,
    toggleLock,
    notifyCustomizeUnavailable,
    syncModules,
    presentation,
    actions,
  } = useHubControls();

  const lastDevice = [...pairedDevices].sort(
    (a, b) => (b.lastConnectedAt || 0) - (a.lastConnectedAt || 0)
  )[0];
  const desktopName = lastDevice?.desktopName || 'Lumen Desktop';
  const hostPort = lastDevice ? `${lastDevice.host}:${lastDevice.port}` : 'Sem estação pareada';

  const triggers: HubTrigger[] = [
    {
      label: 'Blackout',
      icon: VideoOff,
      color: 'text-lumen-on-surface',
      onClick: actions.toggleBlackout,
    },
    {
      label: 'Wallpaper',
      icon: ImageIcon,
      color: 'text-lumen-primary',
      onClick: actions.toggleWallpaper,
    },
    {
      label: 'Anterior',
      icon: SkipBack,
      color: 'text-lumen-primary-fixed',
      onClick: actions.handlePrevSlide,
    },
    {
      label: 'Próximo',
      icon: SkipForward,
      color: 'text-lumen-primary-fixed-dim',
      onClick: actions.handleNextSlide,
    },
  ];

  return (
    <AppShell onSend={send}>
      <HeaderActionsSlot>
        <HubHeaderActions
          locked={locked}
          onCustomize={notifyCustomizeUnavailable}
          onToggleLock={toggleLock}
          onSync={syncModules}
          onOpenSettings={() => navigate({ to: ROUTES.settings })}
        />
      </HeaderActionsSlot>

      <HubStatusStrip
        isConnected={isConnected}
        desktopName={desktopName}
        hostPort={hostPort}
      />

      <HubLiveCard
        currentSlide={presentation.currentSlide}
        totalSlides={presentation.totalSlides}
        currentDeck={presentation.currentDeck}
        isBlackout={presentation.isBlackout}
        isWallpaper={presentation.isWallpaper}
        currentMediaTitle={currentMedia?.title ?? null}
        onOpenPresentation={() => navigate({ to: ROUTES.presentation })}
        onToggleBlackout={actions.toggleBlackout}
      />

      <HubQuickActions isConnected={isConnected} triggers={triggers} />

      <HubModulesGrid modules={modules} onOpenModule={(path) => navigate({ to: path })} />
    </AppShell>
  );
}
