import { createRoute, useNavigate } from '@tanstack/react-router';
import { Activity, ArrowRight, ChevronRight, Copy, Link2Off, Lock, Monitor, Network, Pencil, QrCode, RefreshCw, Search, ShieldCheck, Smartphone, Trash2, User, Wifi, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { socket } from '@/api/lumen-socket';
import { Route as RootRoute } from '@/app/__root';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { type QRScanResult, useQRScanner } from '@/hooks/useQRScanner';
import { getDeviceName } from '@/lib/device-name';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { useAutoConnect } from './hooks/useAutoConnect';
import { useConnectForm } from './hooks/useConnectForm';

async function checkLocalNetworkPermission(): Promise<PermissionState | 'denied'> {
  if (!navigator.permissions) {
    return 'denied';
  }
  try {
    const permission = await navigator.permissions.query({ name: 'local-network' as PermissionName });
    return permission.state;
  } catch {
    return 'denied';
  }
}

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/',
  component: IndexComponent,
});

function IndexComponent() {
  const navigate = useNavigate();
  const { pairedDevices, removePairedDevice } = useDeviceStore();
  const {
    auth,
    error: socketError,
    isConnected,
    connect,
    send,
    disconnect,
  } = useLumenSocket();

  const {
    ipInput,
    tokenInput,
    setIpInput,
    setTokenInput,
    ipInputRef,
    deviceName,
    parseHostPort,
    handlePaste,
  } = useConnectForm();

  const {
    autoConnectStatus,
    autoConnectDevice,
    localNetworkPermission,
    startManualConnect,
  } = useAutoConnect();

  const [connecting, setConnecting] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);

  const connected = Boolean(auth) && isConnected;
  const qrScanner = useQRScanner();

  const manualConnectRef = useRef(false);
  const connectStartedAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (auth) {
      console.log('Auth response received:', auth);
      manualConnectRef.current = false;
      if (connectStartedAtRef.current !== null) {
        const measured = Math.max(0, Math.round(performance.now() - connectStartedAtRef.current));
        setLatencyMs(measured);
        localStorage.setItem('lumen-latency-ms', String(measured));
        connectStartedAtRef.current = null;
      }
    }
  }, [auth]);

  useEffect(() => {
    if (qrScanner.result) {
      const data = qrScanner.result as QRScanResult;
      console.log('QR Code scanned:', data);
      setIpInput(`${data.ip}:${data.port}`);
      setTokenInput(data.token);
      setShowScanner(false);
      qrScanner.stopScanning();
    }
  }, [qrScanner.result, setIpInput, setTokenInput, qrScanner.stopScanning]);

  useEffect(() => {
    if (showScanner) {
      qrScanner.startScanning();
    } else {
      qrScanner.stopScanning();
    }
  }, [showScanner, qrScanner.startScanning, qrScanner.stopScanning]);

  const handleConnect = async () => {
    if (!ipInput.trim() || !tokenInput.trim()) return;
    manualConnectRef.current = true;
    startManualConnect();

    setConnecting(true);
    setPermissionError(false);

    const { host, port } = parseHostPort(ipInput);

    if (localNetworkPermission === 'prompt') {
      try {
        const permission = await navigator.permissions.query({ name: 'local-network' as PermissionName });
        if (permission.state === 'denied') {
          setPermissionError(true);
          setConnecting(false);
          return;
        }
      } catch {
        // Permission API not available, continue anyway
      }
    }

    try {
      connectStartedAtRef.current = performance.now();
      await connect(host, port);

      const deviceId = localStorage.getItem('lumen-device-id') || crypto.randomUUID();
      const deviceName = localStorage.getItem('lumen-device-name') || getDeviceName();

      localStorage.setItem('lumen-device-id', deviceId);
      localStorage.setItem('lumen-device-name', deviceName);

      const deviceKey = `${host}:${port}`;
      const pairedDevice = pairedDevices.find((d) => d.key === deviceKey);
      const isReconnection = pairedDevice && pairedDevice.accessToken === tokenInput;

      if (isReconnection) {
        const authMsg = {
          event: 'auth' as const,
          device_id: deviceId,
          access_token: tokenInput,
        };
        console.log('Sending auth (reconnection):', authMsg);
        send(authMsg);
      } else {
        const registerMsg = {
          event: 'register' as const,
          token: tokenInput,
          device_id: deviceId,
          device_name: deviceName,
          device_type: 'pwa' as const,
          os: 'web' as const,
          version: '1.0.0',
        };
        console.log('Sending register (first connection):', registerMsg);
        send(registerMsg);
      }
    } catch (_err: unknown) {
      console.error('Connection failed:', _err);
      setPermissionError(true);
    } finally {
      setConnecting(false);
    }
  };

  const connectPairedDevice = (device: { host: string; port: number; accessToken: string }) => {
    manualConnectRef.current = true;
    startManualConnect();
    const deviceId = localStorage.getItem('lumen-device-id') || crypto.randomUUID();
    const deviceName = localStorage.getItem('lumen-device-name') || getDeviceName();
    const token = device.accessToken || localStorage.getItem('lumen-access-token') || '';

    localStorage.setItem('lumen-device-id', deviceId);
    localStorage.setItem('lumen-device-name', deviceName);

    connectStartedAtRef.current = performance.now();
    connect(device.host, device.port)
      .then(() => {
        send({
          event: 'auth' as const,
          device_id: deviceId,
          access_token: token,
        });
      })
      .catch((err) => {
        console.error('Connection failed:', err);
        setPermissionError(true);
      });
  };

  const handleReconnect = () => {
    const sorted = [...pairedDevices].sort(
      (a, b) => (b.lastConnectedAt || 0) - (a.lastConnectedAt || 0)
    );
    const currentKey = connected && socket.host ? `${socket.host}:${socket.port}` : null;
    const target = sorted.find((d) => d.key === currentKey) || sorted[0];
    if (!target) {
      toast('Nenhum dispositivo pareado para reconectar');
      return;
    }
    connectPairedDevice(target);
  };

  const handleDisconnect = () => {
    manualConnectRef.current = false;
    disconnect();
    toast('Desconectado do Lumen');
  };

  const handleNetworkDiagnostics = async () => {
    const state = await checkLocalNetworkPermission();
    const msg = `Rede local: ${state === 'granted' ? 'permitida' : state === 'prompt' ? 'aguardando permissão' : 'negada'}`;
    toast(msg);
  };

  const openManualForm = () => {
    setShowManual(true);
    requestAnimationFrame(() => ipInputRef.current?.focus());
  };

  const lastDevice = [...pairedDevices].sort(
    (a, b) => (b.lastConnectedAt || 0) - (a.lastConnectedAt || 0)
  )[0];
  const hostPort =
    connected && socket.host
      ? `${socket.host}:${socket.port}`
      : lastDevice
        ? `${lastDevice.host}:${lastDevice.port}`
        : '';

  const handleCopyHost = async () => {
    if (!hostPort) return;
    try {
      await navigator.clipboard.writeText(hostPort);
      toast('IP copiado');
    } catch {
      toast('Não foi possível copiar');
    }
  };

  const connectionInfo = (navigator as Navigator & { connection?: { type?: string; effectiveType?: string } }).connection;
  const networkLabel =
    connectionInfo?.type && connectionInfo.type !== 'unknown'
      ? connectionInfo.type
      : connectionInfo?.effectiveType || 'Rede local';

  return (
    <div className="min-h-screen bg-lumen-surface font-sans text-lumen-on-surface">
      <AppHeader
        connected={connected}
        actions={
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Inserir IP e token manualmente"
              title="Inserir IP e token manualmente"
              className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
              onClick={openManualForm}
            >
              <Search className="size-[18px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Diagnóstico de rede"
              title="Diagnóstico de rede"
              className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-primary-fixed-dim hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
              onClick={handleNetworkDiagnostics}
            >
              <Network className="size-[18px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Forçar reconexão do WebSocket"
              title="Forçar reconexão do WebSocket"
              className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
              onClick={handleReconnect}
            >
              <RefreshCw className="size-[18px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Configurações do dispositivo"
              title="Configurações do dispositivo"
              className="ml-0.5 h-9 w-9 shrink-0 rounded-full bg-lumen-primary text-lumen-on-primary hover:bg-lumen-primary/90"
              onClick={() => navigate({ to: '/settings/page' })}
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
        <div className="flex w-full flex-col space-y-3.5 pb-24">
          {/* Device Identity Card */}
          <Card className="flex flex-col space-y-2 rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-3.5 text-lumen-on-surface shadow-xl">
            <div className="flex items-center justify-between">
              <span className="font-display text-[13px] font-bold uppercase leading-4 tracking-[0.08em] text-lumen-outline">
                Identificação no Sistema
              </span>
              <span className="rounded-full bg-lumen-primary-container/20 px-2 py-0.5 text-[10px] font-bold leading-3 tracking-[0.06em] text-lumen-primary-fixed-dim">
                CLIENTE ATIVO
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-lumen-surface-container-lowest p-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lumen-surface-container-high text-lumen-primary">
                  <Smartphone size={20} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-bold leading-[22px] text-lumen-on-surface">
                    {deviceName}
                  </p>
                  <p className="truncate text-[12px] leading-[18px] text-lumen-on-surface-variant">
                    Visível no switcher desktop
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                onClick={() => navigate({ to: '/settings/page' })}
                className="h-8 shrink-0 gap-1 rounded-lg bg-lumen-surface-container-high px-2.5 text-[12px] font-semibold text-lumen-secondary hover:bg-lumen-secondary-container hover:text-lumen-secondary"
                title="Renomear dispositivo"
              >
                <Pencil className="size-[15px]" />
                <span>Editar</span>
              </Button>
            </div>
          </Card>

          {/* Primary Actions: QR Scanner & Manual Pairing */}
          <div className="grid grid-cols-1 gap-2.5">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowScanner(true)}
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
              onClick={() => setShowManual((v) => !v)}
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

            {showManual && (
              <Card className="rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-0 text-lumen-on-surface shadow-xl">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleConnect();
                  }}
                  className="flex flex-col space-y-3 p-3.5"
                >
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="ip"
                      className="font-display text-[11px] font-bold uppercase tracking-[0.08em] text-lumen-outline"
                    >
                      IP do Lumen Desktop (com porta)
                    </Label>
                    <Input
                      ref={ipInputRef}
                      id="ip"
                      type="text"
                      placeholder="192.168.1.100:8080"
                      value={ipInput}
                      onChange={(e) => setIpInput(e.target.value)}
                      onPaste={handlePaste}
                      disabled={connecting}
                      className="h-10 rounded-lg border-lumen-outline-variant/30 bg-lumen-surface-container-lowest px-3 text-[14px] text-lumen-on-surface placeholder:text-lumen-outline focus-visible:border-lumen-primary/60 focus-visible:ring-0 focus-visible:ring-offset-0"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="token"
                      className="font-display text-[11px] font-bold uppercase tracking-[0.08em] text-lumen-outline"
                    >
                      Token de Acesso
                    </Label>
                    <Input
                      id="token"
                      type="text"
                      placeholder="token-aqui"
                      value={tokenInput}
                      onChange={(e) => setTokenInput(e.target.value)}
                      disabled={connecting}
                      className="h-10 rounded-lg border-lumen-outline-variant/30 bg-lumen-surface-container-lowest px-3 text-[14px] text-lumen-on-surface placeholder:text-lumen-outline focus-visible:border-lumen-primary/60 focus-visible:ring-0 focus-visible:ring-offset-0"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={connecting || !ipInput.trim() || !tokenInput.trim()}
                    className="h-11 w-full rounded-lg bg-lumen-primary-container font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-lumen-on-primary hover:bg-lumen-primary-container/90 active:scale-[0.98] disabled:opacity-50"
                  >
                    {connecting ? 'Conectando...' : 'Conectar'}
                  </Button>
                </form>
              </Card>
            )}
          </div>

          {/* Active Connection Status & Telemetry Card */}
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
                      onClick={handleCopyHost}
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
                onClick={handleReconnect}
                disabled={
                  connecting || autoConnectStatus === 'connecting' || pairedDevices.length === 0
                }
                className="h-11 gap-1.5 rounded-lg bg-lumen-surface-container-highest font-display text-[11px] font-semibold uppercase leading-[14px] tracking-[0.1em] text-lumen-on-surface hover:bg-lumen-secondary-container active:scale-[0.98] disabled:opacity-50"
              >
                <RefreshCw className="size-[18px]" /> Reconectar
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={handleDisconnect}
                disabled={!connected}
                className="h-11 gap-1.5 rounded-lg bg-lumen-surface-container-highest font-display text-[11px] font-semibold uppercase leading-[14px] tracking-[0.1em] text-lumen-error hover:bg-lumen-error-container hover:text-lumen-error active:scale-[0.98] disabled:opacity-50"
              >
                <Link2Off className="size-[18px]" /> Desconectar
              </Button>
            </div>
          </Card>

          {autoConnectStatus === 'connecting' && autoConnectDevice && (
            <p className="px-1 text-[12px] leading-[18px] text-lumen-on-surface-variant">
              Reconectando automaticamente a {autoConnectDevice}...
            </p>
          )}

          {autoConnectStatus === 'failed' && (
            <p className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[12px] leading-[18px] text-amber-400">
              Não foi possível reconectar automaticamente. Conecte-se manualmente ou re-emparelhe via QR Code.
            </p>
          )}

          {socketError && (
            <p className="rounded-lg border border-lumen-error/30 bg-lumen-error-container/30 px-3 py-2 text-[12px] leading-[18px] text-lumen-error">
              {socketError}
            </p>
          )}

          {permissionError && (
            <p className="rounded-lg border border-lumen-error/30 bg-lumen-error-container/30 px-3 py-2 text-[12px] leading-[18px] text-lumen-error">
              Permissão de rede local negada. Habilite em Configurações do navegador.
            </p>
          )}

          {/* Known & Paired Devices List */}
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
                connected && socket.host === device.host && socket.port === device.port;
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
                        onClick={() => connectPairedDevice(device)}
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
                      onClick={() => removePairedDevice(device.key)}
                      className="h-8 w-8 rounded-lg bg-lumen-surface-container-highest text-lumen-outline hover:bg-lumen-error-container hover:text-lumen-error"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Session Status Footer */}
          <div className="flex items-center justify-between px-2 pt-1 font-display text-[10px] font-bold leading-3 tracking-[0.06em] text-lumen-outline">
            <span className="flex items-center gap-1">
              <ShieldCheck size={13} /> PAREAMENTO POR TOKEN ÚNICO
            </span>
            <span>SESSÃO: {auth?.session_id ? `#${auth.session_id}` : '—'}</span>
          </div>
        </div>
      </main>

      <BottomNav active="connection" />

      {/* QR Scanner Modal */}
      {showScanner && (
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
                onClick={() => {
                  setShowScanner(false);
                  qrScanner.stopScanning();
                }}
                className="h-8 w-8 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
              >
                <X className="size-[18px]" />
              </Button>
            </div>
            <div
              id="qr-reader"
              className="h-64 w-full overflow-hidden rounded-lg bg-lumen-surface-container-lowest"
            />
            {qrScanner.error && (
              <p className="mt-2 text-[12px] leading-[18px] text-lumen-error">{qrScanner.error}</p>
            )}
            {!qrScanner.scanning && !qrScanner.error && (
              <p className="mt-2 text-center text-[12px] leading-[18px] text-lumen-on-surface-variant">
                Posicione o QR code na área acima
              </p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}