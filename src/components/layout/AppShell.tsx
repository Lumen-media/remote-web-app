import type { ReactNode } from 'react';
import type { ClientEvent } from '@/api/lumen-socket';
import { MiniPlayer } from './MiniPlayer';
import { useRouterState } from '@tanstack/react-router';
import { isCompactHeaderPath } from '@/lib/routes';
import { cn } from '@/lib/utils';

export interface AppShellProps {
  children: ReactNode;
  showMiniPlayer?: boolean;
  onSend?: (event: ClientEvent) => void;
  /** 'page' = the shell scrolls the content (default). 'none' = content manages its own scroll (chat, presentation). */
  scroll?: 'page' | 'none';
}

export function AppShell({
  children,
  showMiniPlayer = true,
  onSend,
  scroll = 'page',
}: AppShellProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const compact = isCompactHeaderPath(pathname);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-lumen-surface font-sans text-lumen-on-surface">
      <main
        className={cn(
          'w-full flex-1 min-h-0 px-[var(--app-page-x)]',
          compact
            ? 'pt-[calc(var(--app-header-h-compact)+env(safe-area-inset-top,0px)+var(--app-page-gap))]'
            : 'pt-[calc(var(--app-header-h)+env(safe-area-inset-top,0px)+var(--app-page-gap))]',
          showMiniPlayer
            ? 'pb-[calc(var(--app-nav-h)+env(safe-area-inset-bottom,0px)+var(--app-miniplayer-h)+var(--app-page-gap))]'
            : 'pb-[calc(var(--app-nav-h)+env(safe-area-inset-bottom,0px)+var(--app-page-gap))]',
          scroll === 'page' ? 'overflow-y-auto' : 'flex flex-col overflow-hidden',
        )}
      >
        <div
          className={cn(
            'flex w-full flex-col gap-[var(--app-page-gap)]',
            scroll === 'none' && 'min-h-0 flex-1',
          )}
        >
          {children}
        </div>
      </main>
      {showMiniPlayer && <MiniPlayer onSend={onSend ?? (() => {})} />}
    </div>
  );
}
