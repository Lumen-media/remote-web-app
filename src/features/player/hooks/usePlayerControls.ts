import { useState } from 'react';
import { toast } from 'sonner';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { usePermission } from '@/stores/useConnectionStore';
import { usePlayerStore } from '@/stores/usePlayerStore';

export function usePlayerControls() {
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

  const handleSelectPosition = (value: number) => {
    setPosition(value);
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

  const handleVolumeChange = (value: number) => {
    setVolume(value);
  };

  const handleVolumeCommit = (value: number) => {
    if (!requirePlayer()) return;
    send({ event: 'set_volume', value });
  };

  const handleToggleScreen = () => {
    if (!canPresentation) {
      toast.error('Sem permissão para controlar a tela de apresentação');
      return;
    }
    send({ event: 'toggle_screen' });
  };

  return {
    isConnected,
    canPlayer,
    canStream,
    canPresentation,
    currentMedia,
    position,
    duration,
    state,
    lyric,
    volume,
    isMuted,
    isLoop,
    streamOn,
    setStreamOn,
    handlePlayPause,
    handleStop,
    handlePrevious,
    handleNext,
    handleSelectPosition,
    handleSeek,
    handleToggleLoop,
    handleMute,
    handleVolumeChange,
    handleVolumeCommit,
    handleToggleScreen,
  };
}
