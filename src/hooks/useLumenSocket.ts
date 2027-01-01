import { useEffect } from 'react';
import { toast } from 'sonner';
import { handleSyncEvents } from '@/api/handle-sync-events';
import { type ClientEvent, type SocketCloseInfo, socket } from '@/api/lumen-socket';
import type {
  AuthFail,
  AuthOk,
  ChatDeletedEvent,
  ChatErrorEvent,
  ChatHistoryEvent,
  ChatMessageEvent,
  ChatReactionEvent,
  ChatTypingEvent,
  DeviceDeactivated,
  DeviceUpdated,
  PresentationOpFail,
  PresentationSync,
  QueueOpFail,
} from '@/api/types';
import { getDeviceName } from '@/lib/device-name';
import { useChatStore } from '@/stores/useChatStore';
import { useConnectionStore } from '@/stores/useConnectionStore';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { usePresentationStore } from '@/stores/usePresentationStore';
import { useQueueStore } from '@/stores/useQueueStore';

let connectStartedAt: number | null = null;

const CHAT_ERROR_MESSAGES: Record<string, string> = {
  disabled: 'Chat is disabled in Lumen Desktop',
  empty_message: 'Empty message',
  message_too_long: 'Message too long (max 4000 bytes)',
  file_too_large: 'File too large (max 25 MB)',
  invalid_file: 'Invalid file',
  file_save_error: 'Failed to save file on desktop',
  blocked_file_type: 'Blocked file type',
  no_permission: 'No permission to use chat',
  missing_message_id: 'Invalid message',
  missing_emoji: 'Invalid emoji',
  message_not_found: 'Message not found',
};

const QUEUE_ERROR_MESSAGES: Record<string, string> = {
  no_permission: 'No permission to control the queue',
  missing_url_or_media_id: 'Provide a URL or media ID',
  missing_id: 'Queue item not found',
  missing_id_or_position: 'Invalid position',
};

function describeQueueError(reason: string): string {
  return QUEUE_ERROR_MESSAGES[reason] || `Queue error: ${reason}`;
}

function removeDeviceByEndpoint(host: string, port: number): void {
  if (!host) return;
  useDeviceStore.getState().removePairedDevice(`${host}:${port}`);
}

/**
 * Installs the global socket listeners once (mounted by the root route).
 * Wires server events → store writes:
 *   auth_ok/per-close/device events → useConnectionStore
 *   player_sync/player_tick/queue_sync/permission_denied → usePlayerStore/useQueueStore via handleSyncEvents
 *   presentation_sync → usePresentationStore
 *   queue_op_fail/presentation_op_fail → toast
 *   chat_* events → useChatStore + toast for errors
 * Cleanup: all listeners removed on unmount via returned array of off-functions.
 */
export function useLumenSocketBridge() {
  useEffect(() => {
    const unregister: Array<() => void> = [];

    unregister.push(
      socket.on('auth_ok', (payload: AuthOk) => {
        const store = useConnectionStore.getState();
        store.setAuth(payload);
        store.setConnected(true);
        store.setConnecting(false);
        store.setError(null);
        store.setEndpoint(socket.host, socket.port);
        store.setAutoConnectStatus('idle');
        store.setAutoConnectDevice(null);

        if (connectStartedAt !== null) {
          const measured = Math.max(0, Math.round(performance.now() - connectStartedAt));
          store.setLatency(measured);
          connectStartedAt = null;
        }

        const deviceId = localStorage.getItem('lumen-device-id');
        const deviceName = localStorage.getItem('lumen-device-name');
        const host = socket.host;
        const port = socket.port;

        if (deviceId && host && port) {
          const deviceKey = `${host}:${port}`;
          const existing = useDeviceStore.getState().pairedDevices.find((d) => d.key === deviceKey);

          useDeviceStore.getState().addPairedDevice({
            key: deviceKey,
            desktopName: payload.desktop_name || 'Lumen Desktop',
            deviceName: deviceName || getDeviceName(),
            host,
            port,
            deviceId,
            accessToken: payload.access_token || existing?.accessToken || '',
            lastConnectedAt: Date.now(),
          });
        }

        if (payload.access_token) {
          localStorage.setItem('lumen-access-token', payload.access_token);
        }

        if (payload.permissions?.chat) {
          socket.send({ event: 'chat_history', limit: 100 });
        }

        if (typeof payload.is_auto_advance === 'boolean') {
          usePlayerStore.getState().setAutoAdvance(payload.is_auto_advance);
        }

        // O desktop faz catch-up automático após auth_ok
        // (player_sync + player_tick se tocando + queue_sync, gated por permissão `player`).
      })
    );

    unregister.push(
      socket.on('auth_fail', (payload: AuthFail) => {
        const store = useConnectionStore.getState();
        store.setAuth(null);
        store.setConnected(false);
        store.setConnecting(false);
        store.setError(`Authentication failed: ${payload.reason}`);
      })
    );

    unregister.push(
      socket.on('close', (payload: SocketCloseInfo) => {
        const store = useConnectionStore.getState();
        store.setConnected(false);
        store.setConnecting(false);
        store.setAuth(null);

        if (payload.code === 4001) {
          store.setError('Remote Access disabled in Lumen Desktop');
          return;
        }

        if (payload.code === 4003 || payload.code === 4004 || payload.code === 4005) {
          removeDeviceByEndpoint(socket.host, socket.port);
          localStorage.removeItem('lumen-access-token');
          store.setError(
            payload.code === 4003
              ? 'Device not registered in Lumen Desktop'
              : payload.code === 4004
                ? 'Invalid token. Pair again via QR Code.'
                : 'Device deactivated in Lumen Desktop'
          );
        }
      })
    );

    unregister.push(
      socket.on('device_deactivated', (payload: DeviceDeactivated) => {
        const store = useDeviceStore.getState();
        const device = store.pairedDevices.find((d) => d.deviceId === payload.device_id);
        if (device) {
          store.removePairedDevice(device.key);
        }
        localStorage.removeItem('lumen-access-token');
        toast.error('Device deactivated in Lumen Desktop');
      })
    );

    unregister.push(
      socket.on('device_updated', (payload: DeviceUpdated) => {
        useConnectionStore.getState().setDeviceInfo(payload);
      })
    );

    const syncCleanup = handleSyncEvents(
      socket,
      (payload) => {
        usePlayerStore.getState().applySync(payload);
      },
      (payload) => {
        const items = payload.items.map((item) => ({
          id: String(item.id),
          media: {
            id: String(item.id),
            title: item.title || '',
            artist: item.artist || '',
            duration: item.duration || 0,
          },
          kind: item.kind || 'media',
          type: item.type || undefined,
          showLabel: item.show_label || undefined,
          addedAt: Date.now(),
          isPlaying: item.is_playing,
          isPlayed: item.is_played,
        }));
        useQueueStore.getState().setItems(items, payload.current_index ?? null);
      },
      (payload) => {
        usePlayerStore.getState().applyTick(payload);
      },
      (payload) => {
        toast.error(`Permission denied: ${payload.feature}`);
      }
    );
    unregister.push(syncCleanup);

    unregister.push(
      socket.on('presentation_sync', (payload: PresentationSync) => {
        usePresentationStore.getState().applySync(payload);
      })
    );

    unregister.push(
      socket.on('queue_op_fail', (payload: QueueOpFail) => {
        toast.error(describeQueueError(payload.reason));
      })
    );

    unregister.push(
      socket.on('presentation_op_fail', (payload: PresentationOpFail) => {
        toast.error(
          payload.reason === 'no_permission'
            ? 'No permission to control the presentation'
            : payload.reason === 'missing_index'
              ? 'Invalid slide'
              : `Presentation error: ${payload.reason}`
        );
      })
    );

    // Chat
    unregister.push(
      socket.on('chat_message', (payload: ChatMessageEvent) => {
        useChatStore.getState().upsertMessage(payload.message);
      })
    );

    unregister.push(
      socket.on('chat_history', (payload: ChatHistoryEvent) => {
        useChatStore.getState().applyHistory(payload.messages);
      })
    );

    unregister.push(
      socket.on('chat_reaction', (payload: ChatReactionEvent) => {
        useChatStore.getState().applyReaction(payload);
      })
    );

    unregister.push(
      socket.on('chat_typing', (payload: ChatTypingEvent) => {
        useChatStore.getState().setTyping(payload);
      })
    );

    unregister.push(
      socket.on('chat_deleted', (payload: ChatDeletedEvent) => {
        useChatStore.getState().deleteMessage(payload.message_id);
      })
    );

    unregister.push(
      socket.on('chat_error', (payload: ChatErrorEvent) => {
        const message = CHAT_ERROR_MESSAGES[payload.reason] || `Erro no chat: ${payload.reason}`;
        useChatStore.getState().setError(message);
        toast.error(message);
      })
    );

    return () => {
      for (const off of unregister) off();
    };
  }, []);
}

/**
 * React hook exposing connection state and imperative socket methods.
 * Returns:
 *   isConnected, isConnecting, auth, deviceInfo, error — from useConnectionStore
 *   connect(host, port) → opens WebSocket, sends `auth` with stored token/deviceId
 *   disconnect() → closes socket, clears connection state
 *   send(event) → delegates to socket.send (drops if not OPEN)
 *   forgetDevice() → sends `forget_device`
 * Cleanup: no listeners registered here (handled by useLumenSocketBridge).
 */
export function useLumenSocket() {
  const isConnected = useConnectionStore((s) => s.isConnected);
  const isConnecting = useConnectionStore((s) => s.isConnecting);
  const auth = useConnectionStore((s) => s.auth);
  const deviceInfo = useConnectionStore((s) => s.deviceInfo);
  const error = useConnectionStore((s) => s.error);

  const connect = async (host: string, port: number = 8080) => {
    const store = useConnectionStore.getState();
    store.setError(null);
    store.setConnecting(true);
    connectStartedAt = performance.now();
    try {
      await socket.connect(host, port);
    } catch (err) {
      store.setConnecting(false);
      store.setConnected(false);
      store.setError(err instanceof Error ? err.message : 'Falha ao conectar');
      throw err;
    }
  };

  const disconnect = () => {
    socket.disconnect();
    const store = useConnectionStore.getState();
    store.setConnected(false);
    store.setConnecting(false);
    store.setAuth(null);
  };

  const send = (event: ClientEvent) => {
    socket.send(event);
  };

  const forgetDevice = () => {
    socket.send({ event: 'forget_device' });
  };

  return {
    socket,
    isConnected,
    isConnecting,
    auth,
    deviceInfo,
    error,
    connect,
    disconnect,
    send,
    forgetDevice,
  };
}
