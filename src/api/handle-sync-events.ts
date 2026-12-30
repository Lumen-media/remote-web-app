import type { LumenSocket } from './lumen-socket';
import type {
  PermissionDenied,
  PlayerSync,
  PlayerTick,
  QueueSync,
} from './types';

/**
 * Registers listeners for the four sync-related server events and returns a
 * single cleanup function that unsubscribes all of them.
 *
 * Contract with the Lumen Desktop (post-auth_ok catch-up push):
 * - `player_sync`: full player snapshot. `playback.sent_at` is in Unix SECONDS.
 * - `queue_sync`: full queue snapshot; reconcile by `id`, never by index.
 * - `player_tick`: position re-anchor (~1s during playback). `sent_at_ms` is in
 *   Unix MILLISECONDS. This is NOT a full snapshot.
 * - `permission_denied`: signals missing permission for a feature.
 *
 * Note the divergent time bases: `player_sync.playback.sent_at` uses seconds,
 * while `player_tick.sent_at_ms` uses milliseconds.
 *
 * @returns cleanup function calling all unsubscribes.
 */
export function handleSyncEvents(
  socket: LumenSocket,
  onPlayerSync: (payload: PlayerSync) => void,
  onQueueSync: (payload: QueueSync) => void,
  onPlayerTick: (payload: PlayerTick) => void,
  onPermissionDenied: (payload: PermissionDenied) => void,
): () => void {
  const unsubs = [
    socket.on('player_sync', (payload: PlayerSync) => onPlayerSync(payload)),
    socket.on('queue_sync', (payload: QueueSync) => onQueueSync(payload)),
    socket.on('player_tick', (payload: PlayerTick) => onPlayerTick(payload)),
    socket.on('permission_denied', (payload: PermissionDenied) =>
      onPermissionDenied(payload),
    ),
  ];
  return () => {
    for (const off of unsubs) off();
  };
}