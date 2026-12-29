'use client';

import * as React from 'react';
import * as Primitive from '@radix-ui/react-progress';

import { cn } from '@/lib/utils';

const Progress = React.forwardRef<
  React.ElementRef<typeof Primitive.Root>,
  React.ComponentProps<typeof Primitive.Root> & { value?: number }
>(({ className, value = 0, children, ...props }, ref) => (
  <Primitive.Root
    ref={ref}
    className={cn(
      'relative w-full overflow-hidden rounded-full bg-muted',
      className,
    )}
    {...props}
  >
    <Primitive.Indicator
      className={cn(
        'flex-1 transition-all duration-500',
        value > 0 && 'translate-x-full',
      )}
      style={{ transform: `translateX(-${100 - value}%)` }}
    />
  </Primitive.Root>
));
Progress.displayName = 'Progress';

export { Progress };