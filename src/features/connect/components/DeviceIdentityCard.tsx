import { Pencil, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

import { useEffect } from 'react';
import { useDebounceValue } from 'usehooks-ts';
import { Input } from '@/components/ui/input';

interface DeviceIdentityCardProps {
  deviceName: string;
  onDeviceNameChange: (value: string) => void;
  onSaveName: () => void;
}

export function DeviceIdentityCard({
  deviceName,
  onDeviceNameChange,
  onSaveName,
}: DeviceIdentityCardProps) {
  const [debouncedName] = useDebounceValue(deviceName, 500);

  useEffect(() => {
    if (debouncedName.trim()) {
      onSaveName();
    }
  }, [debouncedName, onSaveName]);

  return (
    <Card className="flex flex-col space-y-2 rounded-xl border border-lumen-outline-variant/30 bg-lumen-surface-container p-3.5 text-lumen-on-surface shadow-xl">
      <div className="flex items-center justify-between">
        <span className="font-display text-[13px] font-bold uppercase leading-4 tracking-[0.08em] text-lumen-outline">
          Identificação no Sistema
        </span>
        <span className="rounded-full bg-lumen-primary-container/20 px-2 py-0.5 text-[10px] font-bold leading-3 tracking-[0.06em] text-lumen-primary-fixed-dim">
          CLIENTE ATIVO
        </span>
      </div>
      <div className="flex items-center gap-2 rounded-lg bg-lumen-surface-container-lowest p-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lumen-surface-container-high text-lumen-primary">
          <Smartphone size={20} />
        </div>
        <Input
          value={deviceName}
          onChange={(e) => onDeviceNameChange(e.target.value)}
          placeholder="Nome do dispositivo"
          className="flex-1 border-0 bg-lumen-surface-container-low text-[14px] font-bold text-lumen-on-surface shadow-none focus-visible:ring-0"
        />
      </div>
    </Card>
  );
}
