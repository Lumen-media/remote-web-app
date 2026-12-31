import type { ComponentType } from 'react';
import { Button } from '@/components/ui/button';

export interface HubTrigger {
  label: string;
  icon: ComponentType<{ className?: string }>;
  color: string;
  onClick: () => void;
}

interface HubQuickActionsProps {
  isConnected: boolean;
  triggers: HubTrigger[];
}

export function HubQuickActions({ isConnected, triggers }: HubQuickActionsProps) {
  return (
    <section className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between px-1">
        <span className="font-display text-[10px] font-bold uppercase tracking-wider text-lumen-outline">
          Gatilhos Rápidos de Mesa
        </span>
        <span className="font-display text-[10px] font-bold tracking-[0.06em] text-lumen-primary-fixed-dim">
          {isConnected ? 'Sincronizado' : 'Offline'}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {triggers.map((trigger) => {
          const Icon = trigger.icon;
          return (
            <Button
              key={trigger.label}
              type="button"
              variant="ghost"
              onClick={trigger.onClick}
              className="h-auto min-h-[76px] flex-col gap-1.5 rounded-xl bg-lumen-surface-container p-2 text-center hover:bg-lumen-surface-container-high active:scale-95"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-lumen-surface-container-highest">
                <Icon className={`size-5 ${trigger.color}`} />
              </div>
              <span className="w-full truncate font-display text-[10px] font-semibold uppercase tracking-[0.05em] text-lumen-on-surface">
                {trigger.label}
              </span>
            </Button>
          );
        })}
      </div>
    </section>
  );
}
