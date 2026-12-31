import { RefreshCw, ShieldCheck, SlidersHorizontal, User } from 'lucide-react';
import { HeaderIconButton } from '@/components/layout/HeaderIconButton';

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
      <HeaderIconButton label="Personalizar módulos" tone="muted" onClick={onCustomize}>
        <SlidersHorizontal className="size-[18px]" />
      </HeaderIconButton>
      <HeaderIconButton
        label="Trava master de operação"
        tone="muted"
        onClick={onToggleLock}
        className={locked ? 'text-lumen-error hover:text-lumen-error' : undefined}
      >
        <ShieldCheck className="size-[18px]" />
      </HeaderIconButton>
      <HeaderIconButton label="Sincronizar módulos" tone="muted" onClick={onSync}>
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
