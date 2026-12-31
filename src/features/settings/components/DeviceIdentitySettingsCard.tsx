import { Copy, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface DeviceIdentitySettingsCardProps {
  deviceName: string;
  deviceId: string;
  onDeviceNameChange: (value: string) => void;
  onSaveName: () => void;
  onCopyDeviceId: () => void;
}

export function DeviceIdentitySettingsCard({
  deviceName,
  deviceId,
  onDeviceNameChange,
  onSaveName,
  onCopyDeviceId,
}: DeviceIdentitySettingsCardProps) {
  return (
    <Card className="flex flex-col gap-3 rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-3.5 text-lumen-on-surface shadow-xl">
      <div className="flex items-center gap-2">
        <User className="size-4 text-lumen-primary" />
        <span className="font-display text-[13px] font-bold uppercase tracking-[0.08em] text-lumen-primary-fixed-dim">
          Identificação
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label
          htmlFor="device-name"
          className="font-display text-[11px] font-bold uppercase tracking-[0.08em] text-lumen-outline"
        >
          Nome do dispositivo
        </Label>
        <Input
          id="device-name"
          type="text"
          placeholder="Ex: Mesa de Som FOH"
          value={deviceName}
          onChange={(e) => onDeviceNameChange(e.target.value)}
          className="h-10 rounded-lg border-lumen-outline-variant/30 bg-lumen-surface-container-lowest px-3 text-[14px] text-lumen-on-surface placeholder:text-lumen-outline focus-visible:border-lumen-primary/60 focus-visible:ring-0 focus-visible:ring-offset-0"
        />
      </div>
      <div className="flex items-center justify-between gap-2 rounded-lg bg-lumen-surface-container-lowest p-2.5">
        <div className="flex min-w-0 flex-col">
          <span className="font-display text-[10px] font-bold uppercase tracking-[0.06em] text-lumen-outline">
            Device ID
          </span>
          <span className="truncate font-display text-[12px] text-lumen-on-surface-variant">
            {deviceId || '—'}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Copiar ID"
          onClick={onCopyDeviceId}
          className="h-8 w-8 shrink-0 rounded-lg bg-lumen-surface-container-high text-lumen-primary hover:bg-lumen-surface-container-highest"
        >
          <Copy className="size-4" />
        </Button>
      </div>
      <Button
        type="button"
        variant="ghost"
        onClick={onSaveName}
        className="h-10 rounded-lg bg-lumen-primary-container font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-on-primary hover:bg-lumen-primary-fixed-dim"
      >
        Salvar nome
      </Button>
    </Card>
  );
}
