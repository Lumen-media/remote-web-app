import { create } from 'zustand';
import type { PresentationSync } from '@/api/types';

export interface Slide {
  id: string;
  title: string;
  content?: string;
  imageUrl?: string;
}

export interface PresentationState {
  currentSlide: number;
  totalSlides: number;
  isBlackout: boolean;
  isWallpaper: boolean;
  wallpaperUrl?: string;
  currentDeck: string | null;
  kind: string | null;
  slides: Slide[];
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  setBlackout: (enabled: boolean) => void;
  setWallpaper: (enabled: boolean, url?: string) => void;
  setSlides: (slides: Slide[]) => void;
  setTotalSlides: (total: number) => void;
  applySync: (payload: PresentationSync) => void;
}

export const usePresentationStore = create<PresentationState>((set, get) => ({
  currentSlide: 0,
  totalSlides: 0,
  isBlackout: false,
  isWallpaper: false,
  wallpaperUrl: undefined,
  currentDeck: null,
  kind: null,
  slides: [],

  next: () => {
    const currentState = get();
    if (currentState.currentSlide < currentState.totalSlides - 1) {
      set({ currentSlide: currentState.currentSlide + 1 });
    }
  },

  prev: () => {
    const currentState = get();
    if (currentState.currentSlide > 0) {
      set({ currentSlide: currentState.currentSlide - 1 });
    }
  },

  goTo: (index) => {
    const { totalSlides } = get();
    const clampedIndex = Math.max(0, Math.min(index, Math.max(0, totalSlides - 1)));
    set({ currentSlide: clampedIndex });
  },

  setBlackout: (enabled) => {
    set({ isBlackout: enabled });
  },

  setWallpaper: (enabled, url) => {
    set({ isWallpaper: enabled, wallpaperUrl: url });
  },

  setSlides: (slides) => {
    set({ slides, currentSlide: 0 });
  },

  setTotalSlides: (total) => {
    set({ totalSlides: total });
  },

  applySync: (payload) => {
    set({
      currentSlide: payload.slide_index,
      totalSlides: payload.total_slides,
      isBlackout: payload.is_black,
      isWallpaper: payload.is_wallpaper,
      currentDeck: payload.current_deck ?? null,
      kind: payload.kind ?? null,
    });
  },
}));
