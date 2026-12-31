import { Network, RefreshCw, Search, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ConnectHeaderActionsProps {
  onOpenManual: () => void;
  onNetworkDiagnostics: () => void;
  onReconnect: () => void;
  onOpenSettings: () => void;
}

export function ConnectHeaderActions({
  onOpenManual,
  onNetworkDiagnostics,
  onReconnect,
  onOpenSettings,
}: ConnectHeaderActionsProps) {
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Inserir IP e token manualmente"
        title="Inserir IP e token manualmente"
        className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
        onClick={onOpenManual}
      >
        <Search className="size-[18px]" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Diagnóstico de rede"
        title="Diagnóstico de rede"
        className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-primary-fixed-dim hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
        onClick={onNetworkDiagnostics}
      >
        <Network className="size-[18px]" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Forçar reconexão do WebSocket"
        title="Forçar reconexão do WebSocket"
        className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
        onClick={onReconnect}
      >
        <RefreshCw className="size-[18px]" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Configurações do dispositivo"
        title="Configurações do dispositivo"
        className="ml-0.5 h-9 w-9 shrink-0 rounded-full bg-lumen-primary text-lumen-on-primary hover:bg-lumen-primary/90"
        onClick={onOpenSettings}
      >
        <User className="size-[18px]" />
      </Button>
    </>
  );
}
