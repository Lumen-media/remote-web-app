import { RefreshCw, ShieldCheck, SlidersHorizontal, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HubHeaderActionsProps {
  locked: boolean;
  onCustomize: () => void;
  onToggleLock: () => void;
  onSync: () => void;
  onOpenSettings: () => void;
}

export function HubHeaderActions({
  locked,
  onCustomize,
  onToggleLock,
  onSync,
  onOpenSettings,
}: HubHeaderActionsProps) {
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Personalizar módulos"
        title="Personalizar módulos"
        onClick={onCustomize}
        className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface-variant hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
      >
        <SlidersHorizontal className="size-[18px]" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Trava master de operação"
        title="Trava master de operação"
        onClick={onToggleLock}
        className={`h-9 w-9 rounded-lg bg-lumen-surface-container-high hover:bg-lumen-surface-container-highest ${
          locked ? 'text-lumen-error' : 'text-lumen-on-surface-variant hover:text-lumen-primary'
        }`}
      >
        <ShieldCheck className="size-[18px]" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Sincronizar módulos"
        title="Sincronizar módulos"
        onClick={onSync}
        className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface-variant hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
      >
        <RefreshCw className="size-[18px]" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Configurações do dispositivo"
        title="Configurações do dispositivo"
        onClick={onOpenSettings}
        className="ml-0.5 h-9 w-9 shrink-0 rounded-full bg-lumen-primary text-lumen-on-primary hover:bg-lumen-primary/90"
      >
        <User className="size-[18px]" />
      </Button>
    </>
  );
}
