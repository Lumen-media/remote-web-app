import { useEffect, useRef, useState } from 'react';
import { socket } from '@/api/lumen-socket';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { checkLocalNetworkPermission } from '../lib/local-network';

export type AutoConnectStatus = 'idle' | 'connecting' | 'failed';

const MAX_ATTEMPTS = 5;
const AUTH_TIMEOUT_MS = 4000;

function waitForAuth(timeoutMs = AUTH_TIMEOUT_MS): Promise<'ok' | 'fail' | 'timeout'> {
  return new Promise((resolve) => {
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
}

export function useAutoConnect() {
  const { pairedDevices } = useDeviceStore();
  const { auth } = useLumenSocket();

  const autoConnectStartedRef = useRef(false);
  const manualConnectRef = useRef(false);
  const [autoConnectStatus, setAutoConnectStatus] = useState<AutoConnectStatus>('idle');
  const [autoConnectDevice, setAutoConnectDevice] = useState<string | null>(null);
  const [localNetworkPermission, setLocalNetworkPermission] = useState<PermissionState | 'denied'>(
    'denied'
  );

  useEffect(() => {
    if (autoConnectStartedRef.current) return;
    if (pairedDevices.length === 0) return;
    autoConnectStartedRef.current = true;

    const abortAutoConnect = () => {
      setAutoConnectStatus('idle');
      setAutoConnectDevice(null);
    };

    const run = async () => {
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
          abortAutoConnect();
          return;
        }
        setAutoConnectDevice(device.key);
        setAutoConnectStatus('connecting');
        const token = device.accessToken || storedToken;

        for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
          if (manualConnectRef.current) {
            abortAutoConnect();
            return;
          }
          try {
            await socket.connect(device.host, device.port);
            socket.send({
              event: 'auth' as const,
              device_id: deviceId,
              access_token: token,
            });
            const result = await waitForAuth();
            if (result === 'ok') {
              setAutoConnectStatus('idle');
              setAutoConnectDevice(null);
              manualConnectRef.current = false;
              return;
            }
            if (result === 'fail') {
              socket.disconnect();
              manualConnectRef.current = false;
              break;
            }
          } catch {
            // Retry with backoff below
          }
          if (attempt < MAX_ATTEMPTS) {
            await new Promise((r) => setTimeout(r, 500 * 2 ** (attempt - 1)));
          }
        }
        manualConnectRef.current = false;
      }

      setAutoConnectStatus('failed');
      setAutoConnectDevice(null);
      manualConnectRef.current = false;
    };

    run();
  }, [pairedDevices]);

  useEffect(() => {
    if (auth) {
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
