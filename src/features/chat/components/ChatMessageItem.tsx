import { Download, FileText, Reply } from 'lucide-react';
import type { ChatMessage } from '@/api/types';
import { Button } from '@/components/ui/button';
import { formatChatTime, formatFileSize, QUICK_REACTIONS } from '../lib/chat-format';

interface ChatMessageItemProps {
  message: ChatMessage;
  myDeviceId: string | null;
  active: boolean;
  onToggleActive: () => void;
  onReply: (message: ChatMessage) => void;
  onReaction: (messageId: number, emoji: string) => void;
  onDelete?: (messageId: number) => void;
}

interface ReactionInfo {
  count: number;
  mine: boolean;
}

function summarizeReactions(
  message: ChatMessage,
  myDeviceId: string | null
): Map<string, ReactionInfo> {
  const summary = new Map<string, ReactionInfo>();
  for (const reaction of message.reactions ?? []) {
    const current = summary.get(reaction.emoji) ?? { count: 0, mine: false };
    current.count += 1;
    if (myDeviceId && reaction.sender_id === myDeviceId) current.mine = true;
    summary.set(reaction.emoji, current);
  }
  return summary;
}

export function ChatMessageItem({
  message,
  myDeviceId,
  active,
  onToggleActive,
  onReply,
  onReaction,
  onDelete,
}: ChatMessageItemProps) {
  const isOwn = Boolean(myDeviceId) && message.sender_id === myDeviceId;
  const isOperator = message.sender_type === 'operator';
  const reactionSummary = summarizeReactions(message, myDeviceId);

  const bubbleClassName = isOwn
    ? 'rounded-br-sm border-lumen-primary/30 bg-lumen-primary-container/15'
    : isOperator
      ? 'rounded-bl-sm border-lumen-outline-variant/30 bg-lumen-surface-container-high'
      : 'rounded-bl-sm border-lumen-outline-variant/25 bg-lumen-surface-container';

  return (
    <div className={`flex flex-col gap-1 ${isOwn ? 'items-end' : 'items-start'}`}>
      <span className="px-1 font-display text-[10px] font-semibold uppercase tracking-[0.06em] text-lumen-outline">
        {isOwn ? 'Você' : message.sender_name}
        {isOperator ? ' • Desktop' : ''} • {formatChatTime(message.ts)}
      </span>
      <div
        role="button"
        tabIndex={0}
        aria-label="Ações da mensagem"
        className={`max-w-[85%] cursor-pointer rounded-2xl border p-2.5 shadow-sm transition-colors ${bubbleClassName}`}
        onClick={onToggleActive}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleActive();
          }
        }}
      >
        {message.reply_to && (
          <div className="mb-1.5 rounded-lg border-l-2 border-lumen-primary/50 bg-lumen-surface-container-lowest/70 px-2 py-1">
            <span className="block font-display text-[10px] font-bold uppercase tracking-[0.06em] text-lumen-primary">
              {message.reply_to.sender_name || 'Mensagem'}
            </span>
            <span className="line-clamp-2 text-[12px] leading-4 text-lumen-on-surface-variant">
              {message.reply_to.text || message.reply_to.file?.file_name || 'Anexo'}
            </span>
          </div>
        )}

        {message.text && (
          <p className="whitespace-pre-wrap break-words text-[14px] leading-[20px] text-lumen-on-surface">
            {message.text}
          </p>
        )}

        {message.file && (
          <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-lumen-outline-variant/25 bg-lumen-surface-container-lowest/70 p-2">
            <FileText className="size-5 shrink-0 text-lumen-primary" />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[13px] font-semibold text-lumen-on-surface">
                {message.file.file_name}
              </span>
              <span className="font-display text-[10px] text-lumen-on-surface-variant">
                {formatFileSize(message.file.file_size)}
              </span>
            </div>
            {message.file.file_url && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                render={
                  <a
                    href={message.file.file_url}
                    target="_blank"
                    rel="noreferrer"
                    download={message.file.file_name}
                  />
                }
                aria-label={`Baixar ${message.file.file_name}`}
                title="Baixar arquivo"
                className="h-8 w-8 shrink-0 rounded-lg bg-lumen-surface-container-high text-lumen-primary hover:bg-lumen-surface-container-highest"
              >
                <Download className="size-4" />
              </Button>
            )}
          </div>
        )}

        {reactionSummary.size > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {[...reactionSummary.entries()].map(([emoji, info]) => (
              <button
                key={emoji}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onReaction(message.id, emoji);
                }}
                className={`flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[11px] transition-colors ${
                  info.mine
                    ? 'border-lumen-primary/50 bg-lumen-primary-container/20 text-lumen-primary'
                    : 'border-lumen-outline-variant/30 bg-lumen-surface-container-lowest/70 text-lumen-on-surface-variant'
                }`}
              >
                <span>{emoji}</span>
                <span className="font-display text-[10px] font-bold">{info.count}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {active && (
        <div className="flex items-center gap-1 rounded-full border border-lumen-outline-variant/25 bg-lumen-surface-container-lowest/90 px-1.5 py-1 shadow-lg">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Responder"
            title="Responder"
            onClick={() => onReply(message)}
            className="h-7 w-7 rounded-full text-lumen-on-surface-variant hover:bg-lumen-surface-container-high hover:text-lumen-primary"
          >
            <Reply className="size-3.5" />
          </Button>
          <span className="mx-0.5 h-4 w-px bg-lumen-outline-variant/40" />
          {QUICK_REACTIONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => onReaction(message.id, emoji)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-[15px] transition-colors hover:bg-lumen-surface-container-high"
            >
              {emoji}
            </button>
          ))}
          {isOwn || isOperator && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Excluir mensagem"
              title="Excluir mensagem"
              onClick={() => onDelete?.(message.id)}
              className="h-7 w-7 rounded-full text-lumen-on-surface-variant hover:bg-lumen-error-container hover:text-lumen-error"
            >
              <Download className="size-3.5" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
