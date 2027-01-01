import { Link, useRouterState } from '@tanstack/react-router';
import { Cable, LayoutDashboard, ListMusic, MonitorPlay, MonitorStop } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { TabsIndicator } from '@/components/ui/tabs';
import { ROUTES } from '@/lib/routes';
import type { AppRoute } from '@/lib/routes';
import { cn } from '@/lib/utils';

export type NavTab = 'hub' | 'presentation' | 'queue' | 'connection' | 'player';

/** Which bottom-nav tab a pathname belongs to (`undefined` for pages outside the tabs). */
export function getNavTabForPath(pathname: string): NavTab | undefined {
  const path = pathname.replace(/\/+$/, '') || '/';

  switch (path) {
    case ROUTES.hub:
    case ROUTES.hubAlias:
    case ROUTES.chat:
      return 'hub';
    case ROUTES.presentation:
      return 'presentation';
    case ROUTES.player:
      return 'player';
    case ROUTES.queue:
      return 'queue';
    case ROUTES.connect:
      return 'connection';
    default:
      return undefined;
  }
}

const NAV_ITEMS: {
  tab: NavTab;
  label: string;
  path: AppRoute;
  icon: typeof LayoutDashboard;
}[] = [
  { tab: 'hub', label: 'Hub', path: ROUTES.hub, icon: LayoutDashboard },
  { tab: 'presentation', label: 'Apresentador', path: ROUTES.presentation, icon: MonitorPlay },
  { tab: 'player', label: 'Player', path: ROUTES.player, icon: MonitorStop },
  { tab: 'queue', label: 'Fila & Mídia', path: ROUTES.queue, icon: ListMusic },
  { tab: 'connection', label: 'Conexão', path: ROUTES.connect, icon: Cable },
];

export function BottomNav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const active = getNavTabForPath(pathname);

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-lumen-outline-variant/30 bg-lumen-surface-container-lowest/90 pb-[env(safe-area-inset-bottom,0px)] shadow-2xl backdrop-blur-xl"
    >
      <div className="relative flex h-[var(--app-nav-h)] items-center justify-around px-[var(--app-page-x)]">
        <TabsIndicator className="top-0 h-0.5 bg-lumen-primary-container" />
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.tab === active;
          return (
            <Link
              key={item.tab}
              to={item.path}
              data-slot="tabs-trigger"
              data-tab={item.tab}
              data-active={isActive ? '' : undefined}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                buttonVariants({ variant: 'ghost' }),
                `relative h-auto flex-1 flex-col gap-1 whitespace-normal rounded-md px-0 py-1 hover:bg-transparent ${
                  isActive
                    ? 'text-lumen-primary'
                    : 'text-lumen-on-surface-variant hover:text-lumen-primary'
                }`,
              )}
            >
              <Icon aria-hidden="true" className="size-[22px]" />
              <span className="text-[10px] font-bold uppercase leading-3 tracking-wider">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
