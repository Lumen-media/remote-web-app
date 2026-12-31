import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { ChatMessage } from '@/api/types';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { useChatStore } from '@/stores/useChatStore';
import { usePermission } from '@/stores/useConnectionStore';
import { BLOCKED_EXTENSIONS, getExtension, MAX_FILE_SIZE } from '../lib/chat-format';

export function useChatRoom() {
  const { isConnected, isConnecting, send } = useLumenSocket();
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

  // Track whether we've already attempted to load history for this connection
  const historyLoadedRef = useRef<boolean>(false);

  // While connecting, consider chatAvailable as false (will update once connected)
  const chatAvailable = isConnected && canChat;

  useEffect(() => {
    // On mount or when connection establishes, load history if not already loaded
    if (isConnected && canChat && !historyLoadedRef.current) {
      historyLoadedRef.current = true;
      send({ event: 'chat_history', limit: 100 });
      setError(null);
    }
  }, [isConnected, canChat, send, setError]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on new messages or typing changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length, typingUsers.length]);

  const lastMessageIdRef = useRef<number | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on new messages
  useEffect(() => {
    if (!chatAvailable) return;
    const lastId = messages[messages.length - 1]?.id ?? null;
    if (lastId === null || lastId === lastMessageIdRef.current) return;
    lastMessageIdRef.current = lastId;
    if (lastId > lastReadId) {
      send({ event: 'chat_read', last_read_id: lastId });
      setLastReadId(lastId);
    }
  }, [chatAvailable, lastReadId, send, setLastReadId]);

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

  const clearComposer = () => {
    setText('');
    setReplyTo(null);
    setActiveMessageId(null);
    stopTyping();
  };

  const handleSend = () => {
    const value = text.trim();
    if (!value || !chatAvailable) return;
    send({
      event: 'chat_send',
      text: value,
      reply_to_id: replyTo?.id,
    });
    clearComposer();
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
      clearComposer();
      setIsSendingFile(false);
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

  return {
    isConnected,
    isConnecting,
    chatAvailable,
    messages,
    typingUsers,
    error,
    myDeviceId,
    text,
    replyTo,
    setReplyTo,
    activeMessageId,
    setActiveMessageId,
    isSendingFile,
    fileInputRef,
    bottomRef,
    handleTextChange,
    handleSend,
    handleFileSelected,
    handleReaction,
  };
}
