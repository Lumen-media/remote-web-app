import { KeyRound, Monitor, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { PairedDevice } from '@/stores/useDeviceStore';

interface PairedStationsCardProps {
  pairedDevices: PairedDevice[];
  onRemove: (key: string) => void;
}

export function PairedStationsCard({ pairedDevices, onRemove }: PairedStationsCardProps) {
  return (
    <Card className="flex flex-col gap-2 rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-3.5 text-lumen-on-surface shadow-xl">
      <div className="flex items-center gap-2">
        <KeyRound className="size-4 text-lumen-primary" />
        <span className="font-display text-[13px] font-bold uppercase tracking-[0.08em] text-lumen-primary-fixed-dim">
          Estações pareadas
        </span>
        <span className="ml-auto rounded-full bg-lumen-surface-container-highest px-2 py-0.5 font-display text-[10px] font-bold text-lumen-primary-fixed-dim">
          {pairedDevices.length}
        </span>
      </div>

      {pairedDevices.length === 0 && (
        <p className="rounded-xl border border-dashed border-lumen-outline-variant/40 px-3 py-4 text-center text-[12px] leading-[18px] text-lumen-outline">
          Nenhuma estação pareada neste aparelho.
        </p>
      )}

      {pairedDevices.map((device) => (
        <div
          key={device.key}
          className="flex items-center justify-between gap-2 rounded-xl border border-lumen-outline-variant/20 bg-lumen-surface-container-low p-3"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lumen-surface-container-high text-lumen-primary">
              <Monitor className="size-[18px]" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[14px] font-bold leading-[20px] text-lumen-on-surface">
                {device.nickname || device.desktopName}
              </p>
              <p className="truncate font-display text-[11px] text-lumen-on-surface-variant">
                {device.host}:{device.port}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Remover estação"
            aria-label={`Remover ${device.desktopName}`}
            onClick={() => onRemove(device.key)}
            className="h-8 w-8 shrink-0 rounded-lg bg-lumen-surface-container-highest text-lumen-outline hover:bg-lumen-error-container hover:text-lumen-error"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ))}
    </Card>
  );
}
