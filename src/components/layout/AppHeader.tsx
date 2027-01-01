import type { ReactNode } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { isCompactHeaderPath } from '@/lib/routes';
import { useConnectionStore } from '@/stores/useConnectionStore';
import { setHeaderActionsSlot } from './HeaderActionsSlot';

interface AppHeaderProps {
  connected?: boolean;
  actions?: ReactNode;
  compact?: boolean;
}

export function AppHeader({ connected, actions, compact }: AppHeaderProps) {
  const storeConnected = useConnectionStore((s) => s.isConnected);
  const latency = useConnectionStore((s) => s.latencyMs);
  const isConnected = connected ?? storeConnected;
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isCompact = compact ?? isCompactHeaderPath(pathname);

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-lumen-surface-container-lowest/85 pt-[env(safe-area-inset-top,0px)] shadow-[var(--app-shadow-header)] backdrop-blur-xl">
      <div
        className={`flex items-center justify-between gap-2 px-[var(--app-page-x)] ${
          isCompact ? 'h-[var(--app-header-h-compact)]' : 'h-[var(--app-header-h)]'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2 rounded-full bg-lumen-surface-container-high px-2.5 py-1">
          <span aria-hidden="true" className="relative flex h-2 w-2 shrink-0">
            {isConnected && (
              <span
                aria-hidden="true"
                className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lumen-primary-container opacity-75"
              />
            )}
            <span
              aria-hidden="true"
              className={`relative inline-flex h-2 w-2 rounded-full ${
                isConnected ? 'bg-lumen-primary-container' : 'bg-lumen-outline'
              }`}
            />
          </span>
          <span className="truncate font-display text-[11px] font-bold uppercase tracking-wider text-lumen-on-surface">
            LUMEN STUDIO
          </span>
          <span className="font-display text-[10px] font-bold tracking-[0.08em] text-lumen-primary-fixed-dim">
            {isConnected && latency != null ? `${latency}ms` : '--'}
          </span>
        </div>
        <div
          className="flex shrink-0 items-center gap-1.5"
          ref={(el) => {
            setHeaderActionsSlot(el);
          }}
        >
          {actions}
        </div>
      </div>
    </header>
  );
}
