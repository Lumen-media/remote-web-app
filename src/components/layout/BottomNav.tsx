import { Link } from '@tanstack/react-router';
import { Cable, LayoutDashboard, ListMusic, MonitorPlay, MonitorStop, Settings } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type NavTab = 'hub' | 'presentation' | 'queue' | 'connection' | 'player' | 'settings';

const NAV_ITEMS: {
  tab: NavTab;
  label: string;
  path: '/' | '/hub' | '/presentation' | '/queue' | '/player' | '/settings';
  icon: typeof LayoutDashboard;
}[] = [
  { tab: 'hub', label: 'Hub', path: '/hub', icon: LayoutDashboard },
  { tab: 'presentation', label: 'Apresentador', path: '/presentation', icon: MonitorPlay },
  { tab: 'player', label: 'Player', path: '/player', icon: MonitorStop },
  { tab: 'queue', label: 'Fila & Mídia', path: '/queue', icon: ListMusic },
  { tab: 'connection', label: 'Conexão', path: '/', icon: Cable },
  { tab: 'settings', label: 'Configurações', path: '/settings', icon: Settings },
];

export function BottomNav({ active }: { active: NavTab }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-lumen-outline-variant/30 bg-lumen-surface-container-lowest/90 pb-[env(safe-area-inset-bottom,0px)] shadow-2xl backdrop-blur-xl">
      <div className="flex h-18 items-center justify-around px-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.tab === active;
          return (
            <Link
              key={item.tab}
              to={item.path}
              className={cn(
                buttonVariants({ variant: 'ghost' }),
                `relative h-auto flex-1 flex-col gap-1 whitespace-normal rounded-md px-0 py-1 hover:bg-transparent ${
                  isActive
                    ? 'text-lumen-primary'
                    : 'text-lumen-on-surface-variant hover:text-lumen-primary'
                }`,
              )}
            >
              <Icon className="size-[22px]" />
              <span className="text-[10px] font-bold uppercase leading-3 tracking-wider">
                {item.label}
              </span>
              {isActive && (
                <span className="absolute right-1/4 top-0.5 h-1.5 w-1.5 rounded-full bg-lumen-primary-container shadow-[0_0_6px_rgba(0,211,242,0.8)]" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
