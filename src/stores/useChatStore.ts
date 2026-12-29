import { create } from 'zustand';
import type { ChatMessage, ChatReactionEvent } from '@/api/types';

export interface ChatTypingUser {
  sender_id: string;
  sender_name?: string | null;
}

export interface ChatState {
  messages: ChatMessage[];
  typingUsers: ChatTypingUser[];
  error: string | null;
  lastReadId: number;

  applyHistory: (messages: ChatMessage[]) => void;
  upsertMessage: (message: ChatMessage) => void;
  applyReaction: (payload: ChatReactionEvent) => void;
  deleteMessage: (messageId: number) => void;
  setTyping: (payload: {
    sender_id: string;
    sender_name?: string | null;
    is_typing: boolean;
  }) => void;
  setError: (error: string | null) => void;
  setLastReadId: (lastReadId: number) => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  typingUsers: [],
  error: null,
  lastReadId: 0,

  applyHistory: (messages) => {
    const sorted = [...messages].sort((a, b) => a.id - b.id);
    set({ messages: sorted, error: null });
  },

  upsertMessage: (message) => {
    const existing = get().messages;
    const index = existing.findIndex((m) => m.id === message.id);
    if (index >= 0) {
      const next = [...existing];
      next[index] = message;
      set({ messages: next });
      return;
    }
    set({ messages: [...existing, message].sort((a, b) => a.id - b.id) });
  },

  applyReaction: ({ message_id, emoji, sender_id, reaction }) => {
    set((state) => ({
      messages: state.messages.map((message) => {
        if (message.id !== message_id) return message;
        const current = message.reactions ?? [];
        if (!reaction) {
          return {
            ...message,
            reactions: current.filter(
              (r) => !(r.emoji === emoji && r.sender_id === sender_id)
            ),
          };
        }
        const exists = current.some((r) => r.emoji === emoji && r.sender_id === sender_id);
        return {
          ...message,
          reactions: exists
            ? current.map((r) =>
                r.emoji === emoji && r.sender_id === sender_id ? reaction : r
              )
            : [...current, reaction],
        };
      }),
    }));
  },

  deleteMessage: (messageId) => {
    set((state) => ({ messages: state.messages.filter((m) => m.id !== messageId) }));
  },

  setTyping: ({ sender_id, sender_name, is_typing }) => {
    const myId = typeof window !== 'undefined' ? localStorage.getItem('lumen-device-id') : null;
    if (myId && sender_id === myId) return;
    set((state) => {
      const others = state.typingUsers.filter((u) => u.sender_id !== sender_id);
      return {
        typingUsers: is_typing ? [...others, { sender_id, sender_name }] : others,
      };
    });
  },

  setError: (error) => set({ error }),
  setLastReadId: (lastReadId) => set({ lastReadId }),
  reset: () => set({ messages: [], typingUsers: [], error: null, lastReadId: 0 }),
}));
