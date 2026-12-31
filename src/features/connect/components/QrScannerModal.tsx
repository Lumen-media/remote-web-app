import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface QrScannerModalProps {
  scanning: boolean;
  error: string | null;
  onClose: () => void;
}

export function QrScannerModal({ scanning, error, onClose }: QrScannerModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <Card className="relative w-full max-w-sm rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-4 text-lumen-on-surface shadow-2xl">
        <div className="flex items-center justify-between pb-3">
          <span className="font-display text-[13px] font-bold uppercase tracking-[0.08em] text-lumen-on-surface">
            Escanear QR Code
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Fechar scanner"
            onClick={onClose}
            className="h-8 w-8 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
          >
            <X className="size-[18px]" />
          </Button>
        </div>
        <div
          id="qr-reader"
          className="h-64 w-full overflow-hidden rounded-lg bg-lumen-surface-container-lowest"
        />
        {error && <p className="mt-2 text-[12px] leading-[18px] text-lumen-error">{error}</p>}
        {!scanning && !error && (
          <p className="mt-2 text-center text-[12px] leading-[18px] text-lumen-on-surface-variant">
            Posicione o QR code na área acima
          </p>
        )}
      </Card>
    </div>
  );
}
