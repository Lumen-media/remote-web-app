import { Laptop } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface HubStatusStripProps {
  isConnected: boolean;
  desktopName: string;
  hostPort: string;
}

export function HubStatusStrip({ isConnected, desktopName, hostPort }: HubStatusStripProps) {
  return (
    <Card className="flex items-center justify-between gap-2 rounded-xl border-lumen-outline-variant/20 bg-lumen-surface-container-low px-3.5 py-2 text-lumen-on-surface shadow-none">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lumen-surface-container-high">
          <Laptop
            aria-hidden="true"
            className={cn(
              'size-[18px]',
              isConnected ? 'text-lumen-primary' : 'text-lumen-outline',
            )}
          />
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -top-0.5 flex h-3 w-3 items-center justify-center"
          >
            {isConnected && (
              <span className="absolute inset-0 animate-ping rounded-full bg-lumen-primary-container opacity-75" />
            )}
            <span
              className={cn(
                'relative h-2.5 w-2.5 rounded-full ring-2 ring-lumen-surface-container-low',
                isConnected ? 'bg-lumen-primary-container' : 'bg-lumen-outline',
              )}
            />
          </span>
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="truncate font-display text-[13px] font-bold tracking-[0.08em] text-lumen-on-surface">
            {desktopName}
          </span>
          <span className="truncate text-[13px] leading-[18px] text-lumen-on-surface-variant">
            {hostPort}
          </span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className="flex items-center gap-1 rounded-full bg-lumen-surface-container-high px-2.5 py-0.5">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isConnected ? 'bg-lumen-primary-container' : 'bg-lumen-outline'
            }`}
          />
          <span className="font-display text-[10px] font-bold uppercase tracking-wider text-lumen-primary">
            {isConnected ? 'Show ativo' : 'Offline'}
          </span>
        </span>
      </div>
    </Card>
  );
}
