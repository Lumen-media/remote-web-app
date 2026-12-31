import type { ReactNode } from 'react';
import type { NavTab } from './BottomNav';

import { AppHeader } from './AppHeader';
import { BottomNav } from './BottomNav';
import { MiniPlayer } from './MiniPlayer';
import { useConnectionStore } from '@/stores/useConnectionStore';

export function AppShell({
  children,
  activeBottomNav = 'connection',
  showMiniPlayer = true,
  onSend,
  connected,
  actions,
  compact,
}: {
  children: ReactNode;
  activeBottomNav?: NavTab;
  showMiniPlayer?: boolean;
  onSend?: (event: any) => void;
  connected?: boolean;
  actions?: ReactNode;
  compact?: boolean;
}) {
  const storeConnected = useConnectionStore((s) => s.isConnected);
  const isConnected = connected ?? storeConnected;
  return (
    <div className="min-h-screen bg-lumen-surface font-sans text-lumen-on-surface">
      <AppHeader connected={isConnected} actions={actions} compact={compact} />
      <main
        className="relative flex w-full flex-col px-3.5 pt-[calc(4rem+env(safe-area-inset-top,0px))] pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))]"
      >
        {children}
      </main>
      <BottomNav active={activeBottomNav} />
      {showMiniPlayer && <MiniPlayer onSend={onSend ?? (() => {})} />}
    </div>
  );
}