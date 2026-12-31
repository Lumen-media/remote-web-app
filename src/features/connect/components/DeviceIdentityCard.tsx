import { Pencil, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface DeviceIdentityCardProps {
  deviceName: string;
  onEdit: () => void;
}

export function DeviceIdentityCard({ deviceName, onEdit }: DeviceIdentityCardProps) {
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
      <div className="flex items-center justify-between gap-2 rounded-lg bg-lumen-surface-container-lowest p-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lumen-surface-container-high text-lumen-primary">
            <Smartphone size={20} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-bold leading-[22px] text-lumen-on-surface">
              {deviceName}
            </p>
            <p className="truncate text-[12px] leading-[18px] text-lumen-on-surface-variant">
              Visível no switcher desktop
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          onClick={onEdit}
          className="h-8 shrink-0 gap-1 rounded-lg bg-lumen-surface-container-high px-2.5 text-[12px] font-semibold text-lumen-secondary hover:bg-lumen-secondary-container hover:text-lumen-secondary"
          title="Renomear dispositivo"
        >
          <Pencil className="size-[15px]" />
          <span>Editar</span>
        </Button>
      </div>
    </Card>
  );
}
