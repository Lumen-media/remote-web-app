import { useEffect, useRef, useState } from 'react';
import { socket } from '@/api/lumen-socket';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { useDeviceStore } from '@/stores/useDeviceStore';

export type AutoConnectStatus = 'idle' | 'connecting' | 'failed';

export function useAutoConnect() {
  const { pairedDevices } = useDeviceStore();
  const { auth } = useLumenSocket();
  
  const autoConnectStartedRef = useRef(false);
  const manualConnectRef = useRef(false);
  const connectStartedAtRef = useRef<number | null>(null);
  const [autoConnectStatus, setAutoConnectStatus] = useState<AutoConnectStatus>('idle');
  const [autoConnectDevice, setAutoConnectDevice] = useState<string | null>(null);
  const [localNetworkPermission, setLocalNetworkPermission] = useState<PermissionState | 'denied'>(
    'denied'
  );

  useEffect(() => {
    if (autoConnectStartedRef.current) return;
    if (pairedDevices.length === 0) return;
    autoConnectStartedRef.current = true;

    // Check local network permission
    const checkLocalNetworkPermission = async (): Promise<PermissionState | 'denied'> => {
      if (!navigator.permissions) {
        return 'denied';
      }
      try {
        const permission = await navigator.permissions.query({ name: 'local-network' as PermissionName });
        return permission.state;
      } catch {
        return 'denied';
      }
    };

    // Wait for auth response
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
        const offOk = socket.on('auth_ok', () => {
          cleanup();
          resolve('ok');
        });
        const offFail = socket.on('auth_fail', () => {
          cleanup();
          resolve('fail');
        });
        timer = setTimeout(() => {
          cleanup();
          resolve('timeout');
        }, timeoutMs);
      });

    const run = async () => {
      console.log('[AutoConnect] starting with', pairedDevices.length, 'paired device(s)');
      const permission = await checkLocalNetworkPermission();
      setLocalNetworkPermission(permission);
      if (permission === 'denied') {
        manualConnectRef.current = false;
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
            connectStartedAtRef.current = performance.now();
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
              manualConnectRef.current = false;
              return;
            }
            if (result === 'fail') {
              console.log(`[AutoConnect] auth_fail for ${device.key}, skipping device`);
              socket.disconnect();
              manualConnectRef.current = false;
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
        manualConnectRef.current = false;
      }

      console.log('[AutoConnect] all paired devices failed');
      setAutoConnectStatus('failed');
      setAutoConnectDevice(null);
      manualConnectRef.current = false;
    };

    run();
  }, [pairedDevices]);

  useEffect(() => {
    if (auth) {
      console.log('Auth response received:', auth);
      manualConnectRef.current = false;
    }
  }, [auth]);

  const startManualConnect = () => {
    manualConnectRef.current = true;
  };

  return {
    autoConnectStatus,
    autoConnectDevice,
    localNetworkPermission,
    startManualConnect,
  };
}