import * as React from 'react';

import { cn } from '@/lib/utils';

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        'flex min-h-[44px] w-full rounded-lg border bg-lumen-surface-container-lowest px-3 py-2 text-[14px] text-lumen-on-surface transition-colors placeholder:text-lumen-outline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lumen-primary/40 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = 'Textarea';

export { Textarea };
