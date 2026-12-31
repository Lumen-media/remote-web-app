import { Smile } from 'lucide-react';
import { Card } from '@/components/ui/card';

export function ChatUnavailable({ isConnected }: { isConnected: boolean }) {
  return (
    <main className="flex flex-1 flex-col px-3.5 pt-[calc(4rem+env(safe-area-inset-top,0px)+16px)] pb-[calc(4.5rem+env(safe-area-inset-bottom,0px)+16px)]">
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
  );
}
