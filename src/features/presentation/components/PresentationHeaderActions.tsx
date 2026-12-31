import { Lock, LockOpen, Ratio, Timer, Tv, User } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

interface PresentationHeaderActionsProps {
  isLocked: boolean;
  onToggleLock: () => void;
  onOpenSettings: () => void;
}

export function PresentationHeaderActions({
  isLocked,
  onToggleLock,
  onOpenSettings,
}: PresentationHeaderActionsProps) {
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Saídas de projeção"
        title="Saídas de projeção"
        onClick={() => toast('Saída ativa: Telão central')}
        className="h-9 w-9 rounded-lg border border-lumen-outline-variant/20 bg-lumen-surface-container text-lumen-on-surface-variant hover:bg-lumen-surface-container-high hover:text-lumen-primary"
      >
        <Tv className="size-[18px]" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Trava de operador"
        title="Trava de segurança"
        onClick={onToggleLock}
        className={`h-9 w-9 rounded-lg border border-lumen-outline-variant/20 bg-lumen-surface-container hover:bg-lumen-surface-container-high ${
          isLocked
            ? 'text-lumen-error'
            : 'text-lumen-on-surface-variant hover:text-lumen-primary'
        }`}
      >
        {isLocked ? <Lock className="size-[18px]" /> : <LockOpen className="size-[18px]" />}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Proporção da tela"
        title="Proporção de tela"
        onClick={() => toast('Proporção 16:9 • Prévia local')}
        className="h-9 w-9 rounded-lg border border-lumen-outline-variant/20 bg-lumen-surface-container text-lumen-on-surface-variant hover:bg-lumen-surface-container-high hover:text-lumen-primary"
      >
        <Ratio className="size-[18px]" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Cronômetro do culto"
        title="Cronômetro do culto"
        onClick={() => toast('Cronômetro disponível no Lumen Desktop')}
        className="h-9 w-9 rounded-lg border border-lumen-outline-variant/20 bg-lumen-surface-container text-lumen-primary hover:bg-lumen-surface-container-high"
      >
        <Timer className="size-[18px]" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Configurações do dispositivo"
        title="Configurações do dispositivo"
        onClick={onOpenSettings}
        className="ml-1 h-9 w-9 shrink-0 rounded-full border border-lumen-primary/40 bg-lumen-primary/20 text-lumen-primary hover:bg-lumen-primary/30"
      >
        <User className="size-[18px]" />
      </Button>
    </>
  );
}
