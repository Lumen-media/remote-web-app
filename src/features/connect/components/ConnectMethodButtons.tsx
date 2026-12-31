import { ArrowRight, ChevronRight, Network, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ConnectMethodButtonsProps {
  connecting: boolean;
  showManual: boolean;
  onOpenScanner: () => void;
  onToggleManual: () => void;
}

export function ConnectMethodButtons({
  connecting,
  showManual,
  onOpenScanner,
  onToggleManual,
}: ConnectMethodButtonsProps) {
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        onClick={onOpenScanner}
        disabled={connecting}
        className="group h-auto w-full justify-between whitespace-normal rounded-xl border border-lumen-primary/40 bg-gradient-to-r from-lumen-primary-container/30 to-lumen-surface-container-high p-4 text-left shadow-lg hover:bg-lumen-primary-container/40 active:scale-[0.99] disabled:opacity-60"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-lumen-primary text-lumen-on-primary shadow-[0_0_12px_rgba(0,211,242,0.6)]">
            <QrCode className="size-7" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[16px] font-bold leading-[22px] text-lumen-on-surface">
                Escanear QR Code
              </span>
              <span className="rounded bg-lumen-primary-container px-1.5 py-0.5 text-[10px] font-bold text-lumen-on-primary">
                RÁPIDO
              </span>
            </div>
            <p className="truncate text-[13px] leading-[18px] text-lumen-on-surface-variant">
              Aponte para o código no Lumen Desktop
            </p>
          </div>
        </div>
        <ArrowRight className="size-6 shrink-0 text-lumen-primary transition-transform group-hover:translate-x-0.5" />
      </Button>

      <Button
        type="button"
        variant="ghost"
        onClick={onToggleManual}
        disabled={connecting}
        className="h-auto w-full justify-between whitespace-normal rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container-high p-3 text-left hover:bg-lumen-surface-container-highest active:scale-[0.99] disabled:opacity-60"
      >
        <div className="flex items-center gap-2.5">
          <Network className="ml-1 size-5 text-lumen-secondary" />
          <span className="text-[13px] font-semibold text-lumen-secondary">
            Inserir PIN ou IP Manualmente
          </span>
        </div>
        <ChevronRight
          className={`size-[18px] text-lumen-outline transition-transform ${showManual ? 'rotate-90' : ''}`}
        />
      </Button>
    </>
  );
}
