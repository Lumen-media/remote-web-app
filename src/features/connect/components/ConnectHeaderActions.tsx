import { Network, RefreshCw, Search, User } from 'lucide-react';
import { HeaderIconButton } from '@/components/layout/HeaderIconButton';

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
      <HeaderIconButton label="Inserir IP e token manualmente" onClick={onOpenManual}>
        <Search className="size-[18px]" />
      </HeaderIconButton>
      <HeaderIconButton
        label="Diagnóstico de rede"
        tone="highlight"
        onClick={onNetworkDiagnostics}
      >
        <Network className="size-[18px]" />
      </HeaderIconButton>
      <HeaderIconButton label="Forçar reconexão do WebSocket" onClick={onReconnect}>
        <RefreshCw className="size-[18px]" />
      </HeaderIconButton>
      <HeaderIconButton
        label="Configurações do dispositivo"
        tone="primary"
        onClick={onOpenSettings}
      >
        <User className="size-[18px]" />
      </HeaderIconButton>
    </>
  );
}
