import { createRoute } from '@tanstack/react-router';
import { Route as RootRoute } from '@/app/__root';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { PresentationBackgroundCard } from './components/PresentationBackgroundCard';
import { PresentationHeaderActions } from './components/PresentationHeaderActions';
import { PresentationPreview } from './components/PresentationPreview';
import { PresentationQuickKeys } from './components/PresentationQuickKeys';
import { PresentationTransport } from './components/PresentationTransport';
import { usePresentationControls } from './hooks/usePresentationControls';
import { usePresentationPreview } from './hooks/usePresentationPreview';

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/presentation',
  component: PresentationPage,
});

function PresentationPage() {
  const controls = usePresentationControls();
  const preview = usePresentationPreview();

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-lumen-surface font-sans text-lumen-on-surface">
      <AppHeader
        compact
        connected={controls.isConnected}
        actions={
          <PresentationHeaderActions
            isLocked={controls.isLocked}
            onToggleLock={controls.toggleLock}
            onOpenSettings={controls.openSettings}
          />
        }
      />

      <main
        className="flex min-h-0 w-full flex-1 flex-col justify-between gap-3 overflow-y-auto px-3.5"
        style={{
          paddingTop: 'calc(3.5rem + env(safe-area-inset-top, 0px) + 8px)',
          paddingBottom: 'calc(4.5rem + env(safe-area-inset-bottom, 0px) + 8px)',
        }}
      >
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
      </main>

      <BottomNav active="presentation" />
    </div>
  );
}
