import { create } from 'zustand';

export interface QueueItem {
  id: string;
  media: {
    id: string;
    title: string;
    artist: string;
    duration: number;
    url?: string;
    thumbnail?: string;
  };
  kind: string;
  type?: string;
  showLabel?: string;
  addedAt: number;
  isPlaying?: boolean;
  isPlayed?: boolean;
}

export interface QueueState {
  items: QueueItem[];
  currentIndex: number | null;
  isShuffle: boolean;
  add: (media: QueueItem) => void;
  setItems: (items: QueueItem[], currentIndex?: number | null) => void;
  remove: (id: string) => void;
  move: (id: string, position: number) => void;
  shuffle: (enabled: boolean) => void;
  clear: () => void;
  jump: (position: number) => void;
}

export const useQueueStore = create<QueueState>((set, get) => ({
  items: [],
  currentIndex: null,
  isShuffle: false,

  add: (media) => {
    const items = get().items;
    set({ items: [...items, media] });
  },

  setItems: (items, currentIndex = null) => {
    set({ items, currentIndex });
  },

  remove: (id) => {
    const items = get().items;
    set({ items: items.filter((item) => item.id !== id) });
  },

  move: (id, position) => {
    const items = get().items;
    const itemIndex = items.findIndex((item) => item.id === id);
    if (itemIndex === -1) return;

    const newItems = [...items];
    const [movedItem] = newItems.splice(itemIndex, 1);
    newItems.splice(position, 0, movedItem);

    set({ items: newItems });
  },

  shuffle: (enabled) => {
    if (enabled === get().isShuffle) return;

    set({ isShuffle: enabled });

    if (enabled) {
      const items = get().items;
      const shuffled = [...items].sort(() => Math.random() - 0.5);
      set({ items: shuffled });
    }
  },

  clear: () => {
    set({ items: [], isShuffle: false, currentIndex: null });
  },

  jump: (position) => {
    set({ currentIndex: position });
  },
}));
