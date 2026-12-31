import { Button } from '@/components/ui/button';
import type { QuickKey } from '../hooks/usePresentationControls';

interface PresentationQuickKeysProps {
  quickKeys: QuickKey[];
}

export function PresentationQuickKeys({ quickKeys }: PresentationQuickKeysProps) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {quickKeys.map((key) => {
        const Icon = key.icon;
        return (
          <Button
            key={key.label}
            type="button"
            variant="ghost"
            aria-label={key.ariaLabel}
            onClick={key.onClick}
            className={`group aspect-square h-auto w-full max-w-24 justify-self-center flex-col gap-1 rounded-xl border border-lumen-outline-variant/25 bg-lumen-surface-container-low p-2 text-lumen-secondary shadow-sm transition-all hover:bg-lumen-surface-container active:scale-95 ${
              key.active
                ? 'border-lumen-error/40 bg-lumen-error-container text-lumen-error'
                : key.danger
                  ? 'hover:text-lumen-error'
                  : 'hover:text-lumen-primary'
            }`}
          >
            <Icon className="size-5" />
            <span className="font-display text-[10px] font-bold uppercase tracking-wider">
              {key.label}
            </span>
          </Button>
        );
      })}
    </div>
  );
}
