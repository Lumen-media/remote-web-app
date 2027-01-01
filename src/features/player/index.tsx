import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { HeaderActionsSlot } from '@/components/layout/HeaderActionsSlot';
import { useAppPreviewStream } from '@/hooks/useAppPreviewStream';
import { ROUTES } from '@/lib/routes';
import { LyricsCard } from './components/LyricsCard';
import { NowPlayingCard } from './components/NowPlayingCard';
import { PlayerHeaderActions } from './components/PlayerHeaderActions';
import { StreamPreviewCard } from './components/StreamPreviewCard';
import { usePlayerControls } from './hooks/usePlayerControls';

export function PlayerPage() {
  const navigate = useNavigate();
  const controls = usePlayerControls();
  const {
    videoRef,
    isStreaming,
    isConnecting: isStreamConnecting,
    error: streamError,
    canStream: streamAvailable,
    start: startStream,
    stop: stopStream,
  } = useAppPreviewStream();

  const handleToggleStream = () => {
    if (controls.streamOn) {
      stopStream();
      controls.setStreamOn(false);
      return;
    }
    if (!controls.canStream) {
      toast.error('Sem permissão de streaming');
      return;
    }
    startStream();
    controls.setStreamOn(true);
  };

  return (
    <AppShell showMiniPlayer={false}>
      <HeaderActionsSlot>
        <PlayerHeaderActions
          canPresentation={controls.canPresentation}
          onBack={() => navigate({ to: ROUTES.hub })}
          onOpenSettings={() => navigate({ to: ROUTES.settings })}
          onToggleScreen={controls.handleToggleScreen}
        />
      </HeaderActionsSlot>

      <NowPlayingCard
        currentMedia={controls.currentMedia}
        position={controls.position}
        duration={controls.duration}
        state={controls.state}
        volume={controls.volume}
        isMuted={controls.isMuted}
        isLoop={controls.isLoop}
        isConnected={controls.isConnected}
        canPlayer={controls.canPlayer}
        onPlayPause={controls.handlePlayPause}
        onStop={controls.handleStop}
        onPrevious={controls.handlePrevious}
        onNext={controls.handleNext}
        onSelectPosition={controls.handleSelectPosition}
        onSeek={controls.handleSeek}
        onMute={controls.handleMute}
        onVolumeChange={controls.handleVolumeChange}
        onVolumeCommit={controls.handleVolumeCommit}
        onToggleLoop={controls.handleToggleLoop}
      />

      <StreamPreviewCard
        videoRef={videoRef}
        streamOn={controls.streamOn}
        canStream={controls.canStream}
        streamAvailable={streamAvailable}
        isStreaming={isStreaming}
        isConnecting={isStreamConnecting}
        error={streamError}
        onToggleStream={handleToggleStream}
      />

      <LyricsCard lyric={controls.lyric} />
    </AppShell>
  );
}
