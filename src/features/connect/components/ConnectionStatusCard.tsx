import { Activity, Copy, Link2Off, Lock, RefreshCw, Wifi } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { AutoConnectStatus } from '@/stores/useConnectionStore';

interface ConnectionStatusCardProps {
  connected: boolean;
  autoConnectStatus: AutoConnectStatus;
  hostPort: string;
  latencyMs: number | null;
  networkLabel: string;
  connecting: boolean;
  pairedDevicesCount: number;
  onCopyHost: () => void;
  onReconnect: () => void;
  onDisconnect: () => void;
}

export function ConnectionStatusCard({
  connected,
  autoConnectStatus,
  hostPort,
  latencyMs,
  networkLabel,
  connecting,
  pairedDevicesCount,
  onCopyHost,
  onReconnect,
  onDisconnect,
}: ConnectionStatusCardProps) {
  return (
    <Card className="flex flex-col space-y-3.5 rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-3.5 text-lumen-on-surface shadow-2xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${connected ? 'animate-pulse bg-lumen-primary-container shadow-[0_0_8px_rgba(0,211,242,0.8)]' : 'bg-lumen-outline'}`}
          />
          <span className="font-display text-[13px] font-bold uppercase leading-4 tracking-[0.08em] text-lumen-primary-fixed-dim">
            {connected ? 'Conectado ao Lumen Desktop' : 'Desconectado'}
          </span>
        </div>
        <span className="rounded bg-lumen-surface-container-highest px-2 py-0.5 text-[10px] font-bold leading-3 tracking-[0.06em] text-lumen-primary-fixed">
          {connected ? 'ESTÁVEL' : autoConnectStatus === 'connecting' ? 'CONECTANDO' : 'OFFLINE'}
        </span>
      </div>

      {connected && (
        <p className="text-[13px] font-semibold leading-[18px] text-lumen-primary-fixed-dim">
          ✅ Conectado ao Lumen!
        </p>
      )}

      {/* Telemetry 2x2 Matrix */}
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col justify-between rounded-lg bg-lumen-surface-container-lowest p-2.5">
          <span className="text-[10px] font-bold leading-3 tracking-[0.06em] text-lumen-outline">
            HOST / IP LOCAL
          </span>
          <div className="mt-1 flex items-center justify-between gap-1">
            <span className="truncate font-display text-[13px] font-bold leading-4 tracking-[0.08em] text-lumen-on-surface">
              {hostPort || '—'}
            </span>
            {hostPort && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title="Copiar IP"
                aria-label="Copiar IP"
                onClick={onCopyHost}
                className="h-6 w-6 rounded text-lumen-outline hover:bg-lumen-surface-container-high hover:text-lumen-primary"
              >
                <Copy className="size-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-lg bg-lumen-surface-container-lowest p-2.5">
          <span className="text-[10px] font-bold leading-3 tracking-[0.06em] text-lumen-outline">
            LATÊNCIA
          </span>
          <div className="mt-1 flex items-center gap-1.5">
            <Activity size={16} className="text-lumen-primary-container" />
            <span className="truncate font-display text-[13px] font-bold leading-4 tracking-[0.08em] text-lumen-primary-fixed-dim">
              {connected && latencyMs !== null ? `${latencyMs}ms` : '—'}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-lg bg-lumen-surface-container-lowest p-2.5">
          <span className="text-[10px] font-bold leading-3 tracking-[0.06em] text-lumen-outline">
            PROTOCOLO
          </span>
          <div className="mt-1 flex items-center gap-1.5">
            <Lock size={16} className="text-lumen-secondary" />
            <span className="truncate font-display text-[13px] font-bold leading-4 tracking-[0.08em] text-lumen-secondary-fixed">
              WS Local
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-lg bg-lumen-surface-container-lowest p-2.5">
          <span className="text-[10px] font-bold leading-3 tracking-[0.06em] text-lumen-outline">
            TOPOLOGIA DE REDE
          </span>
          <div className="mt-1 flex items-center gap-1.5">
            <Wifi size={16} className="text-lumen-tertiary" />
            <span className="truncate font-display text-[13px] font-bold capitalize leading-4 tracking-[0.08em] text-lumen-on-surface">
              {networkLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Connection Action Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <Button
          type="button"
          variant="ghost"
          onClick={onReconnect}
          disabled={connecting || autoConnectStatus === 'connecting' || pairedDevicesCount === 0}
          className="h-11 gap-1.5 rounded-lg bg-lumen-surface-container-highest font-display text-[11px] font-semibold uppercase leading-[14px] tracking-[0.1em] text-lumen-on-surface hover:bg-lumen-secondary-container active:scale-[0.98] disabled:opacity-50"
        >
          <RefreshCw className="size-[18px]" /> Reconectar
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onDisconnect}
          disabled={!connected}
          className="h-11 gap-1.5 rounded-lg bg-lumen-surface-container-highest font-display text-[11px] font-semibold uppercase leading-[14px] tracking-[0.1em] text-lumen-error hover:bg-lumen-error-container hover:text-lumen-error active:scale-[0.98] disabled:opacity-50"
        >
          <Link2Off className="size-[18px]" /> Desconectar
        </Button>
      </div>
    </Card>
  );
}
