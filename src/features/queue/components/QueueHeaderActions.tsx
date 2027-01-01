import { ArrowUpDown, ListPlus, ListX, User } from 'lucide-react';
import { HeaderIconButton } from '@/components/layout/HeaderIconButton';

interface QueueHeaderActionsProps {
  isAutoAdvance: boolean;
  onShuffle: () => void;
  onToggleAutoAdvance: () => void;
  onClear: () => void;
  onOpenSettings: () => void;
}

export function QueueHeaderActions({
  isAutoAdvance,
  onShuffle,
  onToggleAutoAdvance,
  onClear,
  onOpenSettings,
}: QueueHeaderActionsProps) {
  return (
    <>
      <HeaderIconButton label="Reorder queue" tone="muted" onClick={onShuffle}>
        <ArrowUpDown className="size-[18px]" />
      </HeaderIconButton>
      <HeaderIconButton
        label="Continuous playback"
        tone="muted"
        onClick={onToggleAutoAdvance}
        className={isAutoAdvance ? 'text-lumen-primary hover:text-lumen-primary' : undefined}
      >
        <ListPlus className="size-[18px]" />
      </HeaderIconButton>
      <HeaderIconButton
        label="Clear queue"
        tone="muted"
        onClick={onClear}
        className="hover:text-lumen-error"
      >
        <ListX className="size-[18px]" />
      </HeaderIconButton>
      <HeaderIconButton label="Device settings" tone="primary" onClick={onOpenSettings}>
        <User className="size-[18px]" />
      </HeaderIconButton>
    </>
  );
}
