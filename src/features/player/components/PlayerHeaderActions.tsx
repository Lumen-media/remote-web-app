import { ArrowLeft, SquarePlus, User } from 'lucide-react';
import { HeaderIconButton } from '@/components/layout/HeaderIconButton';

interface PlayerHeaderActionsProps {
  canPresentation: boolean;
  onBack: () => void;
  onOpenSettings: () => void;
  onToggleScreen: () => void;
}

export function PlayerHeaderActions({
  canPresentation,
  onBack,
  onOpenSettings,
  onToggleScreen,
}: PlayerHeaderActionsProps) {
  return (
    <>
      <HeaderIconButton label="Voltar ao Hub" onClick={onBack}>
        <ArrowLeft className="size-[18px]" />
      </HeaderIconButton>
      <HeaderIconButton label="Configurações do dispositivo" tone="primary" onClick={onOpenSettings}>
        <User className="size-[18px]" />
      </HeaderIconButton>
      <HeaderIconButton
        label="Alternar tela cheia"
        disabled={!canPresentation}
        onClick={onToggleScreen}
        className="disabled:opacity-40"
      >
        <SquarePlus className="size-[18px]" />
      </HeaderIconButton>
    </>
  );
}
