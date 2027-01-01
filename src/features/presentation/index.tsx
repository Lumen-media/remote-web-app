import { AppShell } from '@/components/layout/AppShell';
import { HeaderActionsSlot } from '@/components/layout/HeaderActionsSlot';
import { PresentationBackgroundCard } from './components/PresentationBackgroundCard';
import { PresentationHeaderActions } from './components/PresentationHeaderActions';
import { PresentationPreview } from './components/PresentationPreview';
import { PresentationQuickKeys } from './components/PresentationQuickKeys';
import { PresentationTransport } from './components/PresentationTransport';
import { usePresentationControls } from './hooks/usePresentationControls';
import { usePresentationPreview } from './hooks/usePresentationPreview';


export function PresentationPage() {
  const controls = usePresentationControls();
  const preview = usePresentationPreview();

  return (
    <AppShell
      scroll="page"
      showMiniPlayer={false}
    >
      <HeaderActionsSlot>
        <PresentationHeaderActions
          isLocked={controls.isLocked}
          onToggleLock={controls.toggleLock}
          onOpenSettings={controls.openSettings}
        />
      </HeaderActionsSlot>

      <PresentationPreview
        connected={controls.isConnected}
        canStream={preview.canStream}
        videoRef={preview.videoRef}
        isStreaming={preview.isStreaming}
        isStreamConnecting={preview.isConnecting}
        streamError={preview.error}
        isBlackout={controls.isBlackout}
        isPlaying={controls.isPlaying}
        playbackState={controls.playbackState}
        isLocked={controls.isLocked}
        currentMedia={controls.currentMedia}
        currentDeck={controls.currentDeck}
        currentSlide={controls.currentSlide}
        totalSlides={controls.totalSlides}
        position={controls.position}
        duration={controls.duration}
        remaining={controls.remaining}
        progress={controls.progress}
        onPlayPause={controls.handlePlayPause}
      />

      <section className="my-auto flex w-full shrink-0 flex-col justify-center gap-2.5">
        <PresentationQuickKeys quickKeys={controls.quickKeys} />
        <PresentationTransport
          isLocked={controls.isLocked}
          onPrev={controls.handlePrev}
          onPlayPause={controls.handlePlayPause}
          onNext={controls.handleNext}
        />
      </section>

      <PresentationBackgroundCard
        currentMedia={controls.currentMedia}
        isPlaying={controls.isPlaying}
        isMuted={controls.isMuted}
        volume={controls.volume}
        position={controls.position}
        duration={controls.duration}
        onPreviousMedia={controls.handlePreviousMedia}
        onPlayPause={controls.handlePlayPause}
        onNextMedia={controls.handleNextMedia}
        onToggleMute={controls.handleToggleMute}
        onVolumeChange={controls.handleVolumeChange}
        onVolumeCommit={controls.handleVolumeCommit}
      />
    </AppShell>
  );
}
