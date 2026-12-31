import type { RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ManualConnectFormProps {
  ipInput: string;
  tokenInput: string;
  onIpChange: (value: string) => void;
  onTokenChange: (value: string) => void;
  ipInputRef: RefObject<HTMLInputElement | null>;
  onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  connecting: boolean;
  onSubmit: () => void;
}

export function ManualConnectForm({
  ipInput,
  tokenInput,
  onIpChange,
  onTokenChange,
  ipInputRef,
  onPaste,
  connecting,
  onSubmit,
}: ManualConnectFormProps) {
  return (
    <Card className="rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-0 text-lumen-on-surface shadow-xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="flex flex-col space-y-3 p-3.5"
      >
        <div className="space-y-1.5">
          <Label
            htmlFor="ip"
            className="font-display text-[11px] font-bold uppercase tracking-[0.08em] text-lumen-outline"
          >
            IP do Lumen Desktop (com porta)
          </Label>
          <Input
            ref={ipInputRef}
            id="ip"
            type="text"
            placeholder="192.168.1.100:8080"
            value={ipInput}
            onChange={(e) => onIpChange(e.target.value)}
            onPaste={onPaste}
            disabled={connecting}
            className="h-10 rounded-lg border-lumen-outline-variant/30 bg-lumen-surface-container-lowest px-3 text-[14px] text-lumen-on-surface placeholder:text-lumen-outline focus-visible:border-lumen-primary/60 focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>
        <div className="space-y-1.5">
          <Label
            htmlFor="token"
            className="font-display text-[11px] font-bold uppercase tracking-[0.08em] text-lumen-outline"
          >
            Token de Acesso
          </Label>
          <Input
            id="token"
            type="text"
            placeholder="token-aqui"
            value={tokenInput}
            onChange={(e) => onTokenChange(e.target.value)}
            disabled={connecting}
            className="h-10 rounded-lg border-lumen-outline-variant/30 bg-lumen-surface-container-lowest px-3 text-[14px] text-lumen-on-surface placeholder:text-lumen-outline focus-visible:border-lumen-primary/60 focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>
        <Button
          type="submit"
          disabled={connecting || !ipInput.trim() || !tokenInput.trim()}
          className="h-11 w-full rounded-lg bg-lumen-primary-container font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-lumen-on-primary hover:bg-lumen-primary-container/90 active:scale-[0.98] disabled:opacity-50"
        >
          {connecting ? 'Conectando...' : 'Conectar'}
        </Button>
      </form>
    </Card>
  );
}
