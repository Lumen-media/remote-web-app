import { Monitor, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { PairedDevice } from '@/stores/useDeviceStore';

interface PairedDevicesSectionProps {
  pairedDevices: PairedDevice[];
  connected: boolean;
  socketHost: string | null;
  socketPort: number | null;
  connecting: boolean;
  onConnectDevice: (device: PairedDevice) => void;
  onRemoveDevice: (key: string) => void;
}

export function PairedDevicesSection({
  pairedDevices,
  connected,
  socketHost,
  socketPort,
  connecting,
  onConnectDevice,
  onRemoveDevice,
}: PairedDevicesSectionProps) {
  return (
    <div className="flex flex-col space-y-2">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Monitor size={16} className="text-lumen-outline" />
          <span className="font-display text-[13px] font-bold uppercase leading-4 tracking-[0.08em] text-lumen-outline">
            Dispositivos & Estações Pareadas
          </span>
        </div>
        <span className="whitespace-nowrap rounded-full bg-lumen-surface-container-highest px-2 py-0.5 text-[10px] font-bold leading-3 tracking-[0.06em] text-lumen-primary-fixed-dim">
          {pairedDevices.length} {pairedDevices.length === 1 ? 'ESTAÇÃO' : 'ESTAÇÕES'}
        </span>
      </div>

      {pairedDevices.length === 0 && (
        <Card className="rounded-xl border border-dashed border-lumen-outline-variant/40 bg-transparent px-3 py-4 text-center text-[12px] leading-[18px] text-lumen-outline shadow-none">
          Nenhuma estação pareada. Escaneie o QR Code do Lumen Desktop para começar.
        </Card>
      )}

      {pairedDevices.map((device) => {
        const isThisConnected =
          connected && socketHost === device.host && socketPort === device.port;
        return (
          <Card
            key={device.key}
            className={`
              flex items-center justify-between gap-2 rounded-xl border p-3.5 text-lumen-on-surface shadow-lg
              ${isThisConnected
                ? 'border-lumen-primary/20 bg-lumen-surface-container-low'
                : 'border-lumen-outline-variant/20 bg-lumen-surface-container-low opacity-85 transition-opacity hover:opacity-100'
              }
            `}
          >
            <div className="flex min-w-0 items-center gap-2 pr-2">
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-lumen-surface-container-high">
                <Monitor
                  size={24}
                  className={isThisConnected ? 'text-lumen-primary' : 'text-lumen-outline'}
                />
                {isThisConnected && (
                  <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-lumen-primary-container shadow-[0_0_6px_rgba(0,211,242,0.8)]" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[16px] font-bold leading-[22px] text-lumen-on-surface">
                    {device.nickname || device.desktopName}
                  </span>
                  <span
                    className={`
                      shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold leading-3 tracking-[0.06em]
                      ${isThisConnected ? 'bg-lumen-primary-container/20 text-lumen-primary-fixed' : 'bg-lumen-surface-container-highest text-lumen-outline'}
                    `}
                  >
                    {isThisConnected ? 'CONECTADO' : 'STANDBY'}
                  </span>
                </div>
                <p className="truncate text-[13px] leading-[18px] text-lumen-on-surface-variant">
                  {device.host}:{device.port}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {!isThisConnected && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onConnectDevice(device)}
                  disabled={connecting}
                  className="h-8 rounded-lg bg-lumen-surface-container-highest px-2.5 font-display text-[11px] font-bold uppercase leading-[14px] text-lumen-primary-fixed hover:bg-lumen-secondary-container hover:text-lumen-primary-fixed disabled:opacity-50"
                >
                  Alternar
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title="Esquecer dispositivo"
                aria-label={`Esquecer ${device.nickname || device.desktopName}`}
                onClick={() => onRemoveDevice(device.key)}
                className="h-8 w-8 rounded-lg bg-lumen-surface-container-highest text-lumen-outline hover:bg-lumen-error-container hover:text-lumen-error"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
