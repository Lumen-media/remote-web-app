/**
 * Feature flags granted to a paired device by Lumen Desktop.
 * Keys are feature names; values indicate whether the feature is enabled.
 */
export interface Permissions {
  /** Control playback (play/pause/next/prev/seek/volume/loop). */
  player: boolean;
  /** View and control lyrics slides. */
  lyrics: boolean;
  /** Bible integration features. */
  bible: boolean;
  /** Access media library. */
  media: boolean;
  /** Stream desktop screen/app preview via WebRTC. */
  streaming: boolean;
  /** Send/receive chat messages. */
  chat: boolean;
  /** Control presentations (slides/blackout/wallpaper). */
  presentation: boolean;
  [key: string]: boolean;
}

/**
 * Server → client: the requested feature requires a permission the device lacks.
 */
export interface PermissionDenied {
  event: 'permission_denied';
  /** Feature name that triggered the denial (e.g. 'player', 'chat'). */
  feature: string;
}
