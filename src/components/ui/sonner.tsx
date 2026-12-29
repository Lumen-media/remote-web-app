'use client';

import { Toaster as SonnerToaster, type ToasterProps } from 'sonner';
import { cn } from '@/lib/utils';

export function Toaster({ className, ...props }: ToasterProps) {
  return (
    <SonnerToaster
      className={cn(
        'toaster z-[100] pointer-events-auto facet-col fixed bottom-0 left-[50%] z-auto mx-[-50%] flex w-full max-w-[42rem] items-center justify-center gap-2 bg-background/95 p-[calc(var(--spacing)*4)] shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
        className
      )}
      toastOptions={{
        classNames: {
          toast:
            'bg-popover text-popover-foreground hover:bg-popover/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
          description: 'text-popover-foreground',
          actionButton:
            'bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          cancelButton:
            'bg-muted text-muted-foreground hover:bg-muted/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          title: 'text-popover-foreground font-semibold',
        },
      }}
      {...props}
    />
  );
}