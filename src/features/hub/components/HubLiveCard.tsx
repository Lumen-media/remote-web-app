import { MonitorPlay, Presentation, VideoOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface HubLiveCardProps {
  currentSlide: number;
  totalSlides: number;
  currentDeck: string | null;
  isBlackout: boolean;
  isWallpaper: boolean;
  currentMediaTitle: string | null;
  onOpenPresentation: () => void;
  onToggleBlackout: () => void;
}

export function HubLiveCard({
  currentSlide,
  totalSlides,
  currentDeck,
  isBlackout,
  isWallpaper,
  currentMediaTitle,
  onOpenPresentation,
  onToggleBlackout,
}: HubLiveCardProps) {
  return (
    <Card className="flex flex-col gap-3.5 overflow-hidden rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container-low p-3.5 text-lumen-on-surface shadow-xl">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 rounded-full bg-lumen-surface-container-highest px-2.5 py-1">
          <span
            className={`h-2 w-2 rounded-full ${
              isBlackout ? 'bg-lumen-error' : 'animate-pulse bg-lumen-primary-container'
            }`}
          />
          <span className="font-display text-[10px] font-bold uppercase tracking-wider text-lumen-primary">
            {isBlackout ? 'Blackout active' : 'Live • Audience'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <span className="font-display text-[13px] font-bold tracking-[0.08em] text-lumen-primary">
            {totalSlides > 0 ? `SLIDE ${String(currentSlide + 1).padStart(2, '0')}` : 'NO DECK'}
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
              ? 'Screen in blackout'
              : totalSlides > 0
                ? `Slide ${currentSlide + 1} of ${totalSlides}`
                : 'No active presentation'}
          </span>
          <span className="text-[12px] leading-4 text-lumen-on-surface-variant">
            {currentMediaTitle ||
              (isWallpaper ? 'Wallpaper active' : 'Waiting for desktop sync')}
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col p-3">
          <span className="font-display text-[10px] font-bold uppercase tracking-wider text-lumen-primary-fixed-dim">
            Current presentation
          </span>
          <h2 className="truncate text-[20px] font-semibold leading-[26px] text-lumen-on-surface">
            {totalSlides > 0
              ? currentDeck ||
                `Slide ${String(currentSlide + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`
              : 'No deck loaded'}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={onOpenPresentation}
          className="h-12 gap-1.5 rounded-lg bg-lumen-primary-container text-lumen-on-primary-container hover:bg-lumen-primary-fixed-dim"
        >
          <MonitorPlay className="size-5" />
          <span className="truncate text-[14px] font-semibold">Dedicated Control</span>
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onToggleBlackout}
          className={`h-12 gap-1.5 rounded-lg text-[14px] font-semibold hover:bg-lumen-error-container ${
            isBlackout
              ? 'bg-lumen-error-container text-lumen-on-error'
              : 'bg-lumen-surface-container-highest text-lumen-error'
          }`}
        >
          <VideoOff className="size-5" />
          <span className="truncate">{isBlackout ? 'Restore' : 'Blackout'}</span>
        </Button>
      </div>
    </Card>
  );
}
