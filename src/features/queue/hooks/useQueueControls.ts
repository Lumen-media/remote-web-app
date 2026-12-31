import { useState } from 'react';
import { toast } from 'sonner';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { usePermission } from '@/stores/useConnectionStore';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { type QueueItem, useQueueStore } from '@/stores/useQueueStore';

export type QueueTab = 'queue' | 'library';

function idForEvent(id: string): number | string {
  return /^\d+$/.test(id) ? Number(id) : id;
}

export function useQueueControls() {
  const { isConnected, send } = useLumenSocket();
  const canPlayer = usePermission('player');
  const { items, remove, clear } = useQueueStore();
  const { isAutoAdvance } = usePlayerStore();

  const [tab, setTab] = useState<QueueTab>('queue');
  const [mediaInput, setMediaInput] = useState('');

  const requirePlayer = () => {
    if (!canPlayer) {
      toast.error('Sem permissão para controlar a fila/player');
      return false;
    }
    return true;
  };

  const toggleAutoAdvance = () => {
    if (!requirePlayer()) return;
    const nextValue = !isAutoAdvance;
    usePlayerStore.getState().setAutoAdvance(nextValue);
    send({ event: 'set_auto_advance', value: nextValue ? 1 : 0 });
    toast(nextValue ? 'Auto-avanço ativado' : 'Auto-avanço desligado');
  };

  const handleShuffle = () => {
    if (!requirePlayer()) return;
    const currentItems = useQueueStore.getState().items;
    if (currentItems.length < 2) {
      toast('Nada para embaralhar');
      return;
    }

    const shuffled = [...currentItems];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    useQueueStore.getState().setItems(shuffled);
    shuffled.forEach((item, index) => {
      send({ event: 'queue_move', id: idForEvent(item.id), position: index });
    });
    toast('Fila embaralhada');
  };

  const handleClear = () => {
    if (!requirePlayer()) return;
    send({ event: 'queue_clear' });
    clear();
    toast('Fila limpa');
  };

  const handleJump = (item: QueueItem) => {
    if (!requirePlayer()) return;
    send({ event: 'queue_jump', id: idForEvent(item.id) });
  };

  const handleRemove = (item: QueueItem) => {
    if (!requirePlayer()) return;
    send({ event: 'queue_remove', id: idForEvent(item.id) });
    remove(item.id);
  };

  const handleReplay = () => {
    if (!requirePlayer()) return;
    send({ event: 'seek', value: 0 });
  };

  const handleSkip = () => {
    if (!requirePlayer()) return;
    send({ event: 'next' });
  };

  const handleReorder = (id: string, position: number) => {
    if (!requirePlayer()) return;
    send({ event: 'queue_move', id: idForEvent(id), position });
    useQueueStore.getState().move(id, position);
  };

  const handleQueueAdd = () => {
    if (!requirePlayer()) return;
    const value = mediaInput.trim();
    if (!value) return;
    if (/^\d+$/.test(value)) {
      send({ event: 'queue_add', media_id: Number(value) });
    } else {
      send({ event: 'queue_add', url: value });
    }
    toast('Item enviado para a fila');
    setMediaInput('');
    setTab('queue');
  };

  const handleLoadNow = () => {
    if (!requirePlayer()) return;
    const value = mediaInput.trim();
    if (!value) return;
    if (/^\d+$/.test(value)) {
      toast('Use "+ Fila" para adicionar por ID');
      return;
    }
    send({ event: 'load_url', url: value });
    toast('Carregando mídia');
    setMediaInput('');
  };

  return {
    isConnected,
    send,
    items,
    tab,
    setTab,
    mediaInput,
    setMediaInput,
    isAutoAdvance,
    toggleAutoAdvance,
    handleShuffle,
    handleClear,
    handleJump,
    handleRemove,
    handleReplay,
    handleSkip,
    handleReorder,
    handleQueueAdd,
    handleLoadNow,
  };
}
