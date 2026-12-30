import { create } from 'zustand';

export interface PlayerLyric {
  active: boolean;
  url?: string | null;
  slide_index: number;
  total_slides: number;
}

export interface PlayerState {
  currentMedia: {
    id: string;
    title: string;
    artist: string;
    duration: number;
    url?: string;
    thumbnail?: string;
    type?: string;
  } | null;
  position: number;
  duration: number;
  state: 'playing' | 'paused' | 'stopped' | 'buffering';
  lyric: PlayerLyric | null;
  volume: number;
  isMuted: boolean;
  isLoop: boolean;
  isAutoAdvance: boolean;

  // Actions
  applySync: (payload: any) => void;
  applyTick: (payload: any) => void;
  setPosition: (position: number) => void;
  setPlaying: (playing: boolean) => void;
  togglePlayPause: () => void;
  next: () => void;
  previous: () => void;
  stop: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setLoop: (loop: boolean) => void;
  setAutoAdvance: (enabled: boolean) => void;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

export const usePlayerStore = create<PlayerState>((set) => ({
  currentMedia: null,
  position: 0,
  duration: 0,
  state: 'stopped',
  lyric: null,
  volume: 80,
  isMuted: false,
  isLoop: false,
  isAutoAdvance: false,

  applySync: (payload) => {
    const playback = payload.playback;
    const media = payload.media;
    const stateInfo = payload.state;
    const normalizedMedia = media
      ? {
          id: String(media.url ?? media.title ?? 'media'),
          title: media.title ?? '',
          artist: media.artist ?? '',
          duration: playback?.duration ?? payload.duration ?? 0,
          url: media.url ?? undefined,
          type: media.type ?? undefined,
        }
      : null;

    let nextState: PlayerState['state'] = 'stopped';
    if (typeof payload.state === 'string') {
      nextState = payload.state;
    } else if (playback) {
      nextState = playback.is_playing ? 'playing' : normalizedMedia ? 'paused' : 'stopped';
    }

    const duration = playback?.duration ?? payload.duration ?? 0;
    let position = playback?.position ?? payload.position ?? 0;
    const sentAt = playback?.sent_at;
    if (
      playback?.is_playing &&
      typeof sentAt === 'number' &&
      Number.isFinite(sentAt) &&
      sentAt > 0
    ) {
      position += clamp(Date.now() / 1000 - sentAt, 0, 3);
      if (duration > 0) {
        position = clamp(position, 0, duration);
      }
    }

    set((prev) => ({
      currentMedia: normalizedMedia,
      position,
      duration,
      state: nextState,
      lyric: payload.lyric ?? null,
      volume:
        typeof stateInfo?.volume === 'number'
          ? Math.max(0, Math.min(100, stateInfo.volume))
          : prev.volume,
      isMuted: typeof stateInfo?.is_muted === 'boolean' ? stateInfo.is_muted : prev.isMuted,
      isLoop: typeof stateInfo?.is_loop === 'boolean' ? stateInfo.is_loop : prev.isLoop,
    }));
  },

  applyTick: (payload) => {
    set((prev) => {
      let position = payload.position;
      const duration = payload.duration;
      const sentAtMs = payload.sent_at_ms;
      if (
        payload.is_playing &&
        typeof sentAtMs === 'number' &&
        Number.isFinite(sentAtMs) &&
        sentAtMs > 0
      ) {
        position += clamp((Date.now() - sentAtMs) / 1000, 0, 3);
        if (duration > 0) {
          position = clamp(position, 0, duration);
        }
      }

      const state =
        prev.state === 'playing' || prev.state === 'paused'
          ? payload.is_playing
            ? 'playing'
            : 'paused'
          : prev.state;

      return { position, duration, state };
    });
  },

  setPosition: (position) => set({ position }),

  setPlaying: (playing) => set({ state: playing ? 'playing' : 'paused' }),

  togglePlayPause: () => {
    set((state) => ({
      state: state.state === 'playing' ? 'paused' : 'playing',
    }));
  },

  next: () => {
    set({ state: 'buffering' });
  },

  previous: () => {
    set({ state: 'buffering' });
  },

  stop: () => {
    set({
      state: 'stopped',
      position: 0,
    });
  },

  setVolume: (volume) => {
    set({ volume: Math.max(0, Math.min(100, volume)) });
  },

  toggleMute: () => {
    set((state) => ({ isMuted: !state.isMuted }));
  },

  setLoop: (loop) => {
    set({ isLoop: loop });
  },

  setAutoAdvance: (enabled) => {
    set({ isAutoAdvance: enabled });
  },
}));
