import { createRoute, useNavigate } from '@tanstack/react-router';
import {
  ArrowUpDown,
  AudioLines,
  Film,
  GripVertical,
  ListMusic,
  ListPlus,
  ListX,
  Music,
  Play,
  RotateCcw,
  Search,
  SkipForward,
  Trash2,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { DndContext } from '@dnd-kit/core';
import { SortableContext, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { MiniPlayer } from '@/components/layout/MiniPlayer';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { formatTime } from '@/lib/format';
import { usePermission } from '@/stores/useConnectionStore';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { type QueueItem, useQueueStore } from '@/stores/useQueueStore';

import { Route as RootRoute } from '../__root';

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/queue',
  component: QueuePage,
});

function isVideoKind(kind: string): boolean {
  const normalized = kind.toLowerCase();
  return normalized.includes('video') || normalized.includes('mp4');
}

function QueueItemSortable({
  item,
  index,
  onPlay,
  onRemove,
}: {
  item: QueueItem;
  index: number;
  onPlay?: () => void;
  onRemove?: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: item.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="flex items-center gap-2 rounded-xl border-lumen-outline-variant/20 bg-lumen-surface-container/60 p-2 text-lumen-on-surface shadow-none transition-colors hover:bg-lumen-surface-container-high"
    >
      <span
        {...listeners}
        aria-label="Arrastar para reordenar"
        title="Arraste para reordenar"
        className="flex shrink-0 cursor-grab touch-none items-center justify-center rounded p-0.5 text-lumen-outline select-none active:cursor-grabbing"
      >
        <GripVertical className="size-4" />
      </span>
      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-lumen-surface-container-lowest text-lumen-primary-fixed">
        {item.kind === 'trigger' ? (
          <ListPlus className="size-5" />
        ) : isVideoKind(item.type || item.kind) ? (
          <Film className="size-5" />
        ) : (
          <Music className="size-5" />
        )}
        {item.media.duration > 0 && (
          <span className="absolute bottom-0.5 right-0.5 rounded bg-lumen-surface-container-lowest/90 px-1 font-display text-[9px] font-bold text-lumen-on-surface">
            {formatTime(item.media.duration)}
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-1.5">
          <span className="rounded bg-lumen-secondary-container px-1.5 py-0.5 font-display text-[10px] font-bold uppercase tracking-[0.06em] text-lumen-secondary-fixed">
            {item.kind === 'trigger'
              ? item.showLabel || 'Gatilho'
              : item.type || item.kind || 'mídia'}
          </span>
          {item.isPlayed && (
            <span className="font-display text-[10px] font-bold uppercase tracking-[0.06em] text-lumen-outline">
              Tocada
            </span>
          )}
        </div>
        <h4 className="mt-0.5 truncate text-[14px] font-semibold leading-[20px] text-lumen-on-surface">
          {item.media.title ||
            item.showLabel ||
            `Item ${String(index + 2).padStart(2, '0')}`}
        </h4>
        <p className="truncate text-[12px] leading-4 text-lumen-on-surface-variant">
          {item.media.artist ||
            (item.kind === 'trigger' ? 'Gatilho' : `ID ${item.media.id}`)}
        </p>
      </div>
      <Button
        type="button"
        variant="ghost"
        disabled={!onPlay}
        onClick={onPlay}
        className="h-9 shrink-0 gap-1 rounded-lg bg-lumen-surface-container-high px-3 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-primary-fixed-dim hover:bg-lumen-primary-container hover:text-lumen-on-primary disabled:opacity-40"
      >
        <Play className="size-4" />
        Tocar
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={!onRemove}
        title="Remover da fila"
        aria-label="Remover da fila"
        onClick={onRemove}
        className="h-8 w-8 shrink-0 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface-variant hover:bg-lumen-error-container hover:text-lumen-error disabled:opacity-40"
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
}

function QueuePage() {
  const navigate = useNavigate();
  const { isConnected, send } = useLumenSocket();
  const canPlayer = usePermission('player');
  const { items, remove, clear } = useQueueStore();
  const { currentMedia, position, duration, state } = usePlayerStore();
  const [tab, setTab] = useState<'queue' | 'library'>('queue');
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [mediaInput, setMediaInput] = useState('');

  const progress = duration > 0 ? Math.min(100, (position / duration) * 100) : 0;

  const requirePlayer = () => {
    if (!canPlayer) {
      toast.error('Sem permissão para controlar a fila/player');
      return false;
    }
    return true;
  };

  const idForEvent = (id: string): number | string => (/^\d+$/.test(id) ? Number(id) : id);

  const toggleAutoAdvance = () => {
    if (!requirePlayer()) return;
    const nextValue = !autoAdvance;
    setAutoAdvance(nextValue);
    send({ event: 'set_auto_advance', value: nextValue ? 1 : 0 });
    toast(nextValue ? 'Auto-avanço ativado' : 'Auto-avanço desligado');
  };

  const handleShuffle = () => {
    if (!requirePlayer()) return;
    const items = useQueueStore.getState().items;
    if (items.length < 2) {
      toast('Nada para embaralhar');
      return;
    }

    const shuffled = [...items];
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
    // Atualiza otimisticamente no store local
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

  return (
    <div className="min-h-screen bg-lumen-surface font-sans text-lumen-on-surface">
      <AppHeader
        connected={isConnected}
        actions={
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Reordenar fila"
              title="Reordenar fila"
              onClick={handleShuffle}
              className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface-variant hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
            >
              <ArrowUpDown className="size-[18px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Reprodução contínua"
              title="Reprodução contínua"
              onChange={toggleAutoAdvance}
              className={`h-9 w-9 rounded-lg bg-lumen-surface-container-high hover:bg-lumen-surface-container-highest ${
                autoAdvance ? 'text-lumen-primary' : 'text-lumen-on-surface-variant hover:text-lumen-primary'
              }`}
            >
              <ListPlus className="size-[18px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Limpar fila"
              title="Limpar fila"
              onClick={handleClear}
              className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface-variant hover:bg-lumen-surface-container-highest hover:text-lumen-error"
            >
              <ListX className="size-[18px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Configurações do dispositivo"
              title="Configurações do dispositivo"
              onClick={() => navigate({ to: '/settings/page' })}
              className="ml-0.5 h-9 w-9 shrink-0 rounded-full bg-lumen-primary text-lumen-on-primary hover:bg-lumen-primary/90"
            >
              <User className="size-[18px]" />
            </Button>
          </>
        }
      />

      <main
        className="relative flex w-full flex-col px-3.5"
        style={{ paddingTop: 'calc(4rem + env(safe-area-inset-top, 0px))' }}
      >
        <div className="flex w-full flex-col gap-3.5 pb-40">
          {/* Segmented Control */}
          <div className="flex items-center rounded-xl bg-lumen-surface-container-low p-1">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setTab('queue')}
              className={`h-auto flex-1 gap-2 rounded-lg py-2 text-[16px] font-semibold hover:bg-transparent ${
                tab === 'queue'
                  ? 'bg-lumen-surface-container-high text-lumen-primary shadow-sm'
                  : 'text-lumen-on-surface-variant hover:text-lumen-on-surface'
              }`}
            >
              <ListMusic className="size-[18px]" />
              Fila
              <span className="rounded-full bg-lumen-primary-container px-1.5 py-0.5 font-display text-[10px] font-bold text-lumen-on-primary-fixed">
                {items.length}
              </span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setTab('library')}
              className={`h-auto flex-1 gap-2 rounded-lg py-2 text-[16px] font-semibold hover:bg-transparent ${
                tab === 'queue'
                  ? 'text-lumen-on-surface-variant hover:text-lumen-on-surface'
                  : 'bg-lumen-surface-container-high text-lumen-primary shadow-sm'
              }`}
            >
              <AudioLines className="size-[18px]" />
              Biblioteca
            </Button>
          </div>

          {tab === 'queue' && (
            <>
              {/* Sync + Autoplay toggle */}
              <div className="flex items-center justify-between px-1 py-0.5">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    {isConnected && (
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lumen-primary-container opacity-75" />
                    )}
                    <span
                      className={`relative inline-flex h-2 w-2 rounded-full ${
                        isConnected ? 'bg-lumen-primary-container' : 'bg-lumen-outline'
                      }`}
                    />
                  </span>
                  <span className="font-display text-[13px] font-bold tracking-[0.08em] text-lumen-on-surface-variant">
                    {isConnected ? 'Sincronizado via WebSocket' : 'Desconectado'}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={toggleAutoAdvance}
                  className={`h-8 gap-1.5 rounded-lg px-2.5 ${
                    autoAdvance
                      ? 'bg-lumen-primary-container text-lumen-on-primary-fixed hover:bg-lumen-primary-fixed-dim'
                      : 'bg-lumen-surface-container-low text-lumen-secondary hover:bg-lumen-surface-container'
                  }`}
                >
                  <RotateCcw className="size-4 text-lumen-primary-fixed-dim" />
                  <span className="font-display text-[11px] font-semibold uppercase tracking-[0.1em]">
                    Autoplay: {autoAdvance ? 'Ligado' : 'Desligado'}
                  </span>
                </Button>
              </div>

              {/* Now Playing Hero Card */}
              <Card className="relative flex flex-col overflow-hidden rounded-xl border border-lumen-primary/20 bg-lumen-surface-container-high/90 p-3.5 text-lumen-on-surface shadow-[0_0_24px_-4px_rgba(0,211,242,0.45)]">
                <div className="absolute inset-x-0 top-0 h-1 bg-lumen-primary-container" />
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 rounded-full bg-lumen-primary-container/20 px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-widest text-lumen-primary">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lumen-primary-container" />
                      No ar
                    </span>
                    <span className="font-display text-[13px] font-bold tracking-[0.08em] text-lumen-on-surface-variant">
                      {formatTime(position)} / {formatTime(duration)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      title="Reiniciar item"
                      aria-label="Reiniciar item"
                      onClick={handleReplay}
                      className="h-8 w-8 rounded-lg bg-lumen-surface-container text-lumen-on-surface-variant hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
                    >
                      <RotateCcw className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      title="Pular item"
                      aria-label="Pular item"
                      onClick={handleSkip}
                      className="h-8 w-8 rounded-lg bg-lumen-surface-container text-lumen-on-surface-variant hover:bg-lumen-surface-container-highest hover:text-lumen-error"
                    >
                      <SkipForward className="size-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-lumen-surface-container-lowest shadow-sm">
                    {currentMedia?.thumbnail ? (
                      <img
                        src={currentMedia.thumbnail}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Music className="size-5 text-lumen-primary-fixed" />
                    )}
                    <div className="absolute inset-0 bg-lumen-primary-container/10" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <h3 className="truncate text-[16px] font-semibold leading-[22px] text-lumen-on-surface">
                      {currentMedia?.title || 'Nenhuma mídia no ar'}
                    </h3>
                    <p className="truncate text-[13px] leading-[18px] text-lumen-on-surface-variant">
                      {currentMedia?.artist || 'Aguardando mídia do Lumen Desktop'}
                    </p>
                    <span className="mt-0.5 font-display text-[10px] font-bold uppercase tracking-wider text-lumen-primary-fixed-dim">
                      {state === 'playing'
                        ? 'Em reprodução'
                        : state === 'paused'
                          ? 'Pausado'
                          : state === 'buffering'
                            ? 'Carregando'
                            : 'Parado'}
                    </span>
                  </div>
                </div>

                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-lumen-surface-container-lowest">
                  <div
                    className="h-full rounded-full bg-lumen-primary-container shadow-[0_0_8px_rgba(0,211,242,0.8)]"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </Card>

              {/* Up Next */}
              <div className="flex items-center justify-between px-1 pt-1">
                <span className="font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-lumen-outline">
                  A Seguir na Programação
                </span>
                <span className="font-display text-[10px] font-bold uppercase tracking-[0.06em] text-lumen-on-surface-variant">
                  {items.length} {items.length === 1 ? 'Item Restante' : 'Itens Restantes'}
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                {items.length === 0 && (
                  <Card className="rounded-xl border border-dashed border-lumen-outline-variant/40 bg-transparent px-3 py-4 text-center text-[12px] leading-[18px] text-lumen-outline shadow-none">
                    Fila vazia. Adicione mídias pelo Lumen Desktop ou pela aba Biblioteca.
                  </Card>
                )}

                {items.length > 0 && (
                  <DndContext
                    onDragEnd={(event) => {
                      const { active, over } = event;
                      if (over && active.id !== over.id) {
                        const activeIndex = items.findIndex((item) => item.id === active.id);
                        const overIndex = items.findIndex((item) => item.id === over.id);
                        if (activeIndex !== -1 && overIndex !== -1) {
                          handleReorder(String(active.id), overIndex);
                        }
                      }
                    }}
                  >
                    <SortableContext items={items.map((item) => item.id)}>
                      {items.map((item, index) => (
                        <QueueItemSortable
                          key={item.id}
                          item={item}
                          index={index}
                          onPlay={() => handleJump(item)}
                          onRemove={() => handleRemove(item)}
                        />
                      ))}
                    </SortableContext>
                  </DndContext>
                )}
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setTab('library')}
                  className="h-11 gap-2 rounded-xl bg-lumen-surface-container-high text-lumen-primary shadow-sm hover:bg-lumen-surface-container-highest"
                >
                  <ListPlus className="size-[18px]" />
                  <span className="text-[14px] font-semibold">Adicionar Item</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleClear}
                  className="h-11 gap-2 rounded-xl bg-lumen-surface-container-low text-lumen-on-surface-variant hover:bg-lumen-surface-container hover:text-lumen-error"
                >
                  <ListX className="size-[18px]" />
                  <span className="text-[14px] font-semibold">Limpar Fila</span>
                </Button>
              </div>
            </>
          )}

          {tab === 'library' && (
            <div className="flex flex-col gap-3">
              <Card className="flex flex-col gap-3 rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-3.5 text-lumen-on-surface shadow-none">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="media-url"
                    className="font-display text-[11px] font-bold uppercase tracking-[0.08em] text-lumen-outline"
                  >
                    URL ou ID da mídia
                  </Label>
                  <div className="relative flex items-center">
                    <Search className="pointer-events-none absolute left-3 size-4 text-lumen-outline" />
                    <Input
                      id="media-url"
                      type="text"
                      value={mediaInput}
                      onChange={(e) => setMediaInput(e.target.value)}
                      placeholder="https://... ou 123"
                      className="h-11 rounded-xl border-lumen-outline-variant/30 bg-lumen-surface-container-low pl-9 text-[14px] text-lumen-on-surface placeholder:text-lumen-outline focus-visible:border-lumen-primary/60 focus-visible:ring-0 focus-visible:ring-offset-0"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleQueueAdd}
                    disabled={!mediaInput.trim()}
                    className="h-11 gap-1.5 rounded-lg bg-lumen-primary-container font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-on-primary hover:bg-lumen-primary-fixed-dim disabled:opacity-50"
                  >
                    <ListPlus className="size-4" />
                    + Fila
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleLoadNow}
                    disabled={!mediaInput.trim()}
                    className="h-11 gap-1.5 rounded-lg bg-lumen-surface-container-high font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-on-surface hover:bg-lumen-surface-container-highest disabled:opacity-50"
                  >
                    <Play className="size-4" />
                    Tocar agora
                  </Button>
                </div>
                <p className="text-[11px] leading-4 text-lumen-outline">
                  A biblioteca completa fica no Lumen Desktop. Aqui você envia uma URL ou o ID de
                  uma mídia direto para a fila.
                </p>
              </Card>
            </div>
          )}
        </div>
      </main>

      <MiniPlayer onSend={send} />
      <BottomNav active="queue" />
    </div>
  );
}

export default QueuePage;
