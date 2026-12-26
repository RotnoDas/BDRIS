'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ArrowRight, Baby, FilePenLine, HeartHandshake, Printer, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

export type GenericServiceAction = 'correction' | 'reprint';

export interface ServiceTypePickerDialogProps {
  action: GenericServiceAction | null;
  onOpenChange: (open: boolean) => void;
}

const SERVICE_ROUTES: Record<GenericServiceAction, { birth: string; death: string }> = {
  correction: {
    birth: '/services/birth/correction',
    death: '/services/death/correction',
  },
  reprint: {
    birth: '/services/birth/reprint',
    death: '/services/death/reprint',
  },
};

/**
 * Accessible Desktop Modal / Mobile Bottom Sheet for generic Correction & Reprint actions.
 * Supports Escape, focus trapping, automatic Radix focus restoration to opener,
 * and ArrowUp/ArrowDown keyboard selection between Birth and Death registration.
 */
export function ServiceTypePickerDialog({
  action,
  onOpenChange,
}: ServiceTypePickerDialogProps) {
  const router = useRouter();
  const t = useTranslations('servicePicker');
  const birthBtnRef = React.useRef<HTMLButtonElement>(null);
  const deathBtnRef = React.useRef<HTMLButtonElement>(null);

  const open = action !== null;
  const activeAction: GenericServiceAction = action ?? 'correction';
  const routes = SERVICE_ROUTES[activeAction];
  const HeaderIcon = activeAction === 'reprint' ? Printer : FilePenLine;

  const choose = (target: 'birth' | 'death') => {
    onOpenChange(false);
    router.push(routes[target]);
  };

  const handleOptionKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    current: 'birth' | 'death',
  ) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      (current === 'birth' ? deathBtnRef : birthBtnRef).current?.focus();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      (current === 'death' ? birthBtnRef : deathBtnRef).current?.focus();
    }
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="no-print fixed inset-0 z-50 bg-[#071A14]/60 backdrop-blur-[2px] data-[state=open]:animate-[bdris-fade-slide-down_180ms_ease-out]" />
        <DialogPrimitive.Content
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            birthBtnRef.current?.focus();
          }}
          className={cn(
            'no-print border-border-subtle bg-surface text-text-primary fixed z-50 w-full border shadow-[var(--shadow-dock)] outline-none [html[data-contrast=high]_&]:border-2 [html[data-contrast=high]_&]:border-white',
            // Mobile: accessible bottom sheet
            'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-[20px] pb-6',
            // Desktop: centered formal modal
            'sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[16px] sm:pb-0',
          )}
        >
          {/* Mobile bottom-sheet drag-handle visual cue */}
          <div className="flex justify-center pt-2.5 pb-1 sm:hidden" aria-hidden="true">
            <span className="bg-border-strong/50 h-1.5 w-11 rounded-full" />
          </div>

          <div className="border-border-subtle flex items-start justify-between gap-3 border-b px-5 py-4 sm:px-6">
            <div className="flex items-start gap-3">
              <span className="bg-brand-tint text-brand-primary mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]">
                <HeaderIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="space-y-0.5">
                <DialogPrimitive.Title className="text-text-primary font-serif text-lg font-bold sm:text-xl">
                  {t(`${activeAction}.title`)}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="text-text-secondary text-sm">
                  {t(`${activeAction}.subtitle`)}
                </DialogPrimitive.Description>
              </div>
            </div>

            <DialogPrimitive.Close
              aria-label={t('closeAria')}
              className="border-border-subtle bg-canvas text-text-secondary hover:border-brand-primary hover:text-brand-primary flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          <div className="space-y-3 p-5 sm:p-6">
            <button
              ref={birthBtnRef}
              type="button"
              onClick={() => choose('birth')}
              onKeyDown={(e) => handleOptionKeyDown(e, 'birth')}
              className="group border-border-subtle bg-canvas hover:border-brand-primary hover:bg-brand-tint/45 flex min-h-[72px] w-full cursor-pointer items-center gap-4 rounded-[12px] border-[1.5px] p-4 text-left transition-colors"
            >
              <span className="border-brand-tint-border bg-brand-tint text-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border transition-colors">
                <Baby className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 space-y-0.5">
                <span className="text-text-primary group-hover:text-brand-primary block text-base font-bold">
                  {t('birthLabel')}
                </span>
                <span className="text-text-secondary block text-xs leading-relaxed sm:text-sm">
                  {t(`${activeAction}.birthDesc`)}
                </span>
              </div>
              <ArrowRight
                className="text-brand-primary h-5 w-5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            <button
              ref={deathBtnRef}
              type="button"
              onClick={() => choose('death')}
              onKeyDown={(e) => handleOptionKeyDown(e, 'death')}
              className="group border-border-subtle bg-canvas hover:border-brand-primary hover:bg-brand-tint/45 flex min-h-[72px] w-full cursor-pointer items-center gap-4 rounded-[12px] border-[1.5px] p-4 text-left transition-colors"
            >
              <span className="border-brand-tint-border bg-brand-tint text-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border transition-colors">
                <HeartHandshake className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 space-y-0.5">
                <span className="text-text-primary group-hover:text-brand-primary block text-base font-bold">
                  {t('deathLabel')}
                </span>
                <span className="text-text-secondary block text-xs leading-relaxed sm:text-sm">
                  {t(`${activeAction}.deathDesc`)}
                </span>
              </div>
              <ArrowRight
                className="text-brand-primary h-5 w-5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
