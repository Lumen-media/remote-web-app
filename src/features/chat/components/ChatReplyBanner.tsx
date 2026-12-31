import { X } from 'lucide-react';
import type { ChatMessage } from '@/api/types';
import { Button } from '@/components/ui/button';

interface ChatReplyBannerProps {
  replyTo: ChatMessage;
  onCancel: () => void;
}

export function ChatReplyBanner({ replyTo, onCancel }: ChatReplyBannerProps) {
  return (
    <div className="mx-3.5 mb-1.5 flex items-center justify-between gap-2 rounded-lg border-l-2 border-lumen-primary/60 bg-lumen-surface-container-low px-2.5 py-1.5">
      <div className="flex min-w-0 flex-col">
        <span className="font-display text-[10px] font-bold uppercase tracking-[0.06em] text-lumen-primary">
          Respondendo a {replyTo.sender_name}
        </span>
        <span className="truncate text-[12px] text-lumen-on-surface-variant">
          {replyTo.text || replyTo.file?.file_name || 'Anexo'}
        </span>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Cancelar resposta"
        onClick={onCancel}
        className="h-7 w-7 shrink-0 rounded-lg text-lumen-on-surface-variant hover:bg-lumen-surface-container-high"
      >
        <X className="size-4" />
      </Button>
    </div>
  );
}
