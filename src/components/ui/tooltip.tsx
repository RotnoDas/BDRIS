'use client';

import * as React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { ChevronDown, HelpCircle, Shield } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { useDevicePrivacyMode } from '@/lib/device-privacy';

export interface TooltipProps {
  /** Content shown inside the tooltip bubble */
  content: React.ReactNode;
  /** Accessible trigger element (button or interactive control) */
  children: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  className?: string;
}

/**
 * Accessible Tooltip supporting desktop hover, keyboard focus/click, and mobile tap.
 * Built on Radix Popover so touch users on low-end Android devices are never excluded.
 */
export function Tooltip({
  content,
  children,
  side = 'top',
  align = 'center',
  className,
}: TooltipProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <span
        className="inline-flex"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <PopoverPrimitive.Trigger asChild>{children}</PopoverPrimitive.Trigger>
      </span>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          side={side}
          align={align}
          sideOffset={6}
          onOpenAutoFocus={(e) => e.preventDefault()}
          className={cn(
            'border-border-subtle bg-surface text-text-primary z-50 max-w-xs rounded-[var(--radius-md)] border px-3.5 py-2.5 text-sm leading-relaxed shadow-[var(--shadow-md)]',
            className,
          )}
        >
          {content}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export interface HelpTooltipProps {
  label: string;
  content: string;
  className?: string;
}

/**
 * Keyboard- and touch-friendly helper tooltip icon button powered by Radix Popover.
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
  body?: string;
  className?: string;
}

/**
 * Compact, expandable privacy reassurance bound directly to the active device privacy mode
 * so Birth, Death, and Correction forms stay concise on mobile without hiding privacy guidance.
 */
export function PrivacyReassurance({ title, body, className }: PrivacyReassuranceProps) {
  const deviceMode = useDevicePrivacyMode();
  const tPrivacy = useTranslations('wizard.privacy');
  const tShell = useTranslations('wizard.shell');
  const summaryLine =
    deviceMode === 'shared' ? tShell('sharedModeBanner') : tShell('personalModeBanner');
  const resolvedBody =
    deviceMode === 'shared' ? tPrivacy('bodyShared') : (body ?? tPrivacy('bodyPersonal'));

  return (
    <details
      data-privacy-reassurance-mode={deviceMode}
      className={cn(
        'group/priv border-brand-tint-border bg-brand-tint/60 rounded-[10px] border px-3 py-2 text-xs sm:px-3.5 sm:py-2.5 sm:text-sm',
        className,
      )}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 outline-none [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 items-center gap-2">
          <Shield className="text-brand-primary h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 leading-snug">
            <span className="text-brand-primary font-bold">{title}:</span>{' '}
            <span className="text-text-secondary font-medium">{summaryLine}</span>
          </span>
        </span>
        <ChevronDown
          className="text-brand-primary h-4 w-4 shrink-0 transition-transform duration-150 group-open/priv:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <p className="border-brand-tint-border/70 text-text-secondary mt-2 border-t pt-2 text-xs leading-relaxed sm:text-sm">
        {resolvedBody}
      </p>
    </details>
  );
}
