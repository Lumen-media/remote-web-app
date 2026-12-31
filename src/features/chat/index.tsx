import { useNavigate } from '@tanstack/react-router';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { Card } from '@/components/ui/card';
import { ChatComposer } from './components/ChatComposer';
import { ChatHeaderActions } from './components/ChatHeaderActions';
import { ChatMessageItem } from './components/ChatMessageItem';
import { ChatReplyBanner } from './components/ChatReplyBanner';
import { ChatUnavailable } from './components/ChatUnavailable';
import { useChatRoom } from './hooks/useChatRoom';

export function ChatPage() {
  const navigate = useNavigate();
  const chat = useChatRoom();

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-lumen-surface font-sans text-lumen-on-surface">
      <AppHeader
        connected={chat.isConnected}
        actions={
          <ChatHeaderActions
            onBack={() => navigate({ to: '/hub' })}
            onOpenSettings={() => navigate({ to: '/settings' })}
          />
        }
      />

      {/* Show unavailable only if NOT connected AND NOT connecting (still connecting = wait for auth) */}
      {!chat.chatAvailable && !chat.isConnecting ? (
        <ChatUnavailable isConnected={chat.isConnected} />
      ) : (
        <main className="flex flex-1 flex-col overflow-hidden pt-[calc(4rem+env(safe-area-inset-top,0px))] pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))]">
          <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3">
            {chat.messages.length === 0 && (
              <Card className="rounded-xl border border-dashed border-lumen-outline-variant/40 bg-transparent px-3 py-6 text-center text-[12px] leading-[18px] text-lumen-outline shadow-none">
                Nenhuma mensagem ainda. Envie a primeira!
              </Card>
            )}
            {chat.messages.map((message) => (
              <ChatMessageItem
                key={message.id}
                message={message}
                myDeviceId={chat.myDeviceId}
                active={chat.activeMessageId === message.id}
                onToggleActive={() =>
                  chat.setActiveMessageId((current) =>
                    current === message.id ? null : message.id
                  )
                }
                onReply={(target) => {
                  chat.setReplyTo(target);
                  chat.setActiveMessageId(null);
                }}
                onReaction={(messageId, emoji) => {
                  chat.handleReaction(messageId, emoji);
                  chat.setActiveMessageId(null);
                }}
              />
            ))}

            {chat.typingUsers.length > 0 && (
              <p className="px-1 font-display text-[11px] italic text-lumen-on-surface-variant">
                {chat.typingUsers.map((u) => u.sender_name || 'Alguém').join(', ')}{' '}
                {chat.typingUsers.length === 1 ? 'está digitando...' : 'estão digitando...'}
              </p>
            )}
            <div ref={chat.bottomRef} />
          </div>

          {chat.error && (
            <div className="mx-3.5 mb-1.5 rounded-lg border border-lumen-error/30 bg-lumen-error-container/30 px-3 py-2 text-[12px] leading-[18px] text-lumen-error">
              {chat.error}
            </div>
          )}

          {chat.replyTo && (
            <ChatReplyBanner
              replyTo={chat.replyTo}
              onCancel={() => chat.setReplyTo(null)}
            />
          )}

          <ChatComposer
            text={chat.text}
            hasReply={Boolean(chat.replyTo)}
            isSendingFile={chat.isSendingFile}
            fileInputRef={chat.fileInputRef}
            onTextChange={chat.handleTextChange}
            onSend={chat.handleSend}
            onFileSelected={chat.handleFileSelected}
            onAttachClick={() => chat.fileInputRef.current?.click()}
          />
        </main>
      )}

      <BottomNav active="hub" />
    </div>
  );
}
