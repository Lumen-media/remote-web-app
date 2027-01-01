import { useNavigate } from '@tanstack/react-router';
import { ListPlus, ListX, RotateCcw } from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { MiniPlayer } from '@/components/layout/MiniPlayer';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/routes';
import { NowPlayingCard } from './components/NowPlayingCard';
import { QueueHeaderActions } from './components/QueueHeaderActions';
import { QueueLibraryCard } from './components/QueueLibraryCard';
import { QueueList } from './components/QueueList';
import { QueueTabs } from './components/QueueTabs';
import { useQueueControls } from './hooks/useQueueControls';

export function QueuePage() {
  const navigate = useNavigate();
  const {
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
  } = useQueueControls();

  return (
    <div className="min-h-screen bg-lumen-surface font-sans text-lumen-on-surface">
      <AppHeader
        connected={isConnected}
        actions={
          <QueueHeaderActions
            isAutoAdvance={isAutoAdvance}
            onShuffle={handleShuffle}
            onToggleAutoAdvance={toggleAutoAdvance}
            onClear={handleClear}
            onOpenSettings={() => navigate({ to: ROUTES.settings })}
          />
        }
      />

      <main className="relative flex w-full flex-col px-3.5 pt-[calc(4rem+env(safe-area-inset-top,0px))]">
        <div className="flex w-full flex-col gap-3.5 pb-40">
          <QueueTabs tab={tab} itemCount={items.length} onChange={setTab} />

          {tab === 'queue' && (
            <>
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
                    isAutoAdvance
                      ? 'bg-lumen-primary-container text-lumen-on-primary-fixed hover:bg-lumen-primary-fixed-dim'
                      : 'bg-lumen-surface-container-low text-lumen-secondary hover:bg-lumen-surface-container'
                  }`}
                >
                  <RotateCcw className="size-4 text-lumen-primary-fixed-dim" />
                  <span className="font-display text-[11px] font-semibold uppercase tracking-[0.1em]">
                    Auto-avanço: {isAutoAdvance ? 'Ligado' : 'Desligado'}
                  </span>
                </Button>
              </div>

              <NowPlayingCard onReplay={handleReplay} onSkip={handleSkip} />

              <div className="flex items-center justify-between px-1 pt-1">
                <span className="font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-lumen-outline">
                  A Seguir na Programação
                </span>
                <span className="font-display text-[10px] font-bold uppercase tracking-[0.06em] text-lumen-on-surface-variant">
                  {items.length} {items.length === 1 ? 'Item Restante' : 'Itens Restantes'}
                </span>
              </div>

              <QueueList
                items={items}
                onPlay={handleJump}
                onRemove={handleRemove}
                onReorder={handleReorder}
              />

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
            <QueueLibraryCard
              mediaInput={mediaInput}
              onMediaInputChange={setMediaInput}
              onQueueAdd={handleQueueAdd}
              onLoadNow={handleLoadNow}
            />
          )}
        </div>
      </main>

      <MiniPlayer onSend={send} />
      <BottomNav active="queue" />
    </div>
  );
}
