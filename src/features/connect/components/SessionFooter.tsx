import { ShieldCheck } from 'lucide-react';

export function SessionFooter({ sessionId }: { sessionId?: string }) {
  return (
    <div className="flex items-center justify-between px-2 pt-1 font-display text-[10px] font-bold leading-3 tracking-[0.06em] text-lumen-outline">
      <span className="flex items-center gap-1">
        <ShieldCheck size={13} /> PAREAMENTO POR TOKEN ÚNICO
      </span>
      <span>SESSÃO: {sessionId ? `#${sessionId}` : '—'}</span>
    </div>
  );
}
