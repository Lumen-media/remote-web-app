import type {
  Auth,
  AuthFail,
  AuthOk,
  Blackout,
  ChatDeletedEvent,
  ChatErrorEvent,
  ChatFileSend,
  ChatHistoryEvent,
  ChatHistoryRequest,
  ChatMessageEvent,
  ChatReactionEvent,
  ChatReactionSend,
  ChatReadEvent,
  ChatReadSend,
  ChatSend,
  ChatTypingEvent,
  ChatTypingSend,
  DeviceDeactivated,
  DeviceUpdated,
  ForgetDevice,
  Hello,
  LoadLyric,
  LoadUrl,
  MetadataEvent,
  MobileOffer,
  Mute,
  Next,
  PermissionDenied,
  PlayerSync,
  PlayerTick,
  PlayPause,
  PresentationOpFail,
  PresentationOpOk,
  PresentationSync,
  Previous,
  ProgressEvent,
  QueueAdd,
  QueueClear,
  QueueJump,
  QueueMove,
  QueueOpFail,
  QueueOpOk,
  QueueRemove,
  QueueShuffle,
  QueueSync,
  Register,
  Seek,
  SetLoop,
  SetAutoAdvance,
  SetVolume,
  SlideGoto,
  SlideNext,
  SlidePrev,
  Stop,
  StreamError,
  StreamIceCandidate,
  StreamOffer,
  StreamStopped,
  SubscribeStream,
  SyncRequest,
  UnsubscribeStream,
  Wallpaper,
  ToggleScreen,
  WebrtcAnswer,
  WebrtcIceCandidate,
} from './types';

export type ClientEvent =
  | Register
  | Auth
  | ForgetDevice
  | PlayPause
  | Stop
  | Next
  | Previous
  | Seek
  | Mute
  | SetVolume
  | SetLoop
  | SetAutoAdvance
  | LoadUrl
  | LoadLyric
  | MetadataEvent
  | ProgressEvent
  | QueueAdd
  | QueueRemove
  | QueueMove
  | QueueJump
  | QueueShuffle
  | QueueClear
  | SlideNext
  | SlidePrev
  | SlideGoto
  | Blackout
  | Wallpaper
  | ChatSend
  | ChatFileSend
  | ChatReactionSend
  | ChatTypingSend
  | ChatHistoryRequest
  | ChatReadSend
  | SubscribeStream
  | UnsubscribeStream
  | WebrtcAnswer
  | WebrtcIceCandidate
  | MobileOffer
  | SyncRequest
  | ToggleScreen;

export type ServerEvent =
  | AuthOk
  | AuthFail
  | PermissionDenied
  | DeviceUpdated
  | DeviceDeactivated
  | PlayerSync
  | PlayerTick
  | QueueSync
  | PresentationSync
  | QueueOpOk
  | QueueOpFail
  | PresentationOpOk
  | PresentationOpFail
  | ChatMessageEvent
  | ChatHistoryEvent
  | ChatReactionEvent
  | ChatTypingEvent
  | ChatDeletedEvent
  | ChatReadEvent
  | ChatErrorEvent
  | StreamOffer
  | StreamIceCandidate
  | StreamStopped
  | StreamError
  | Hello;

export interface SocketCloseInfo {
  code: number;
  reason: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type EventCallback = (payload?: any) => void;

/**
 * WebSocket connection to Lumen Desktop.
 * Lifecycle: connect() → open → message handlers → close/disconnect.
 * send() drops the event when the socket is not OPEN.
 */

export class LumenSocket {
  private ws: WebSocket | null = null;
  private eventHandlers: Map<string, EventCallback[]> = new Map();
  private storedHost = '';
  private storedPort = 8080;

  /**
   * Establishes a WebSocket connection to `ws://host:port`.
   * Rejects if the connection fails or is closed before opening.
   */
  connect(host: string, port: number = 8080): Promise<void> {
    return new Promise((resolve, reject) => {
      this.storedHost = host;
      this.storedPort = port;

      // Close and detach any existing connection first
      if (this.ws) {
        const old = this.ws;
        old.onopen = null;
        old.onerror = null;
        old.onmessage = null;
        old.onclose = null;
        old.close();
        this.ws = null;
      }

      let settled = false;
      const url = `ws://${host}:${port}`;
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.onopen = () => {
        if (settled) return;
        settled = true;
        resolve();
      };

      ws.onerror = () => {
        if (settled) return;
        settled = true;
        reject(new Error('WebSocket connection failed'));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as ServerEvent;
          const eventName = (data as unknown as { event?: string }).event;
          if (eventName) {
            this.dispatch(eventName, data);
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      ws.onclose = (event) => {
        if (this.ws === ws) {
          this.ws = null;
        }
        if (!settled) {
          settled = true;
          reject(new Error('WebSocket closed before opening'));
        }
        this.dispatch('close', {
          code: event.code,
          reason: event.reason,
        } satisfies SocketCloseInfo);
      };
    });
  }

  private dispatch(eventName: string, payload: unknown): void {
    const handlers = this.eventHandlers.get(eventName);
    if (handlers) {
      for (const handler of [...handlers]) {
        handler(payload);
      }
    }
  }

  send(event: ClientEvent): void {
    /**
     * Sends a client event over the WebSocket.
     * Drops the event silently if the socket is not OPEN.
     */
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(event));
    }
  }

  on(eventName: string, callback: EventCallback): () => void {
    /**
     * Subscribes to a server event. Returns an unsubscribe function.
     */
    if (!this.eventHandlers.has(eventName)) {
      this.eventHandlers.set(eventName, []);
    }
    this.eventHandlers.get(eventName)!.push(callback);
    return () => {
      const handlers = this.eventHandlers.get(eventName);
      if (handlers) {
        const index = handlers.indexOf(callback);
        if (index > -1) {
          handlers.splice(index, 1);
        }
      }
    };
  }

  disconnect(): void {
    /**
     * Closes the WebSocket connection if open.
     */
    if (this.ws) {
      const old = this.ws;
      old.onopen = null;
      old.onerror = null;
      old.onmessage = null;
      old.onclose = null;
      old.close();
      this.ws = null;
    }
  }

  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  get host(): string {
    if (this.ws?.url) {
      return this.ws.url.replace(/^ws:\/\/([^:]+):.*/, '$1');
    }
    return this.storedHost;
  }

  get port(): number {
    if (this.ws?.url) {
      const match = this.ws.url.match(/^ws:\/\/[^:]+:(\d+)/);
      return match ? parseInt(match[1], 10) : this.storedPort;
    }
    return this.storedPort;
  }
}

// Singleton instance
export const socket = new LumenSocket();
