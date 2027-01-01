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
      <HeaderIconButton label="Enter IP and token manually" onClick={onOpenManual}>
        <Search className="size-[18px]" />
      </HeaderIconButton>
      <HeaderIconButton
        label="Network diagnostics"
        tone="highlight"
        onClick={onNetworkDiagnostics}
      >
        <Network className="size-[18px]" />
      </HeaderIconButton>
      <HeaderIconButton label="Force WebSocket reconnect" onClick={onReconnect}>
        <RefreshCw className="size-[18px]" />
      </HeaderIconButton>
      <HeaderIconButton
        label="Device settings"
        tone="primary"
        onClick={onOpenSettings}
      >
        <User className="size-[18px]" />
      </HeaderIconButton>
    </>
  );
}
