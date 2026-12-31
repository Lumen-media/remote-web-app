import { Paperclip, Send } from 'lucide-react';
import type { RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface ChatComposerProps {
  text: string;
  hasReply: boolean;
  isSendingFile: boolean;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onTextChange: (value: string) => void;
  onSend: () => void;
  onFileSelected: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onAttachClick: () => void;
}

function charClassName(remaining: number): string {
  const percent = remaining / 4000;
  if (percent < 0.2) return 'text-lumen-error';
  if (percent < 0.5) return 'text-lumen-on-surface-variant';
  return 'text-lumen-on-surface';
}

export function ChatComposer({
  text,
  hasReply,
  isSendingFile,
  fileInputRef,
  onTextChange,
  onSend,
  onFileSelected,
  onAttachClick,
}: ChatComposerProps) {
  const remaining = Math.max(0, 4000 - text.length);
  const isNearLimit = remaining < 4000 && remaining > 3800;

  return (
    <div className="border-t border-lumen-outline-variant/25 bg-lumen-surface-container-lowest/90 p-2.5 backdrop-blur-xl">
      <div className="flex items-end gap-1.5">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Anexar arquivo"
          title="Anexar arquivo"
          disabled={isSendingFile}
          onClick={onAttachClick}
          className="h-10 w-10 shrink-0 rounded-lg bg-lumen-surface-container-high text-lumen-secondary hover:bg-lumen-surface-container-highest hover:text-lumen-primary disabled:opacity-50"
        >
          <Paperclip className="size-[18px]" />
        </Button>
        <input ref={fileInputRef} type="file" className="hidden" onChange={onFileSelected} />
        <Textarea
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              onSend();
            }
          }}
          rows={1}
          placeholder={hasReply ? 'Responder...' : 'Mensagem...'}
          className={`max-h-28 min-h-[40px] flex-1 resize-none rounded-xl border-lumen-outline-variant/30 bg-lumen-surface-container-low py-2 ${isNearLimit ? 'border-lumen-error' : ''}` }
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Enviar mensagem"
          title="Enviar"
          disabled={!text.trim() || isSendingFile || remaining <= 0}
          onClick={onSend}
          className="h-10 w-10 shrink-0 rounded-lg bg-lumen-primary-container text-lumen-on-primary hover:bg-lumen-primary-fixed-dim disabled:opacity-50"
        >
          <Send className="size-[18px]" />
        </Button>
        <span className={`absolute right-2 bottom-2 text-[10px] ${charClassName(remaining)}`}>
          {remaining} {remaining === 1 ? 'caractere' : 'caracteres'} restantes
        </span>
      </div>
    </div>
  );
}
