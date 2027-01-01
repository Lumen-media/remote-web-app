import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type HeaderIconButtonTone = 'surface' | 'highlight' | 'muted' | 'primary';

const TONE_CLASSES: Record<HeaderIconButtonTone, string> = {
  surface:
    'h-11 w-11 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface hover:bg-lumen-surface-container-highest hover:text-lumen-primary',
  highlight:
    'h-11 w-11 rounded-lg bg-lumen-surface-container-high text-lumen-primary-fixed-dim hover:bg-lumen-surface-container-highest hover:text-lumen-primary',
  muted:
    'h-11 w-11 rounded-lg bg-lumen-surface-container-high text-lumen-on-surface-variant hover:bg-lumen-surface-container-highest hover:text-lumen-primary',
  primary:
    'ml-0.5 h-11 w-11 shrink-0 rounded-full bg-lumen-primary text-lumen-on-primary hover:bg-lumen-primary/90',
};

interface HeaderIconButtonProps {
  label: string;
  onClick: () => void;
  tone?: HeaderIconButtonTone;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export function HeaderIconButton({
  label,
  onClick,
  tone = 'surface',
  disabled,
  className,
  children,
}: HeaderIconButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(TONE_CLASSES[tone], className)}
    >
      {children}
    </Button>
  );
}
