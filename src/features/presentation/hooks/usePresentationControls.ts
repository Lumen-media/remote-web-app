import { useNavigate } from '@tanstack/react-router';
import { LogOut, type LucideIcon, Minimize2, SkipBack, SkipForward } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { ROUTES } from '@/lib/routes';
import { usePermission } from '@/stores/useConnectionStore';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { usePresentationStore } from '@/stores/usePresentationStore';

export interface QuickKey {
  label: string;
  ariaLabel: string;
  icon: LucideIcon;
  onClick: () => void;
  active: boolean;
  danger: boolean;
}

const PRESENTATION_DENIED = 'Sem permissão para controlar a apresentação';
const PLAYER_DENIED = 'Sem permissão para controlar o player';

/**
 * State, permissions and socket actions for the presenter ("Apresentador") screen.
 */
export function usePresentationControls() {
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

  const isPlaying = state === 'playing';
  const mediaProgress = duration > 0 ? Math.min(100, (position / duration) * 100) : 0;
  const slideProgress =
    totalSlides > 0 ? Math.min(100, ((currentSlide + 1) / totalSlides) * 100) : 0;
  const progress = duration > 0 ? mediaProgress : slideProgress;
  const remaining = duration > 0 ? Math.max(0, duration - position) : 0;

  const handlePrev = () => {
    if (isLocked) return;
    if (!canPresentation) {
      toast.error(PRESENTATION_DENIED);
      return;
    }
    send({ event: 'slide_prev' });
    prev();
  };

  const handleNext = () => {
    if (isLocked) return;
    if (!canPresentation) {
      toast.error(PRESENTATION_DENIED);
      return;
    }
    send({ event: 'slide_next' });
    next();
  };

  const handlePlayPause = () => {
    if (isLocked) return;
    if (!canPlayer) {
      toast.error(PLAYER_DENIED);
      return;
    }
    send({ event: 'play_pause' });
    togglePlayPause();
  };

  const toggleBlackout = () => {
    if (!canPresentation) {
      toast.error(PRESENTATION_DENIED);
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
      toast.error(PRESENTATION_DENIED);
      return;
    }
    send({ event: 'slide_goto', index: 0 });
    goTo(0);
  };

  const handleEnd = () => {
    if (isLocked || totalSlides === 0) return;
    if (!canPresentation) {
      toast.error(PRESENTATION_DENIED);
      return;
    }
    const lastIndex = totalSlides - 1;
    send({ event: 'slide_goto', index: lastIndex });
    goTo(lastIndex);
  };

  const handlePreviousMedia = () => {
    if (!canPlayer) {
      toast.error(PLAYER_DENIED);
      return;
    }
    send({ event: 'previous' });
  };

  const handleNextMedia = () => {
    if (!canPlayer) {
      toast.error(PLAYER_DENIED);
      return;
    }
    send({ event: 'next' });
  };

  const handleToggleMute = () => {
    if (!canPlayer) {
      toast.error(PLAYER_DENIED);
      return;
    }
    send({ event: 'mute' });
    toggleMute();
  };

  const handleVolumeChange = (value: number) => {
    setVolume(value);
  };

  const handleVolumeCommit = (value: number) => {
    if (!canPlayer) return;
    send({ event: 'set_volume', value });
  };

  const toggleLock = () => {
    setIsLocked((value) => !value);
    toast(isLocked ? 'Trava liberada' : 'Controles travados');
  };

  const openSettings = () => navigate({ to: ROUTES.settings });
  const exitToHub = () => navigate({ to: ROUTES.hub });

  const quickKeys: QuickKey[] = [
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
      onClick: exitToHub,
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

  return {
    isConnected,
    isLocked,
    currentSlide,
    totalSlides,
    currentDeck,
    isBlackout,
    isPlaying,
    playbackState: state,
    currentMedia,
    position,
    duration,
    remaining,
    progress,
    volume,
    isMuted,
    quickKeys,
    handlePrev,
    handleNext,
    handlePlayPause,
    handleHome,
    handleEnd,
    handlePreviousMedia,
    handleNextMedia,
    handleToggleMute,
    handleVolumeChange,
    handleVolumeCommit,
    toggleBlackout,
    toggleLock,
    openSettings,
  };
}
