'use client';

import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { FormalMount } from './sovereign-motion';
import { cn } from '@/lib/cn';

export const Tabs = TabsPrimitive.Root;

export interface TabsListProps extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> {
  variant?: 'underline' | 'segmented';
}

export const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  TabsListProps
>(({ className, variant = 'underline', ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      'flex flex-wrap items-center gap-1',
      variant === 'underline'
        ? 'border-border-subtle border-b'
        : 'border-border-subtle bg-surface-subtle inline-flex rounded-[var(--radius-md)] border p-1',
      className,
    )}
    {...props}
  />
));
TabsList.displayName = 'TabsList';

export interface TabsTriggerProps extends React.ComponentPropsWithoutRef<
  typeof TabsPrimitive.Trigger
> {
  variant?: 'underline' | 'segmented';
}

export const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  TabsTriggerProps
>(({ className, variant = 'underline', ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      'inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 px-4 py-2 text-base font-semibold transition-colors duration-150',
      'disabled:pointer-events-none disabled:opacity-50',
      variant === 'underline'
        ? 'text-text-secondary hover:text-brand-primary data-[state=active]:border-brand-primary data-[state=active]:text-brand-primary relative -mb-px border-b-[3px] border-transparent'
        : 'text-text-secondary hover:text-text-primary data-[state=active]:bg-surface data-[state=active]:text-brand-primary rounded-[6px] data-[state=active]:shadow-[var(--shadow-xs)]',
      className,
    )}
    {...props}
  />
));
TabsTrigger.displayName = 'TabsTrigger';

export const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <TabsPrimitive.Content ref={ref} className={cn('pt-5 outline-none', className)} {...props}>
    <FormalMount variant="fade-up">{children}</FormalMount>
  </TabsPrimitive.Content>
));
TabsContent.displayName = 'TabsContent';
