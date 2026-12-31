import type { ReactNode } from 'react';
import { useConnectionStore } from '@/stores/useConnectionStore';

interface AppHeaderProps {
  connected: boolean;
  actions?: ReactNode;
  compact?: boolean;
}

export function AppHeader({ connected, actions, compact = false }: AppHeaderProps) {
  const latency = useConnectionStore((s) => s.latencyMs);

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-lumen-surface-container-lowest/85 pt-[env(safe-area-inset-top,0px)] shadow-[0_1px_8px_rgba(0,0,0,0.4)] backdrop-blur-xl">
      <div
        className={`flex items-center justify-between gap-2 px-3.5 ${compact ? 'h-14' : 'h-16'}`}
      >
        <div className="flex min-w-0 items-center gap-2 rounded-full bg-lumen-surface-container-high px-2.5 py-1">
          <span className="relative flex h-2 w-2 shrink-0">
            {connected && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lumen-primary-container opacity-75" />
            )}
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${
                connected ? 'bg-lumen-primary-container' : 'bg-lumen-outline'
              }`}
            />
          </span>
          <span className="truncate font-display text-[11px] font-bold uppercase tracking-wider text-lumen-on-surface">
            LUMEN STUDIO
          </span>
          <span className="font-display text-[10px] font-bold tracking-[0.08em] text-lumen-primary-fixed-dim">
            {connected && latency != null ? `${latency}ms` : '--'}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">{actions}</div>
      </div>
    </header>
  );
}
