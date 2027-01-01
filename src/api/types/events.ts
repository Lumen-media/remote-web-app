// Event types for PWA <-> Lumen Desktop WebSocket communication
// Mirrors docs/websocket-access-api.md, websocket-client-events.md and chat-websocket-events.md

import type { Permissions } from './permissions';

export interface PlayerSync {
  /** Full player snapshot pushed by the desktop after `auth_ok` (desktop → client). */
  media: {
    url?: string | null;
    title?: string | null;
    artist?: string | null;
    type?: string | null;
  } | null;
  playback: {
    is_playing: boolean;
    position: number;
    duration: number;
    /** Unix timestamp in SECONDS when this snapshot was sent. */
    sent_at?: number | null;
  };
  state: {
    is_loop: boolean;
    is_muted: boolean;
    volume: number;
  } | null;
  lyric?: {
    active: boolean;
    url?: string | null;
    slide_index: number;
    total_slides: number;
  } | null;
  action?: string | null;
}

export interface PlayerTick {
  /** Position re-anchor (~1s during playback). Not a full snapshot. */
  position: number;
  duration: number;
  is_playing: boolean;
  /** Unix timestamp in MILLISECONDS when this tick was sent. */
  sent_at_ms: number;
}

export interface QueueItem {
  id: number | string;
  kind: 'media' | 'trigger' | string;
  title?: string | null;
  artist?: string | null;
  type?: string | null;
  is_playing: boolean;
  is_played: boolean;
  duration?: number | null;
  /** Label identifying the show/live item this entry belongs to. */
  show_label?: string | null;
}

export interface QueueSync {
  /** Full queue snapshot; reconcile by `id`, never by index. */
  items: QueueItem[];
  current_index?: number | null;
}

export interface PresentationSync {
  kind?: string | null;
  current_deck?: string | null;
  slide_index: number;
  total_slides: number;
  is_black: boolean;
  is_wallpaper: boolean;
}

export interface DeviceUpdated {
  /** Desktop name/version info (server → client). */
  name: string;
  version: string;
}

export interface DeviceDeactivated {
  event: 'device_deactivated';
  /** Desktop-assigned id of the device that was deactivated. */
  device_id: string;
}

export interface QueueOpOk {
  event: 'queue_op_ok';
  request_id?: unknown;
}

export interface QueueOpFail {
  event: 'queue_op_fail';
  request_id?: unknown;
  reason: string;
}

export interface PresentationOpOk {
  event: 'presentation_op_ok';
  request_id?: unknown;
}

export interface PresentationOpFail {
  event: 'presentation_op_fail';
  request_id?: unknown;
  reason: string;
}

// Chat
export interface ChatFile {
  file_name: string;
  file_path?: string | null;
  file_size?: number | null;
  file_url?: string | null;
  file_path_rel?: string | null;
}

export interface ChatReaction {
  emoji: string;
  sender_id: string;
  ts: number;
}

export interface ChatReplyRef {
  id: number;
  sender_name?: string | null;
  text?: string | null;
  file?: ChatFile | null;
}

export interface ChatMessage {
  id: number;
  sender_id: string;
  sender_type: string;
  sender_name: string;
  text: string;
  ts: number;
  file?: ChatFile | null;
  reactions?: ChatReaction[] | null;
  reply_to?: ChatReplyRef | null;
}

export interface ChatMessageEvent {
  event: 'chat_message';
  message: ChatMessage;
}

export interface ChatHistoryEvent {
  event: 'chat_history';
  messages: ChatMessage[];
}

export interface ChatReactionEvent {
  event: 'chat_reaction';
  message_id: number;
  emoji: string;
  sender_id: string;
  reaction?: ChatReaction | null;
}

export interface ChatTypingEvent {
  event: 'chat_typing';
  sender_id: string;
  sender_name?: string | null;
  is_typing: boolean;
}

export interface ChatDeletedEvent {
  event: 'chat_deleted';
  message_id: number;
}

export interface ChatReadEvent {
  event: 'chat_read';
  device_id: string;
  last_read_id: number;
}

export interface ChatErrorEvent {
  event: 'chat_error';
  reason: string;
  request_id?: unknown;
}

// Streaming (WebRTC)
export interface StreamOffer {
  event: 'stream_offer';
  stream_type: string;
  sdp: string;
}

export interface StreamIceCandidate {
  event: 'stream_ice_candidate';
  stream_type: string;
  candidate: RTCIceCandidateInit;
}

export interface StreamStopped {
  event: 'stream_stopped';
  stream_type: string;
}

export interface StreamError {
  event: 'stream_error';
  stream_type: string;
  reason: string;
}

export interface Hello {
  event: 'hello';
  /** Protocol version spoken by the desktop. */
  protocol: number;
  desktop_version?: string | null;
  /** Feature flags advertised by the desktop. */
  features?: string[] | null;
}

export interface AuthOk {
  /** Server → client: authentication succeeded. */
  event: 'auth_ok';
  session_id: string;
  desktop_name: string;
  /** Refreshed access token; persist it for reconnects. */
  access_token?: string;
  /** Per-feature permission grants for this device. */
  permissions: Permissions;
  is_auto_advance?: boolean;
}

export interface AuthFail {
  /** Server → client: authentication was rejected. */
  event: 'auth_fail';
  reason: string;
}

export type StreamType = 'preview' | 'app_preview' | 'main' | 'mobile' | 'mobile_preview';
export interface PlayPause {
  event: 'play_pause';
}

export interface Stop {
  event: 'stop';
}

export interface Next {
  event: 'next';
}

export interface Previous {
  event: 'previous';
}

export interface Seek {
  event: 'seek';
  value: number;
}

export interface Mute {
  event: 'mute';
}

export interface SetVolume {
  event: 'set_volume';
  value: number; // 0..100
}

export interface SetLoop {
  event: 'set_loop';
  value: 0 | 1;
}

export interface SetAutoAdvance {
  event: 'set_auto_advance';
  value: 0 | 1;
}

export interface LoadUrl {
  event: 'load_url';
  url: string;
  value?: number;
}

export interface LoadLyric {
  event: 'load_lyric';
  url: string;
}

export interface MetadataEvent {
  event: 'metadata';
  title: string;
  artist: string;
  url: string;
}

export interface ProgressEvent {
  event: 'progress';
  value: number;
  duration: number;
}

export interface QueueAdd {
  event: 'queue_add';
  media_id?: number;
  url?: string;
  position?: number;
  request_id?: number;
}

export interface QueueRemove {
  event: 'queue_remove';
  id: number | string;
  request_id?: number;
}

export interface QueueMove {
  event: 'queue_move';
  id: number | string;
  position: number;
  request_id?: number;
}

export interface QueueJump {
  event: 'queue_jump';
  id: number | string;
  request_id?: number;
}

export interface QueueShuffle {
  event: 'queue_shuffle';
  request_id?: number;
}

export interface QueueClear {
  event: 'queue_clear';
  request_id?: number;
}

export interface SlideNext {
  event: 'slide_next';
  request_id?: number;
}

export interface SlidePrev {
  event: 'slide_prev';
  request_id?: number;
}

export interface SlideGoto {
  event: 'slide_goto';
  index: number;
  request_id?: number;
}

export interface Blackout {
  event: 'blackout';
  on: boolean;
  request_id?: number;
}

export interface Wallpaper {
  event: 'wallpaper';
  on: boolean;
  request_id?: number;
}

export interface ToggleScreen {
  event: 'toggle_screen';
}

export interface ChatSend {
  event: 'chat_send';
  text: string;
  reply_to_id?: number;
  request_id?: number;
}

export interface ChatFileSend {
  event: 'chat_file_send';
  file_name: string;
  data: string;
  text?: string;
  reply_to_id?: number;
  request_id?: number;
}

export interface ChatReactionSend {
  event: 'chat_reaction';
  message_id: number;
  emoji: string;
  request_id?: number;
}

export interface ChatTypingSend {
  event: 'chat_typing';
  is_typing: boolean;
}

export interface ChatHistoryRequest {
  event: 'chat_history';
  limit?: number;
  request_id?: number;
}

export interface ChatReadSend {
  event: 'chat_read';
  last_read_id: number;
}

export interface SubscribeStream {
  event: 'subscribe_stream';
  stream_type: StreamType;
}

export interface UnsubscribeStream {
  event: 'unsubscribe_stream';
  stream_type: StreamType;
}

export interface WebrtcAnswer {
  event: 'webrtc_answer';
  stream_type: StreamType;
  sdp: string;
}

export interface WebrtcIceCandidate {
  event: 'webrtc_ice_candidate';
  stream_type: StreamType;
  candidate: RTCIceCandidateInit;
}

export interface MobileOffer {
  event: 'mobile_offer';
  sdp: string;
  video_orientation?: string;
}

// Auth events (client -> server)
export interface Register {
  event: 'register';
  token: string;
  device_id: string;
  device_name: string;
  device_type: string;
  os: string;
  version: string;
}

export interface Auth {
  event: 'auth';
  device_id: string;
  access_token: string;
}

export interface ForgetDevice {
  event: 'forget_device';
}

/**
 * LEGACY — ignored by the current desktop.
 *
 * The desktop now performs automatic catch-up after `auth_ok` (sends `player_sync`
 * + `player_tick` if playing + `queue_sync`, gated by `player` permission),
 * so the client no longer needs to request a snapshot via `sync_request`.
 *
 * Kept for compatibility/documentation. Should not be sent.
 */
export interface SyncRequest {
  event: 'sync_request';
}
