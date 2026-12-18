import { createRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { socket } from '@/api/lumen-socket';
import { getDeviceName } from '@/lib/device-name';
import { useQRScanner, type QRScanResult } from '@/hooks/useQRScanner';

import { Route as RootRoute } from './__root';

// Helper to check for local-network permission
async function checkLocalNetworkPermission(): Promise<PermissionState | 'denied'> {
  if (!navigator.permissions) {
    return 'denied';
  }
  
  try {
    const permission = await navigator.permissions.query({ name: 'local-network' } as any);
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
  const { pairedDevices } = useDeviceStore();
  const { auth, error: socketError, connect, send } = useLumenSocket();
  
  // Use socket directly for more control
  const [connectionState, setConnectionState] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');
  
  // Apenas 2 campos: IP:PORTA e Token
  const [ipInput, setIpInput] = useState('');        // Ex: "192.168.250.239:8080"
  const [tokenInput, setTokenInput] = useState('');
  const [localNetworkPermission, setLocalNetworkPermission] = useState<PermissionState | 'denied'>('denied');
  const [connecting, setConnecting] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  const manualConnectRef = useRef(false);
  const autoConnectStartedRef = useRef(false);
  const [autoConnectStatus, setAutoConnectStatus] = useState<'idle' | 'connecting' | 'failed'>('idle');
  const [autoConnectDevice, setAutoConnectDevice] = useState<string | null>(null);
  
  // Debug: show when auth response received
  useEffect(() => {
    if (auth) {
      console.log('Auth response received:', auth);
      setConnectionState('connected');
      // Reset manual connect flag to allow auto-connect on page reload.
      // This is called when auth_ok is received from any connection (manual or auto).
      manualConnectRef.current = false;
    }
  }, [auth]);
  
  // Auto-connect once per page load: try each paired device (most recent first),
  // up to 5 attempts each. auth_fail skips the device immediately (dead/expired token).
  useEffect(() => {
    if (autoConnectStartedRef.current) return;
    if (pairedDevices.length === 0) return;
    autoConnectStartedRef.current = true;

    // waitForAuth registra listeners one-shot próprios. O hook useLumenSocket TAMBÉM
    // escuta auth_ok/auth_fail globalmente (idempotente, via authResolvedRef) para
    // atualizar stores/UI — isso é intencional e não conflita: este listener aqui só
    // resolve a promise do auto-connect.
    const waitForAuth = (timeoutMs = 4000): Promise<'ok' | 'fail' | 'timeout'> =>
      new Promise((resolve) => {
        let done = false;
        let timer: ReturnType<typeof setTimeout>;
        const cleanup = () => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          offOk();
          offFail();
        };
        const offOk = socket.on('auth_ok', () => { cleanup(); resolve('ok'); });
        const offFail = socket.on('auth_fail', () => { cleanup(); resolve('fail'); });
        timer = setTimeout(() => { cleanup(); resolve('timeout'); }, timeoutMs);
      });

    const run = async () => {
      console.log('[AutoConnect] starting with', pairedDevices.length, 'paired device(s)');
      const permission = await checkLocalNetworkPermission();
      setLocalNetworkPermission(permission);
      if (permission === 'denied') {
        manualConnectRef.current = false; // Allow future auto-connect on reload
        setAutoConnectStatus('failed');
        return;
      }

      const sortedDevices = [...pairedDevices].sort(
        (a, b) => (b.lastConnectedAt || 0) - (a.lastConnectedAt || 0)
      );
      const storedToken = localStorage.getItem('lumen-access-token') || '';
      const deviceId = localStorage.getItem('lumen-device-id') || crypto.randomUUID();

      for (const device of sortedDevices) {
        if (manualConnectRef.current) {
          console.log('[AutoConnect] aborted: manual connection started');
          setAutoConnectStatus('idle');
          setAutoConnectDevice(null);
          return;
        }
        setAutoConnectDevice(device.key);
        setAutoConnectStatus('connecting');
        const token = device.accessToken || storedToken;

        for (let attempt = 1; attempt <= 5; attempt++) {
          if (manualConnectRef.current) {
            console.log('[AutoConnect] aborted: manual connection started');
            setAutoConnectStatus('idle');
            setAutoConnectDevice(null);
            return;
          }
          console.log(`[AutoConnect] ${device.key} attempt ${attempt}/5`);
          try {
            await socket.connect(device.host, device.port);
            console.log('[AutoConnect] ws open, sending auth to', device.key);
            socket.send({
              event: 'auth' as const,
              device_id: deviceId,
              access_token: token,
            });
            const result = await waitForAuth(4000);
            if (result === 'ok') {
              console.log(`[AutoConnect] connected to ${device.key}`);
              setAutoConnectStatus('idle');
              setAutoConnectDevice(null);
              manualConnectRef.current = false; // Allow future auto-connect on reload
              return;
            }
            if (result === 'fail') {
              console.log(`[AutoConnect] auth_fail for ${device.key}, skipping device`);
              socket.disconnect();
              manualConnectRef.current = false; // Allow auto-connect to retry other devices on reload
              break;
            }
            console.log(`[AutoConnect] auth timeout for ${device.key}, attempt ${attempt}`);
          } catch (err) {
            console.log(`[AutoConnect] ${device.key} attempt ${attempt} failed:`, err);
          }
          if (attempt < 5) {
            await new Promise((r) => setTimeout(r, 500 * 2 ** (attempt - 1)));
          }
        }
        console.log(`[AutoConnect] giving up on ${device.key}`);
        manualConnectRef.current = false; // Allow future auto-connect on reload
      }

      console.log('[AutoConnect] all paired devices failed');
      setAutoConnectStatus('failed');
      setAutoConnectDevice(null);
      manualConnectRef.current = false; // Allow future auto-connect on reload
    };

    run();
  }, [pairedDevices]);
  
  // QR Scanner hook
  const qrScanner = useQRScanner();
  
  // Handle QR scan result - preenche automaticamente os 2 campos
  useEffect(() => {
    if (qrScanner.result) {
      const data = qrScanner.result as QRScanResult;
      console.log('QR Code scanned:', data);
      // QR code vem com {ip, port, token} -> monta "ip:porta" pro campo IP
      setIpInput(`${data.ip}:${data.port}`);
      setTokenInput(data.token);
      setShowScanner(false);
      qrScanner.stopScanning();
    }
  }, [qrScanner.result]);
  
  // Start/stop scanner when showing it
  useEffect(() => {
    if (showScanner) {
      qrScanner.startScanning();
    } else {
      qrScanner.stopScanning();
    }
  }, [showScanner]);
  
  // Check local network permission on mount
  useEffect(() => {
    const checkPermission = async () => {
      const state = await checkLocalNetworkPermission();
      setLocalNetworkPermission(state);
    };
    checkPermission();
  }, []);
  
  // Extrai host e porta do input "ip:porta"
  const parseHostPort = (input: string): { host: string; port: number } => {
    // Remove protocolo se tiver
    let clean = input.replace(/^wss?:\/\//, '');
    // Split no último ":" para separar host da porta
    const lastColon = clean.lastIndexOf(':');
    if (lastColon === -1) {
      return { host: clean, port: 8080 };
    }
    const host = clean.substring(0, lastColon);
    const portStr = clean.substring(lastColon + 1);
    const port = parseInt(portStr, 10);
    return { host, port: isNaN(port) ? 8080 : port };
  };

  // Handle paste of "IP:PORT/TOKEN" format from Lumen Desktop
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pastedText = e.clipboardData.getData('text').trim();
    console.log('Pasted text:', pastedText);
    
    // Formato do Lumen Desktop: "192.168.1.100:8080/token"
    // Tenta detectar se é esse formato
    const slashIndex = pastedText.lastIndexOf('/');
    if (slashIndex !== -1) {
      const beforeSlash = pastedText.substring(0, slashIndex);  // "192.168.1.100:8080"
      const token = pastedText.substring(slashIndex + 1);       // "token"
      
      // Verifica se tem "ip:porta" antes da barra
      if (beforeSlash.includes(':')) {
        e.preventDefault();
        setIpInput(beforeSlash);
        setTokenInput(token);
        return;
      }
    }
    
    // Se não for o formato IP:PORT/TOKEN, deixa o paste normal acontecer
  };

  const handleConnect = async () => {
    if (!ipInput.trim() || !tokenInput.trim()) return;
    manualConnectRef.current = true;
    
    setConnecting(true);
    setPermissionError(false);
    
    const { host, port } = parseHostPort(ipInput);
    
    // Request local-network permission if needed
    if (localNetworkPermission === 'prompt') {
      try {
        const permission = await navigator.permissions.query({ name: 'local-network' } as any);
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
      await connect(host, port);
      console.log('WebSocket connected, sending auth...');
      
      const deviceId = localStorage.getItem('lumen-device-id') || crypto.randomUUID();
      const deviceName = localStorage.getItem('lumen-device-name') || getDeviceName();
      
      // Store device ID and name
      localStorage.setItem('lumen-device-id', deviceId);
      localStorage.setItem('lumen-device-name', deviceName);
      
      const deviceKey = `${host}:${port}`;
      const pairedDevice = useDeviceStore.getState().pairedDevices.find(d => d.key === deviceKey);
      const isReconnection = pairedDevice && pairedDevice.accessToken === tokenInput;
      
      if (isReconnection) {
        // Reconnection - use auth with stored access_token
        const authMsg = {
          event: 'auth' as const,
          device_id: deviceId,
          access_token: tokenInput, // This is the access_token from paired device
        };
        console.log('Sending auth (reconnection):', authMsg);
        send(authMsg);
      } else {
        // First connection - use register with pairing token
        const registerMsg = {
          event: 'register' as const,
          token: tokenInput, // This is the pairing token from QR/manual
          device_id: deviceId,
          device_name: deviceName,
          device_type: 'pwa' as const,
          os: 'web' as const,
          version: '1.0.0',
        };
        console.log('Sending register (first connection):', registerMsg);
        send(registerMsg);
      }
    } catch (err: any) {
      console.error('Connection failed:', err);
      setPermissionError(true);
    } finally {
      setConnecting(false);
    }
  };
  
  // Função para conectar usando dispositivo pareado (sem atualizar form state)
  const connectPairedDevice = (device: { host: string; port: number; accessToken: string }) => {
    manualConnectRef.current = true;
    // Direct connection - don't update form state
    const { host, port } = { host: device.host, port: device.port };
    const deviceId = localStorage.getItem('lumen-device-id') || crypto.randomUUID();
    const deviceName = localStorage.getItem('lumen-device-name') || getDeviceName();
    const token = device.accessToken || localStorage.getItem('lumen-access-token') || '';
    
    localStorage.setItem('lumen-device-id', deviceId);
    localStorage.setItem('lumen-device-name', deviceName);
    
    connect(host, port).then(() => {
      send({
        event: 'auth' as const,
        device_id: deviceId,
        access_token: token,
      });
    }).catch((err) => {
      console.error('Connection failed:', err);
      setPermissionError(true);
    });
  };
  
  const availableDevices = pairedDevices.filter(d => true);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 pb-24">
      <Card className="w-full max-w-md space-y-6">
        <CardHeader>
          <CardTitle>Lumen PWA Remote</CardTitle>
          <CardDescription>
            Controle remoto para o Lumen Desktop
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {availableDevices.length > 0 && (
            <div className="space-y-2">
              <Label>Dispositivos Pareados</Label>
              <div className="space-y-2">
                {availableDevices.map((device) => (
                  <Button
                    key={device.key}
                    variant="outline"
                    className="w-full justify-between"
                    onClick={() => connectPairedDevice(device)}
                    disabled={connecting}
                  >
                    {device.nickname || device.desktopName}
                    <span className="text-xs text-muted-foreground">{device.host}:{device.port}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => setShowScanner(true)}
              disabled={connecting}
            >
              📷 Escanner QR Code
            </Button>
            
            {/* QR Scanner Modal */}
            {showScanner && (
              <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center">
                <div className="relative w-full max-w-sm">
                  <div
                    id="qr-reader"
                    className="w-full h-64 bg-muted rounded-lg"
                  />
                  {qrScanner.error && (
                    <p className="text-sm text-red-500 mt-2">{qrScanner.error}</p>
                  )}
                  {!qrScanner.scanning && !qrScanner.error && (
                    <p className="text-sm text-muted-foreground mt-2 text-center">
                      Posicione o QR code na área acima
                    </p>
                  )}
                  <Button
                    variant="ghost"
                    className="absolute top-2 right-2"
                    onClick={() => {
                      setShowScanner(false);
                      qrScanner.stopScanning();
                    }}
                  >
                    ✕
                  </Button>
                </div>
              </div>
            )}
            
            <div className="border-dashed rounded-lg p-4 text-center">
              <p className="text-sm text-muted-foreground mb-2">
                Conexão manual:
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleConnect();
                }}
                className="space-y-3"
              >
                <div>
                  <Label htmlFor="ip">IP do Lumen Desktop (com porta)</Label>
                  <Input
                    id="ip"
                    type="text"
                    placeholder="192.168.1.100:8080"
                    value={ipInput}
                    className="mt-1"
                    onChange={(e) => setIpInput(e.target.value)}
                    onPaste={handlePaste}
                    disabled={connecting}
                  />
                </div>
                <div>
                  <Label htmlFor="token">Token de Acesso</Label>
                  <Input
                    id="token"
                    type="text"
                    placeholder="token-aqui"
                    value={tokenInput}
                    className="mt-1"
                    onChange={(e) => setTokenInput(e.target.value)}
                    disabled={connecting}
                  />
                </div>
                <Button type="submit" disabled={connecting} className="w-full">
                  {connecting ? 'Conectando...' : 'Conectar'}
                </Button>
              </form>
            </div>
          </div>
          
          {autoConnectStatus === 'connecting' && autoConnectDevice && (
            <p className="text-xs text-muted-foreground">
              Reconectando automaticamente a {autoConnectDevice}...
            </p>
          )}
          {autoConnectStatus === 'failed' && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              Não foi possível reconectar automaticamente. Conecte-se manualmente ou re-emparelhe via QR Code.
            </p>
          )}
          
          {auth && (
            <div className="bg-green-50 dark:bg-green-902 border border-green-200 dark:border-green-800 rounded-lg p-3 mb-4">
              <p className="text-sm text-green-800 dark:text-green-200 font-medium">
                ✅ Conectado ao Lumen!
              </p>
              <p className="text-xs text-green-600 dark:text-green-400">
                Token validado: {auth.access_token?.substring(0, 16)}...
              </p>
            </div>
          )}
          
          {socketError && (
            <p className="text-sm text-destructive">{socketError}</p>
          )}
          
          {permissionError && (
            <p className="text-sm text-destructive">
              Permissão de rede local negada. Habilite em Configurações do navegador.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}