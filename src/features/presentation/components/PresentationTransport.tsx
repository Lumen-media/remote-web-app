import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PresentationTransportProps {
  isLocked: boolean;
  onPrev: () => void;
  onPlayPause: () => void;
  onNext: () => void;
}

export function PresentationTransport({
  isLocked,
  onPrev,
  onPlayPause,
  onNext,
}: PresentationTransportProps) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      <Button
        type="button"
        variant="ghost"
        disabled={isLocked}
        onClick={onPrev}
        className="group h-32 flex-col gap-2 rounded-2xl border border-lumen-outline-variant/30 bg-lumen-surface-container-low py-3 text-lumen-secondary shadow-md transition-all hover:bg-lumen-surface-container hover:text-lumen-primary active:scale-95 disabled:opacity-40"
      >
        <ArrowLeft className="size-8" />
        <span className="font-display text-[11px] font-bold uppercase tracking-wider">
          Anterior
        </span>
      </Button>
      <Button
        type="button"
        variant="ghost"
        disabled={isLocked}
        onClick={onPlayPause}
        className="group h-32 flex-col gap-2 rounded-2xl border border-lumen-outline-variant/30 bg-lumen-surface-container-low py-3 text-lumen-primary shadow-md transition-all hover:bg-lumen-surface-container active:scale-95 disabled:opacity-40"
      >
        <Play className="size-9" />
        <span className="font-display text-[11px] font-bold uppercase tracking-wider">
          Disparar
        </span>
      </Button>
      <Button
        type="button"
        variant="ghost"
        disabled={isLocked}
        onClick={onNext}
        className="h-32 flex-col gap-2 rounded-2xl border border-lumen-primary-fixed bg-lumen-primary-container py-3 text-lumen-surface-container-lowest shadow-lg shadow-lumen-primary-container/20 transition-all hover:bg-lumen-primary-fixed-dim active:scale-95 disabled:opacity-40"
      >
        <ArrowRight className="size-8" />
        <span className="font-display text-[11px] font-bold uppercase tracking-wider">
          Avançar
        </span>
      </Button>
    </div>
  );
}
