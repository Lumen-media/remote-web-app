'use client';

import * as React from 'react';
import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';

import { cn } from '@/lib/utils';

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

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };