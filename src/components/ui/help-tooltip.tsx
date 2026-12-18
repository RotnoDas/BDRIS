'use client';

import * as React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { HelpCircle, Shield } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface HelpTooltipProps {
  label: string;
  content: string;
  className?: string;
}

/**
 * Keyboard- and touch-friendly helper tooltip powered by Radix Popover.
 * Works seamlessly on mobile (tap) and desktop (click/Enter/Escape).
 */
export function HelpTooltip({ label, content, className }: HelpTooltipProps) {
  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          aria-label={label}
          className={cn(
            'text-brand-primary hover:bg-brand-tint inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors',
            className,
          )}
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          sideOffset={6}
          align="start"
          className="border-border-subtle bg-surface text-text-primary z-50 max-w-xs rounded-[var(--radius-md)] border p-3.5 text-sm leading-relaxed shadow-[var(--shadow-md)]"
        >
          {content}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export interface PrivacyReassuranceProps {
  title: string;
  body: string;
  className?: string;
}

export function PrivacyReassurance({ title, body, className }: PrivacyReassuranceProps) {
  return (
    <div
      className={cn(
        'border-brand-tint-border bg-brand-tint/70 flex items-start gap-3 rounded-[var(--radius-md)] border p-4 text-sm',
        className,
      )}
    >
      <Shield className="text-brand-primary mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="space-y-0.5">
        <p className="text-brand-dark [[data-contrast=high]_&]:text-brand-primary font-semibold">
          {title}
        </p>
        <p className="text-text-secondary">{body}</p>
      </div>
    </div>
  );
}
