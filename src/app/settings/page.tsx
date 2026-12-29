import { createRoute, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  Check,
  Copy,
  KeyRound,
  LogOut,
  Monitor,
  ShieldCheck,
  Trash2,
  User,
  WifiOff,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { useConnectionStore } from '@/stores/useConnectionStore';
import { useDeviceStore } from '@/stores/useDeviceStore';

import { Route as RootRoute } from '../__root';

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/settings',
  component: SettingsPage,
});

const PERMISSION_LABELS: Record<string, string> = {
  player: 'Player',
  lyrics: 'Letras',
  bible: 'Bíblia',
  media: 'Mídia',
  streaming: 'Streaming',
  chat: 'Chat',
  presentation: 'Apresentação',
};

function SettingsPage() {
  const navigate = useNavigate();
  const { isConnected, auth, disconnect, forgetDevice } = useLumenSocket();
  const connectedHost = useConnectionStore((s) => s.connectedHost);
  const connectedPort = useConnectionStore((s) => s.connectedPort);
  const { pairedDevices, removePairedDevice } = useDeviceStore();

  const [deviceName, setDeviceName] = useState('');
  const [deviceId, setDeviceId] = useState('');

  useEffect(() => {
    setDeviceName(localStorage.getItem('lumen-device-name') || '');
    setDeviceId(localStorage.getItem('lumen-device-id') || '');
  }, []);

  const handleSaveName = () => {
    const name = deviceName.trim();
    if (!name) {
      toast.error('Informe um nome para o dispositivo');
      return;
    }
    localStorage.setItem('lumen-device-name', name);
    toast.success('Nome do dispositivo salvo');
  };

  const handleCopyDeviceId = async () => {
    if (!deviceId) return;
    try {
      await navigator.clipboard.writeText(deviceId);
      toast.success('ID copiado');
    } catch {
      toast.error('Não foi possível copiar');
    }
  };

  const handleDisconnect = () => {
    disconnect();
    toast('Desconectado do Lumen Desktop');
    navigate({ to: '/' });
  };

  const handleForgetCurrent = () => {
    if (!isConnected) {
      toast.error('Conecte-se a uma estação primeiro');
      return;
    }
    const key = connectedHost ? `${connectedHost}:${connectedPort ?? 8080}` : null;
    forgetDevice();
    if (key) removePairedDevice(key);
    localStorage.removeItem('lumen-access-token');
    localStorage.removeItem('lumen-device-id');
    toast('Dispositivo esquecido no desktop');
    disconnect();
    navigate({ to: '/' });
  };

  const handleRemovePaired = (key: string) => {
    removePairedDevice(key);
    toast('Estação removida deste aparelho');
  };

  const permissions = auth?.permissions;
  const permissionEntries = permissions ? Object.entries(permissions) : [];

  return (
    <div className="min-h-screen bg-lumen-surface font-sans text-lumen-on-surface">
      <AppHeader
        connected={isConnected}
        actions={
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Voltar"
              title="Voltar"
              onClick={() => window.history.back()}
              className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
            >
              <ArrowLeft className="size-[18px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Tela de conexão"
              title="Tela de conexão"
              onClick={() => navigate({ to: '/' })}
              className="ml-0.5 h-9 w-9 shrink-0 rounded-full bg-lumen-primary text-lumen-on-primary hover:bg-lumen-primary/90"
            >
              <User className="size-[18px]" />
            </Button>
          </>
        }
      />

      <main
        className="relative flex w-full flex-col px-3.5"
        style={{ paddingTop: 'calc(4rem + env(safe-area-inset-top, 0px))' }}
      >
        <div className="flex w-full flex-col gap-3.5 pb-28">
          {/* Device Identity */}
          <Card className="flex flex-col gap-3 rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-3.5 text-lumen-on-surface shadow-xl">
            <div className="flex items-center gap-2">
              <User className="size-4 text-lumen-primary" />
              <span className="font-display text-[13px] font-bold uppercase tracking-[0.08em] text-lumen-primary-fixed-dim">
                Identificação
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="device-name"
                className="font-display text-[11px] font-bold uppercase tracking-[0.08em] text-lumen-outline"
              >
                Nome do dispositivo
              </Label>
              <Input
                id="device-name"
                type="text"
                placeholder="Ex: Mesa de Som FOH"
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
                className="h-10 rounded-lg border-lumen-outline-variant/30 bg-lumen-surface-container-lowest px-3 text-[14px] text-lumen-on-surface placeholder:text-lumen-outline focus-visible:border-lumen-primary/60 focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-lumen-surface-container-lowest p-2.5">
              <div className="flex min-w-0 flex-col">
                <span className="font-display text-[10px] font-bold uppercase tracking-[0.06em] text-lumen-outline">
                  Device ID
                </span>
                <span className="truncate font-display text-[12px] text-lumen-on-surface-variant">
                  {deviceId || '—'}
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Copiar ID"
                onClick={handleCopyDeviceId}
                className="h-8 w-8 shrink-0 rounded-lg bg-lumen-surface-container-high text-lumen-primary hover:bg-lumen-surface-container-highest"
              >
                <Copy className="size-4" />
              </Button>
            </div>
            <Button
              type="button"
              variant="ghost"
              onClick={handleSaveName}
              className="h-10 rounded-lg bg-lumen-primary-container font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-on-primary hover:bg-lumen-primary-fixed-dim"
            >
              Salvar nome
            </Button>
          </Card>

          {/* Connection / Session */}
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
                onClick={handleDisconnect}
                disabled={!isConnected}
                className="h-11 gap-1.5 rounded-lg bg-lumen-surface-container-highest font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-on-surface hover:bg-lumen-surface-container-high disabled:opacity-40"
              >
                <WifiOff className="size-4" />
                Desconectar
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={handleForgetCurrent}
                disabled={!isConnected}
                className="h-11 gap-1.5 rounded-lg bg-lumen-surface-container-highest font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-error hover:bg-lumen-error-container disabled:opacity-40"
              >
                <LogOut className="size-4" />
                Esquecer
              </Button>
            </div>
          </Card>

          {/* Paired Stations */}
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
                  onClick={() => handleRemovePaired(device.key)}
                  className="h-8 w-8 shrink-0 rounded-lg bg-lumen-surface-container-highest text-lumen-outline hover:bg-lumen-error-container hover:text-lumen-error"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </Card>
        </div>
      </main>

      <BottomNav active="connection" />
    </div>
  );
}
