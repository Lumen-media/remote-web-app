import { useRef } from 'react';
import { toast } from 'sonner';
import { socket } from '@/api/lumen-socket';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { getDeviceName } from '@/lib/device-name';
import { useDeviceStore } from '@/stores/useDeviceStore';

export function useConnectActions() {
  const { pairedDevices, removePairedDevice } = useDeviceStore();
  const {
    auth,
    error: socketError,
    isConnected,
    connect,
    send,
    disconnect,
  } = useLumenSocket();

  const manualConnectRef = useRef(false);
  const connectStartedAtRef = useRef<number | null>(null);

  const connected = Boolean(auth) && isConnected;
  const deviceName =
    localStorage.getItem('lumen-device-name') || getDeviceName();

  const parseHostPort = (input: string): { host: string; port: number } => {
    const clean = input.replace(/^wss?:\/\//, '');
    const lastColon = clean.lastIndexOf(':');
    if (lastColon === -1) {
      return { host: clean, port: 8080 };
    }
    const host = clean.substring(0, lastColon);
    const portStr = clean.substring(lastColon + 1);
    const port = parseInt(portStr, 10);
    return { host, port: Number.isNaN(port) ? 8080 : port };
  };

  const handlePaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    setIpInput: (v: string) => void,
    setTokenInput: (v: string) => void
  ) => {
    const pastedText = e.clipboardData.getData('text').trim();
    const slashIndex = pastedText.lastIndexOf('/');
    if (slashIndex !== -1) {
      const beforeSlash = pastedText.substring(0, slashIndex);
      const token = pastedText.substring(slashIndex + 1);
      if (beforeSlash.includes(':')) {
        e.preventDefault();
        setIpInput(beforeSlash);
        setTokenInput(token);
        return;
      }
    }
  };

  const handleConnect = async (
    ipInput: string,
    tokenInput: string,
    setConnecting: (v: boolean) => void,
    setPermissionError: (v: boolean) => void,
    localNetworkPermission: PermissionState
  ) => {
    if (!ipInput.trim() || !tokenInput.trim()) return;
    manualConnectRef.current = true;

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
      connectStartedAtRef.current = performance.now();
      await connect(host, port);

      const deviceId = localStorage.getItem('lumen-device-id') || crypto.randomUUID();
      const deviceName =
        localStorage.getItem('lumen-device-name') || getDeviceName();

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
        send(registerMsg);
      }
    } catch (_err: unknown) {
      setPermissionError(true);
    } finally {
      setConnecting(false);
    }
  };

  const connectPairedDevice = (
    device: { host: string; port: number; accessToken: string },
    _setConnecting: (v: boolean) => void,
    setPermissionError: (v: boolean) => void
  ) => {
    manualConnectRef.current = true;
    const deviceId = localStorage.getItem('lumen-device-id') || crypto.randomUUID();
    const deviceName =
      localStorage.getItem('lumen-device-name') || getDeviceName();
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
      .catch((_err) => {
        setPermissionError(true);
      });
  };

  const handleReconnect = (
    connected: boolean,
    socketHost: string | null | undefined,
    socketPort: number | undefined
  ) => {
    if (!pairedDevices.length) {
      toast('Nenhum dispositivo pareado para reconectar');
      return null;
    }
    const sorted = [...pairedDevices].sort(
      (a, b) => (b.lastConnectedAt || 0) - (a.lastConnectedAt || 0)
    );
    const currentKey = connected && socketHost ? `${socketHost}:${socketPort}` : null;
    return sorted.find((d) => d.key === currentKey) || sorted[0];
  };

  const handleDisconnect = () => {
    manualConnectRef.current = false;
    disconnect();
    toast('Desconectado do Lumen');
  };

  const hostPort =
    connected && socket.host ? `${socket.host}:${socket.port}` : null;

  return {
    connected,
    auth,
    deviceName,
    hostPort,
    socketError,
    pairedDevices,
    removePairedDevice,
    manualConnectRef,
    connectStartedAtRef,
    parseHostPort,
    handlePaste,
    handleConnect,
    connectPairedDevice,
    handleReconnect,
    handleDisconnect,
  };
}