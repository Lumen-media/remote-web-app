import { useState } from 'react';
import { toast } from 'sonner';
import { socket } from '@/api/lumen-socket';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { cancelAutoConnect } from '@/lib/auto-connect-controller';
import { getDeviceName } from '@/lib/device-name';
import type { LocalNetworkPermission } from '@/stores/useConnectionStore';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { checkLocalNetworkPermission } from '../lib/local-network';

interface UseConnectFlowOptions {
  ipInput: string;
  tokenInput: string;
  parseHostPort: (input: string) => { host: string; port: number };
  localNetworkPermission: LocalNetworkPermission;
}

function getOrCreateDeviceIdentity() {
  const deviceId = localStorage.getItem('lumen-device-id') || crypto.randomUUID();
  const deviceName = localStorage.getItem('lumen-device-name') || getDeviceName();
  localStorage.setItem('lumen-device-id', deviceId);
  localStorage.setItem('lumen-device-name', deviceName);
  return { deviceId, deviceName };
}

function getNetworkLabel(): string {
  const connectionInfo = (
    navigator as Navigator & { connection?: { type?: string; effectiveType?: string } }
  ).connection;
  return connectionInfo?.type && connectionInfo.type !== 'unknown'
    ? connectionInfo.type
    : connectionInfo?.effectiveType || 'Rede local';
}

export function useConnectFlow({
  ipInput,
  tokenInput,
  parseHostPort,
  localNetworkPermission,
}: UseConnectFlowOptions) {
  const { pairedDevices } = useDeviceStore();
  const { auth, error: socketError, isConnected, connect, send, disconnect } = useLumenSocket();

  const [connecting, setConnecting] = useState(false);
  const [permissionError, setPermissionError] = useState(false);

  const connected = Boolean(auth) && isConnected;

  const handleConnect = async () => {
    if (!ipInput.trim() || !tokenInput.trim()) return;

    // Cancel any ongoing auto-connect when starting manual connection
    cancelAutoConnect();

    setConnecting(true);
    setPermissionError(false);

    const { host, port } = parseHostPort(ipInput);

    if (localNetworkPermission === 'prompt') {
      try {
        const permission = await navigator.permissions.query({
          name: 'local-network' as PermissionName,
        });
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
      const { deviceId, deviceName } = getOrCreateDeviceIdentity();

      const deviceKey = `${host}:${port}`;
      const pairedDevice = pairedDevices.find((d) => d.key === deviceKey);
      const isReconnection = pairedDevice && pairedDevice.accessToken === tokenInput;

      if (isReconnection) {
        send({
          event: 'auth' as const,
          device_id: deviceId,
          access_token: tokenInput,
        });
      } else {
        send({
          event: 'register' as const,
          token: tokenInput,
          device_id: deviceId,
          device_name: deviceName,
          device_type: 'pwa' as const,
          os: 'web' as const,
          version: '1.0.0',
        });
      }
    } catch {
      setPermissionError(true);
    } finally {
      setConnecting(false);
    }
  };

  const connectPairedDevice = (device: { host: string; port: number; accessToken: string }) => {
    // Cancel any ongoing auto-connect when connecting a paired device
    cancelAutoConnect();

    const { deviceId } = getOrCreateDeviceIdentity();
    const token = device.accessToken || localStorage.getItem('lumen-access-token') || '';

    connect(device.host, device.port)
      .then(() => {
        send({
          event: 'auth' as const,
          device_id: deviceId,
          access_token: token,
        });
      })
      .catch(() => {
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
    disconnect();
    toast('Desconectado do Lumen');
  };

  const handleNetworkDiagnostics = async () => {
    const state = await checkLocalNetworkPermission();
    const msg = `Rede local: ${state === 'granted' ? 'permitida' : state === 'prompt' ? 'aguardando permissão' : 'negada'}`;
    toast(msg);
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

  return {
    connected,
    auth,
    socketError,
    connecting,
    permissionError,
    hostPort,
    networkLabel: getNetworkLabel(),
    handleConnect,
    connectPairedDevice,
    handleReconnect,
    handleDisconnect,
    handleNetworkDiagnostics,
    handleCopyHost,
  };
}