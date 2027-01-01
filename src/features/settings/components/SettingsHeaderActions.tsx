import { ArrowLeft, Cable } from 'lucide-react';
import { HeaderIconButton } from '@/components/layout/HeaderIconButton';

interface SettingsHeaderActionsProps {
  onBack: () => void;
  onOpenConnection: () => void;
}

export function SettingsHeaderActions({ onBack, onOpenConnection }: SettingsHeaderActionsProps) {
  return (
    <>
      <HeaderIconButton label="Voltar" onClick={onBack}>
        <ArrowLeft className="size-[18px]" />
      </HeaderIconButton>
      <HeaderIconButton label="Tela de conexão" tone="primary" onClick={onOpenConnection}>
        <Cable className="size-[18px]" />
      </HeaderIconButton>
    </>
  );
}
