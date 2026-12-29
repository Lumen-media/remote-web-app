'use client';

import * as Primitive from '@radix-ui/react-slider';

import { cn } from '@/lib/utils';

const Slider = (props: Primitive.SliderProps) => (
  <Primitive.Root
    className={cn('relative flex w-full touch-none select-none items-center', props.className || '')}
    {...props}
  >
    <Primitive.Track className="relative h-1.5 grow overflow-hidden rounded-full bg-lumen-surface-container-highest">
      <Primitive.Range className="absolute h-full rounded-full bg-lumen-primary-container" />
    </Primitive.Track>
    <Primitive.Thumb className="block h-3.5 w-3.5 rounded-full border border-lumen-primary/60 bg-lumen-primary shadow-[0_0_6px_rgba(0,211,242,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lumen-primary/50" />
  </Primitive.Root>
);

Slider.displayName = 'Slider';

export { Slider };
