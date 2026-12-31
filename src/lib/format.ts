export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '00:00';

  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  const hours = Math.floor(mins / 60);

  if (hours > 0) {
    return `${hours}:${String(mins % 60).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export type PlaybackState = 'playing' | 'paused' | 'stopped' | 'buffering';

const PLAYBACK_STATE_LABELS: Record<PlaybackState, string> = {
  playing: 'Em reprodução',
  paused: 'Pausado',
  buffering: 'Carregando',
  stopped: 'Parado',
};

export function formatPlaybackState(state: PlaybackState): string {
  return PLAYBACK_STATE_LABELS[state] ?? PLAYBACK_STATE_LABELS.stopped;
}
