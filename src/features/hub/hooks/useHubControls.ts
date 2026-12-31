import { useState } from 'react';
import { toast } from 'sonner';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { usePermission } from '@/stores/useConnectionStore';
import { usePresentationStore } from '@/stores/usePresentationStore';

export function useHubControls() {
  const { isConnected, send } = useLumenSocket();
  const canPresentation = usePermission('presentation');
  const canChat = usePermission('chat');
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
  const [locked, setLocked] = useState(false);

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

  const toggleLock = () => {
    const nextValue = !locked;
    setLocked(nextValue);
    toast(nextValue ? 'Trava master ativada' : 'Trava master liberada');
  };

  const notifyCustomizeUnavailable = () => {
    toast('Personalização de módulos disponível no Lumen Desktop');
  };

  const syncModules = () => {
    if (canChat) {
      send({ event: 'chat_history', limit: 100 });
    }
    toast('Sincronização solicitada');
  };

  return {
    isConnected,
    send,
    locked,
    toggleLock,
    notifyCustomizeUnavailable,
    syncModules,
    presentation: {
      currentSlide,
      totalSlides,
      currentDeck,
      isBlackout,
      isWallpaper,
    },
    actions: {
      toggleBlackout,
      toggleWallpaper,
      handlePrevSlide,
      handleNextSlide,
    },
  };
}
