import { Check, LogOut, Monitor, ShieldCheck, WifiOff } from 'lucide-react';
import type { AuthOk } from '@/api/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const PERMISSION_LABELS: Record<string, string> = {
  player: 'Player',
  lyrics: 'Letras',
  bible: 'Bíblia',
  media: 'Mídia',
  streaming: 'Streaming',
  chat: 'Chat',
  presentation: 'Apresentação',
};

interface SessionSettingsCardProps {
  isConnected: boolean;
  auth: AuthOk | null;
  connectedHost: string | null;
  connectedPort: number | null;
  permissionEntries: [string, boolean][];
  onDisconnect: () => void;
  onForgetCurrent: () => void;
}

export function SessionSettingsCard({
  isConnected,
  auth,
  connectedHost,
  connectedPort,
  permissionEntries,
  onDisconnect,
  onForgetCurrent,
}: SessionSettingsCardProps) {
  return (
    <Card className="flex flex-col gap-3 rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-3.5 text-lumen-on-surface shadow-xl">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Monitor className="size-4 text-lumen-primary" />
          <span className="font-display text-[13px] font-bold uppercase tracking-[0.08em] text-lumen-primary-fixed-dim">
            Sessão no Lumen
          </span>
        </div>
        <span
          className={`rounded-full px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-[0.06em] ${
            isConnected
              ? 'bg-lumen-primary-container/20 text-lumen-primary-fixed'
              : 'bg-lumen-surface-container-highest text-lumen-outline'
          }`}
        >
          {isConnected ? 'Conectado' : 'Offline'}
        </span>
      </div>

      {isConnected && auth ? (
        <>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-0.5 rounded-lg bg-lumen-surface-container-lowest p-2.5">
              <span className="font-display text-[10px] font-bold uppercase tracking-[0.06em] text-lumen-outline">
                Desktop
              </span>
              <span className="truncate text-[13px] font-semibold text-lumen-on-surface">
                {auth.desktop_name || 'Lumen Desktop'}
              </span>
            </div>
            <div className="flex flex-col gap-0.5 rounded-lg bg-lumen-surface-container-lowest p-2.5">
              <span className="font-display text-[10px] font-bold uppercase tracking-[0.06em] text-lumen-outline">
                Endereço
              </span>
              <span className="truncate font-display text-[12px] text-lumen-on-surface-variant">
                {connectedHost ? `${connectedHost}:${connectedPort ?? 8080}` : '—'}
              </span>
            </div>
            <div className="col-span-2 flex flex-col gap-0.5 rounded-lg bg-lumen-surface-container-lowest p-2.5">
              <span className="font-display text-[10px] font-bold uppercase tracking-[0.06em] text-lumen-outline">
                Sessão
              </span>
              <span className="truncate font-display text-[12px] text-lumen-on-surface-variant">
                {auth.session_id || '—'}
              </span>
            </div>
          </div>

          {permissionEntries.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="flex items-center gap-1.5 font-display text-[10px] font-bold uppercase tracking-[0.08em] text-lumen-outline">
                <ShieldCheck className="size-3.5" /> Permissões
              </span>
              <div className="flex flex-wrap gap-1.5">
                {permissionEntries.map(([key, value]) => (
                  <span
                    key={key}
                    className={`flex items-center gap-1 rounded-full border px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-[0.06em] ${
                      value
                        ? 'border-lumen-primary/40 bg-lumen-primary-container/15 text-lumen-primary-fixed'
                        : 'border-lumen-outline-variant/30 bg-lumen-surface-container-lowest text-lumen-outline'
                    }`}
                  >
                    {value && <Check className="size-3" />}
                    {PERMISSION_LABELS[key] || key}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <p className="text-[12px] leading-[18px] text-lumen-outline">
          Nenhuma sessão ativa. Conecte-se por QR Code ou IP/token na tela de Conexão.
        </p>
      )}

      <div className="grid grid-cols-2 gap-2 pt-1">
        <Button
          type="button"
          variant="ghost"
          onClick={onDisconnect}
          disabled={!isConnected}
          className="h-11 gap-1.5 rounded-lg bg-lumen-surface-container-highest font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-on-surface hover:bg-lumen-surface-container-high disabled:opacity-40"
        >
          <WifiOff className="size-4" />
          Desconectar
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onForgetCurrent}
          disabled={!isConnected}
          className="h-11 gap-1.5 rounded-lg bg-lumen-surface-container-highest font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-error hover:bg-lumen-error-container disabled:opacity-40"
        >
          <LogOut className="size-4" />
          Esquecer
        </Button>
      </div>
    </Card>
  );
}
