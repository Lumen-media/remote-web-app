import { MonitorUp, RefreshCw } from 'lucide-react';
import type { RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface StreamPreviewCardProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  streamOn: boolean;
  canStream: boolean;
  streamAvailable: boolean;
  isStreaming: boolean;
  isConnecting: boolean;
  error: string | null;
  onToggleStream: () => void;
}

function previewPlaceholder({
  canStream,
  streamAvailable,
  error,
  isConnecting,
}: Pick<
  StreamPreviewCardProps,
  'canStream' | 'streamAvailable' | 'error' | 'isConnecting'
>): string {
  if (!canStream) return 'Streaming sem permissão';
  if (!streamAvailable) return 'Conecte-se para ver a prévia';
  if (error) return error;
  if (isConnecting) return 'Conectando prévia...';
  return 'Prévia desligada';
}

export function StreamPreviewCard({
  videoRef,
  streamOn,
  canStream,
  streamAvailable,
  isStreaming,
  isConnecting,
  error,
  onToggleStream,
}: StreamPreviewCardProps) {
  return (
    <Card className="flex flex-col gap-3 rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-3.5 text-lumen-on-surface shadow-xl">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MonitorUp className="size-4 text-lumen-primary" />
          <span className="font-display text-[13px] font-bold uppercase tracking-[0.08em] text-lumen-primary-fixed-dim">
            Prévia do desktop
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          onClick={onToggleStream}
          disabled={!canStream && !streamOn}
          className={`h-8 gap-1.5 rounded-lg px-2.5 font-display text-[11px] font-bold uppercase tracking-[0.1em] disabled:opacity-40 ${
            streamOn
              ? 'bg-lumen-error-container text-lumen-error hover:bg-lumen-surface-container-highest'
              : 'bg-lumen-surface-container-high text-lumen-on-surface hover:bg-lumen-surface-container-highest hover:text-lumen-primary'
          }`}
        >
          <RefreshCw className={`size-4 ${isConnecting ? 'animate-spin' : ''}`} />
          {streamOn ? 'Parar prévia' : 'Ativar prévia'}
        </Button>
      </div>

      <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border border-lumen-outline-variant/25 bg-lumen-surface-container-lowest">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 h-full w-full object-cover ${
            isStreaming ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {!isStreaming && (
          <div className="flex flex-col items-center gap-1 px-4 text-center">
            <MonitorUp className="size-6 text-lumen-outline" />
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-outline">
              {previewPlaceholder({ canStream, streamAvailable, error, isConnecting })}
            </span>
          </div>
        )}
      </div>
    </Card>
  );
}
