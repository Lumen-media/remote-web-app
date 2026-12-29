import { createRoute, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  Download,
  FileText,
  Paperclip,
  Reply,
  Send,
  Smile,
  User,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { ChatMessage } from '@/api/types';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { useChatStore } from '@/stores/useChatStore';
import { usePermission } from '@/stores/useConnectionStore';

import { Route as RootRoute } from '../__root';

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/chat',
  component: ChatPage,
});

const QUICK_REACTIONS = ['👍', '❤️', '😂', '🙏', '🎉'];

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const BLOCKED_EXTENSIONS = [
  '.exe',
  '.bat',
  '.cmd',
  '.com',
  '.msi',
  '.scr',
  '.pif',
  '.ps1',
  '.vbs',
  '.js',
  '.hta',
  '.cpl',
  '.lnk',
  '.inf',
  '.reg',
];

function formatChatTime(ts: number): string {
  return new Date(ts * 1000).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatFileSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getExtension(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  return dot >= 0 ? fileName.slice(dot).toLowerCase() : '';
}

function ChatPage() {
  const navigate = useNavigate();
  const { isConnected, send } = useLumenSocket();
  const canChat = usePermission('chat');
  const { messages, typingUsers, error, lastReadId, setLastReadId, setError } = useChatStore();

  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [activeMessageId, setActiveMessageId] = useState<number | null>(null);
  const [isSendingFile, setIsSendingFile] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typingSentRef = useRef(false);

  const myDeviceId =
    typeof window !== 'undefined' ? localStorage.getItem('lumen-device-id') : null;

  const chatAvailable = isConnected && canChat;

  // Request history when chat becomes available
  useEffect(() => {
    if (chatAvailable) {
      send({ event: 'chat_history', limit: 100 });
      setError(null);
    }
  }, [chatAvailable, send, setError]);

  // Auto scroll to bottom on new messages/typing
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length, typingUsers.length]);

  // Mark messages as read
  useEffect(() => {
    if (!chatAvailable || messages.length === 0) return;
    const lastId = messages[messages.length - 1].id;
    if (lastId > lastReadId) {
      send({ event: 'chat_read', last_read_id: lastId });
      setLastReadId(lastId);
    }
  }, [chatAvailable, messages, lastReadId, send, setLastReadId]);

  // Stop typing on unmount
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      if (typingSentRef.current) {
        send({ event: 'chat_typing', is_typing: false });
      }
    };
  }, [send]);

  const stopTyping = () => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    if (typingSentRef.current) {
      typingSentRef.current = false;
      send({ event: 'chat_typing', is_typing: false });
    }
  };

  const handleTextChange = (value: string) => {
    setText(value);
    if (!chatAvailable) return;
    if (!value.trim()) {
      stopTyping();
      return;
    }
    if (!typingSentRef.current) {
      typingSentRef.current = true;
      send({ event: 'chat_typing', is_typing: true });
    }
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      typingSentRef.current = false;
      send({ event: 'chat_typing', is_typing: false });
      typingTimerRef.current = null;
    }, 2000);
  };

  const handleSend = () => {
    const value = text.trim();
    if (!value || !chatAvailable) return;
    send({
      event: 'chat_send',
      text: value,
      reply_to_id: replyTo?.id,
    });
    setText('');
    setReplyTo(null);
    setActiveMessageId(null);
    stopTyping();
  };

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !chatAvailable) return;

    if (file.size > MAX_FILE_SIZE) {
      toast.error('Arquivo muito grande (máx. 25 MB)');
      return;
    }
    if (BLOCKED_EXTENSIONS.includes(getExtension(file.name))) {
      toast.error('Tipo de arquivo bloqueado');
      return;
    }

    setIsSendingFile(true);
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      send({
        event: 'chat_file_send',
        file_name: file.name,
        data: base64,
        text: text.trim() || undefined,
        reply_to_id: replyTo?.id,
      });
      setText('');
      setReplyTo(null);
      setActiveMessageId(null);
      setIsSendingFile(false);
      stopTyping();
    };
    reader.onerror = () => {
      toast.error('Falha ao ler o arquivo');
      setIsSendingFile(false);
    };
    reader.readAsDataURL(file);
  };

  const handleReaction = (messageId: number, emoji: string) => {
    if (!chatAvailable) return;
    send({ event: 'chat_reaction', message_id: messageId, emoji });
  };

  const renderMessage = (message: ChatMessage) => {
    const isOwn = Boolean(myDeviceId) && message.sender_id === myDeviceId;
    const isOperator = message.sender_type === 'operator';
    const reactions = message.reactions ?? [];
    const reactionSummary = new Map<string, { count: number; mine: boolean }>();
    for (const reaction of reactions) {
      const current = reactionSummary.get(reaction.emoji) ?? { count: 0, mine: false };
      current.count += 1;
      if (myDeviceId && reaction.sender_id === myDeviceId) current.mine = true;
      reactionSummary.set(reaction.emoji, current);
    }

    return (
      <div
        key={message.id}
        className={`flex flex-col gap-1 ${isOwn ? 'items-end' : 'items-start'}`}
      >
        <span className="px-1 font-display text-[10px] font-semibold uppercase tracking-[0.06em] text-lumen-outline">
          {isOwn ? 'Você' : message.sender_name}
          {isOperator ? ' • Desktop' : ''} • {formatChatTime(message.ts)}
        </span>
        <div
          className={`max-w-[85%] cursor-pointer rounded-2xl border p-2.5 shadow-sm transition-colors ${
            isOwn
              ? 'rounded-br-sm border-lumen-primary/30 bg-lumen-primary-container/15'
              : isOperator
                ? 'rounded-bl-sm border-lumen-outline-variant/30 bg-lumen-surface-container-high'
                : 'rounded-bl-sm border-lumen-outline-variant/25 bg-lumen-surface-container'
          }`}
          onClick={() =>
            setActiveMessageId((current) => (current === message.id ? null : message.id))
          }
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
                    handleReaction(message.id, emoji);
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

        {activeMessageId === message.id && (
          <div className="flex items-center gap-1 rounded-full border border-lumen-outline-variant/25 bg-lumen-surface-container-lowest/90 px-1.5 py-1 shadow-lg">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Responder"
              title="Responder"
              onClick={() => {
                setReplyTo(message);
                setActiveMessageId(null);
              }}
              className="h-7 w-7 rounded-full text-lumen-on-surface-variant hover:bg-lumen-surface-container-high hover:text-lumen-primary"
            >
              <Reply className="size-3.5" />
            </Button>
            <span className="mx-0.5 h-4 w-px bg-lumen-outline-variant/40" />
            {QUICK_REACTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  handleReaction(message.id, emoji);
                  setActiveMessageId(null);
                }}
                className="flex h-7 w-7 items-center justify-center rounded-full text-[15px] transition-colors hover:bg-lumen-surface-container-high"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-lumen-surface font-sans text-lumen-on-surface">
      <AppHeader
        connected={isConnected}
        actions={
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Voltar ao Hub"
              title="Voltar ao Hub"
              onClick={() => navigate({ to: '/hub/page' })}
              className="h-9 w-9 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface hover:bg-lumen-surface-container-highest hover:text-lumen-primary"
            >
              <ArrowLeft className="size-[18px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Configurações do dispositivo"
              title="Configurações do dispositivo"
              onClick={() => navigate({ to: '/settings/page' })}
              className="ml-0.5 h-9 w-9 shrink-0 rounded-full bg-lumen-primary text-lumen-on-primary hover:bg-lumen-primary/90"
            >
              <User className="size-[18px]" />
            </Button>
          </>
        }
      />

      {!chatAvailable ? (
        <main
          className="flex flex-1 flex-col px-3.5"
          style={{
            paddingTop: 'calc(4rem + env(safe-area-inset-top, 0px) + 16px)',
            paddingBottom: 'calc(4.5rem + env(safe-area-inset-bottom, 0px) + 16px)',
          }}
        >
          <Card className="flex flex-col items-center gap-2 rounded-xl border-lumen-outline-variant/30 bg-lumen-surface-container p-6 text-center text-lumen-on-surface shadow-xl">
            <Smile className="size-8 text-lumen-primary" />
            <h2 className="text-[16px] font-semibold text-lumen-on-surface">Chat</h2>
            <p className="text-[13px] leading-[18px] text-lumen-on-surface-variant">
              {!isConnected
                ? 'Conecte-se ao Lumen Desktop para usar o chat.'
                : 'Seu dispositivo não tem permissão de chat no Lumen Desktop.'}
            </p>
          </Card>
        </main>
      ) : (
        <main
          className="flex flex-1 flex-col overflow-hidden"
          style={{
            paddingTop: 'calc(4rem + env(safe-area-inset-top, 0px))',
            paddingBottom: 'calc(4.5rem + env(safe-area-inset-bottom, 0px))',
          }}
        >
          <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3">
            {messages.length === 0 && (
              <Card className="rounded-xl border border-dashed border-lumen-outline-variant/40 bg-transparent px-3 py-6 text-center text-[12px] leading-[18px] text-lumen-outline shadow-none">
                Nenhuma mensagem ainda. Envie a primeira!
              </Card>
            )}
            {messages.map(renderMessage)}

            {typingUsers.length > 0 && (
              <p className="px-1 font-display text-[11px] italic text-lumen-on-surface-variant">
                {typingUsers.map((u) => u.sender_name || 'Alguém').join(', ')}{' '}
                {typingUsers.length === 1 ? 'está digitando...' : 'estão digitando...'}
              </p>
            )}
            <div ref={bottomRef} />
          </div>

          {error && (
            <div className="mx-3.5 mb-1.5 rounded-lg border border-lumen-error/30 bg-lumen-error-container/30 px-3 py-2 text-[12px] leading-[18px] text-lumen-error">
              {error}
            </div>
          )}

          {replyTo && (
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
                onClick={() => setReplyTo(null)}
                className="h-7 w-7 shrink-0 rounded-lg text-lumen-on-surface-variant hover:bg-lumen-surface-container-high"
              >
                <X className="size-4" />
              </Button>
            </div>
          )}

          <div className="border-t border-lumen-outline-variant/25 bg-lumen-surface-container-lowest/90 p-2.5 backdrop-blur-xl">
            <div className="flex items-end gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Anexar arquivo"
                title="Anexar arquivo"
                disabled={isSendingFile}
                onClick={() => fileInputRef.current?.click()}
                className="h-10 w-10 shrink-0 rounded-lg bg-lumen-surface-container-high text-lumen-secondary hover:bg-lumen-surface-container-highest hover:text-lumen-primary disabled:opacity-50"
              >
                <Paperclip className="size-[18px]" />
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileSelected}
              />
              <Textarea
                value={text}
                onChange={(e) => handleTextChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                rows={1}
                placeholder={replyTo ? 'Responder...' : 'Mensagem...'}
                className="max-h-28 min-h-[40px] flex-1 resize-none rounded-xl border-lumen-outline-variant/30 bg-lumen-surface-container-low py-2"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Enviar mensagem"
                title="Enviar"
                disabled={!text.trim() || isSendingFile}
                onClick={handleSend}
                className="h-10 w-10 shrink-0 rounded-lg bg-lumen-primary-container text-lumen-on-primary hover:bg-lumen-primary-fixed-dim disabled:opacity-50"
              >
                <Send className="size-[18px]" />
              </Button>
            </div>
          </div>
        </main>
      )}

      <BottomNav active="hub" />
    </div>
  );
}
