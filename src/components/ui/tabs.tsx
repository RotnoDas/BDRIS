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
      'flex flex-wrap items-center gap-1.5',
      variant === 'underline'
        ? 'border-brand-tint-border/80 bg-[#EDF5F1] rounded-[12px] border p-1.5 [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#101916]'
        : 'border-border-subtle bg-[#EDF5F1] inline-flex rounded-[12px] border p-1 [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#101916]',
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
      'inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[9px] px-4 py-2 text-[15px] font-semibold transition-[background-color,color,box-shadow] duration-150',
      'disabled:pointer-events-none disabled:opacity-50',
      variant === 'underline'
        ? 'text-text-secondary hover:bg-surface/65 hover:text-brand-primary data-[state=active]:bg-brand-primary data-[state=active]:text-on-brand data-[state=active]:shadow-[0_4px_12px_rgba(0,88,68,0.22)]'
        : 'text-text-secondary hover:text-text-primary data-[state=active]:bg-surface data-[state=active]:text-brand-primary data-[state=active]:shadow-[0_2px_8px_rgba(0,63,50,0.1)]',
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
