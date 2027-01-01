'use client';

import * as React from 'react';
import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';

import { cn } from '@/lib/utils';

/**
 * Sliding indicator for a tab list / nav bar.
 *
 * Ported from Lumen desktop (`src/components/ui/tabs.tsx`): it measures the element marked
 * `[data-slot="tabs-trigger"][data-active]` inside the same positioned parent and moves
 * `left`/`width`/`opacity` to it. Differences from the desktop version: no `animejs`
 * dependency — the same 250ms `outCubic` tween runs as a CSS transition — and it hides
 * itself when no trigger is active.
 *
 * The nav bar owning the indicator lives in the root layout, so the indicator element is
 * never unmounted and a plain CSS transition slides it between tabs.
 */
function TabsIndicator({ className }: { className?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const readyRef = React.useRef(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let frame = 0;
    let shouldAnimate = true;
    let observedElements = new Set<Element>();

    const update = () => {
      const list = el.parentElement;
      if (!list) return;

      const active = list.querySelector<HTMLElement>('[data-slot="tabs-trigger"][data-active]');
      if (!active) {
        el.style.opacity = '0';
        readyRef.current = false;
        return;
      }

      const anchor = el.offsetParent instanceof HTMLElement ? el.offsetParent : list;
      const anchorRect = anchor.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      const left = activeRect.left - anchorRect.left;
      const width = activeRect.width;

      const isFirstMeasure = !readyRef.current;

      if (isFirstMeasure || !shouldAnimate) {
        el.style.transition = 'none';
        el.style.opacity = '1';
        el.style.left = `${left}px`;
        el.style.width = `${width}px`;
        // Flush the layout change before restoring the transition, so resizes snap instead of tweening.
        void el.offsetWidth;
        el.style.transition = '';
        readyRef.current = true;
        return;
      }

      el.style.opacity = '1';
      el.style.left = `${left}px`;
      el.style.width = `${width}px`;
    };

    const scheduleUpdate = (animateChange = true) => {
      shouldAnimate = animateChange;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    const resizeObserver = new ResizeObserver(() => scheduleUpdate(false));
    const handleWindowResize = () => scheduleUpdate(false);
    window.addEventListener('resize', handleWindowResize);

    const observeLayoutElements = () => {
      const list = el.parentElement;
      if (!list) return;

      const nextObserved = new Set<Element>([list]);
      if (el.offsetParent) nextObserved.add(el.offsetParent);

      list.querySelectorAll<HTMLElement>('[data-slot="tabs-trigger"]').forEach((trigger) => {
        nextObserved.add(trigger);
      });

      observedElements.forEach((element) => {
        if (!nextObserved.has(element)) resizeObserver.unobserve(element);
      });

      nextObserved.forEach((element) => {
        if (!observedElements.has(element)) resizeObserver.observe(element);
      });

      observedElements = nextObserved;
    };

    observeLayoutElements();
    scheduleUpdate(false);

    const observer = new MutationObserver(() => {
      observeLayoutElements();
      scheduleUpdate();
    });
    const list = el.parentElement;
    if (list) {
      observer.observe(list, {
        childList: true,
        subtree: true,
        attributeFilter: ['data-active'],
      });
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', handleWindowResize);
      observer.disconnect();
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute left-0 rounded-full transition-[left,width,opacity] duration-[250ms] ease-[cubic-bezier(0.215,0.61,0.355,1)] motion-reduce:transition-none',
        className,
      )}
      style={{ opacity: 0, left: 0, width: 0 }}
    />
  );
}

const tabsListVariants = {
  default: 'bg-muted',
  line: 'gap-1 bg-transparent',
};

function Tabs({
  className,
  orientation = 'horizontal',
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      className={cn('group/tabs flex gap-2', String(className || ''))}
      {...props}
    />
  );
}

function TabsList({
  className,
  variant = 'default',
  ...props
}: TabsPrimitive.List.Props & { variant?: 'default' | 'line' }) {
  return (
    <TabsPrimitive.List
      className={cn(tabsListVariants[variant] || '', String(className || ''))}
      {...props}
    />
  );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      className={cn('inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm font-medium transition-colors', String(className || ''))}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      className={cn('focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2', String(className || ''))}
      {...props}
    />
  );
}

export { Tabs, TabsIndicator, TabsList, TabsTrigger, TabsContent, tabsListVariants };