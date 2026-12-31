import { ArrowLeft, User } from 'lucide-react';
import { HeaderIconButton } from '@/components/layout/HeaderIconButton';

interface ChatHeaderActionsProps {
  onBack: () => void;
  onOpenSettings: () => void;
}

export function ChatHeaderActions({ onBack, onOpenSettings }: ChatHeaderActionsProps) {
  return (
    <>
      <HeaderIconButton label="Voltar ao Hub" onClick={onBack}>
        <ArrowLeft className="size-[18px]" />
      </HeaderIconButton>
      <HeaderIconButton label="Configurações do dispositivo" tone="primary" onClick={onOpenSettings}>
        <User className="size-[18px]" />
      </HeaderIconButton>
    </>
  );
}
