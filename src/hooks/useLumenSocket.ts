import { useEffect, useRef, useState } from 'react';
import { socket } from '@/api/lumen-socket';
import type { PlayerSync, PlayerTick, QueueSync, PresentationSync, AuthOk, AuthFail, DeviceUpdated, PermissionDenied } from '@/api/types';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { useQueueStore } from '@/stores/useQueueStore';
import { usePresentationStore } from '@/stores/usePresentationStore';
import { useChatStore } from '@/stores/useChatStore';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { getDeviceName } from '@/lib/device-name';

export function useLumenSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const [auth, setAuth] = useState<AuthOk | null>(null);
  const [deviceInfo, setDeviceInfo] = useState<DeviceUpdated | null>(null);
  const [error, setError] = useState<string | null>(null);
  const maxReconnectAttempts = 3;
  const authResolvedRef = useRef(false);

  useEffect(() => {
    // Setup event handlers
    const handleAuthOk = (payload: AuthOk) => {
      if (authResolvedRef.current) return;
      authResolvedRef.current = true;
      
      console.log('Auth OK received:', payload);
      setAuth(payload);
      setIsConnected(true);
      setError(null);
      
      // Update the paired device with the new access_token (in case it was refreshed)
      const deviceId = localStorage.getItem('lumen-device-id');
      const deviceName = localStorage.getItem('lumen-device-name');
      const host = socket.host;
      const port = socket.port;
      
      if (deviceId && host && port) {
        const deviceKey = `${host}:${port}`;
        const existingDevices = useDeviceStore.getState().pairedDevices;
        const existingIndex = existingDevices.findIndex((d) => d.key === deviceKey);
        const existing = existingIndex >= 0 ? existingDevices[existingIndex] : undefined;
        
        const deviceData = {
          key: deviceKey,
          desktopName: payload.desktop_name || 'Lumen Desktop',
          deviceName: deviceName || getDeviceName(),
          host,
          port,
          deviceId,
          accessToken: payload.access_token || existing?.accessToken || '',
          lastConnectedAt: Date.now(),
        };
        
        if (existingIndex >= 0) {
          const newDevices = [...existingDevices];
          newDevices[existingIndex] = deviceData;
          useDeviceStore.getState().addPairedDevice(deviceData);
        } else {
          useDeviceStore.getState().addPairedDevice(deviceData);
        }
      }
      
      // Store access_token for future reconnections
      if (payload.access_token) {
        localStorage.setItem('lumen-access-token', payload.access_token);
      }
      
      // Request sync after successful auth
      socket.send({ event: 'sync_request' });
    };

    const handleAuthFail = (payload: AuthFail) => {
      console.log('Auth failed:', payload.reason);
      authResolvedRef.current = false;
      setError(`Autenticação falhou: ${payload.reason}`);
      setIsConnected(false);
    };

    const unregisterAuthOk = socket.on('auth_ok', handleAuthOk);
    const unregisterAuthFail = socket.on('auth_fail', handleAuthFail);

    const unregisterDeviceUpdated = socket.on('device_updated', (payload) => {
      setDeviceInfo(payload as DeviceUpdated);
    });

    const unregisterPermissionDenied = socket.on('permission_denied', (payload: PermissionDenied) => {
      setError(`Permissão negada: ${payload.family}`);
    });

    const unregisterPlayerSync = socket.on('player_sync', (payload: PlayerSync) => {
      usePlayerStore.getState().applySync(payload);
    });

    const unregisterPlayerTick = socket.on('player_tick', (payload: PlayerTick) => {
      usePlayerStore.getState().applyTick(payload);
    });

    const unregisterQueueSync = socket.on('queue_sync', (payload: QueueSync) => {
      // Update queue store
      const items = payload.items.map((item) => ({
        id: item.id,
        media: {
          id: item.media_id,
          title: '',
          artist: '',
          duration: 0,
        },
        kind: item.kind,
        addedAt: Date.now(),
      }));
      useQueueStore.getState().setItems(items);
    });

    const unregisterPresentationSync = socket.on('presentation_sync', (payload: PresentationSync) => {
      usePresentationStore.getState().setTotalSlides(payload.total_slides);
      usePresentationStore.getState().goTo(payload.slide_index);
      usePresentationStore.getState().setBlackout(payload.blackout);
      usePresentationStore.getState().setWallpaper(payload.wallpaper);
    });

    // Monitor connection state
    const checkConnection = () => {
      setIsConnected(socket.isConnected);
    };

    const interval = setInterval(checkConnection, 1000);

    // Cleanup on unmount
    return () => {
      clearInterval(interval);
      unregisterAuthOk();
      unregisterAuthFail();
      unregisterDeviceUpdated();
      unregisterPermissionDenied();
      unregisterPlayerSync();
      unregisterPlayerTick();
      unregisterQueueSync();
      unregisterPresentationSync();
    };
  }, []);

  const connect = (host: string, port: number = 8080) => {
    authResolvedRef.current = false; // Reset for new connection attempt
    setError(null);
    setIsConnected(false);
    return socket.connect(host, port).catch((err) => {
      setError(err.message || 'Falha ao conectar');
      setIsConnected(false);
    });
  };

  const disconnect = () => {
    socket.disconnect();
    setIsConnected(false);
  };

  const send = (event: any) => {
    socket.send(event);
  };

  return {
    socket,
    isConnected,
    auth,
    deviceInfo,
    error,
    connect,
    disconnect,
    send,
  };
}