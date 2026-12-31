import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { HubModuleItem } from '../hooks/useHubModules';

interface HubModulesGridProps {
  modules: HubModuleItem[];
  onOpenModule: (path: HubModuleItem['path']) => void;
}

export function HubModulesGrid({ modules, onOpenModule }: HubModulesGridProps) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-[16px] font-semibold leading-[22px] text-lumen-on-surface">
          Módulos do Sistema
        </h3>
        <span className="font-display text-[13px] font-bold tracking-[0.08em] text-lumen-primary-fixed-dim">
          {modules.length} disponíveis
        </span>
      </div>
      <div className="grid grid-cols-1 gap-1.5">
        {modules.map((module) => {
          const Icon = module.icon;
          return (
            <Card
              key={module.title}
              className="flex items-center justify-between gap-2 rounded-xl border-lumen-outline-variant/15 bg-lumen-surface-container-low p-3.5 text-lumen-on-surface shadow-none transition-colors hover:bg-lumen-surface-container"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-lumen-surface-container-high ${module.color}`}
                >
                  <Icon className="size-6" />
                </div>
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-[16px] font-semibold leading-[22px] text-lumen-on-surface">
                    {module.title}
                  </span>
                  <span className="truncate text-[13px] leading-[18px] text-lumen-on-surface-variant">
                    {module.subtitle}
                  </span>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenModule(module.path)}
                className="h-10 shrink-0 rounded-lg bg-lumen-surface-container-highest px-3 font-display text-[13px] font-bold tracking-[0.08em] text-lumen-on-surface hover:text-lumen-primary"
              >
                Abrir
              </Button>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
