'use client';

import * as React from 'react';
import { ChevronDown, Info, Lock, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

export function OfficialStrip() {
  const t = useTranslations('officialStrip');
  const [expanded, setExpanded] = React.useState(false);
  const panelId = React.useId();

  return (
    <div
      role="region"
      aria-label={t('text')}
      className="no-print bg-brand-dark border-b border-white/15 text-white [html[data-contrast=high]_&]:border-white"
    >
      {/* Subtle 3px national civic hairline */}
      <div className="civic-accent-stripe h-[3px] w-full" aria-hidden="true" />

      <div className="bdris-container">
        <div className="flex min-h-[32px] items-center justify-between gap-2 py-0.5 text-xs sm:min-h-[36px] sm:gap-4 sm:py-1 sm:text-sm">
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="bg-accent-red h-3.5 w-1 shrink-0 rounded-full"
            />
            <span className="truncate leading-snug font-medium text-white sm:hidden">
              {t('mobileText')}
            </span>
            <span className="hidden leading-snug font-medium text-white sm:inline">
              {t('text')}
            </span>
            <span className="hidden rounded border border-white/25 bg-white/10 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-white/95 md:inline-block [html[data-contrast=high]_&]:border-white">
              {t('conceptTag')}
            </span>
          </div>

          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1 rounded px-2 py-1 text-xs font-semibold text-white underline decoration-white/60 underline-offset-4 transition-colors hover:bg-white/10 sm:text-sm"
          >
            <span className="sm:hidden">{t('mobileToggleLabel')}</span>
            <span className="hidden sm:inline">{t('toggleLabel')}</span>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 transition-transform duration-200 sm:h-4 sm:w-4',
                expanded && 'rotate-180',
              )}
              aria-hidden="true"
            />
          </button>
        </div>

        <div
          id={panelId}
          aria-hidden={!expanded}
          className={cn(
            'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
            expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
          )}
        >
          <div className="overflow-hidden">
            <div className="grid gap-4 border-t border-white/15 py-4 text-sm text-white/95 md:grid-cols-2">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10">
                  <ShieldCheck className="h-4 w-4 text-white" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-white">{t('govInfoTitle')}</p>
                  <p className="text-xs leading-relaxed text-white/90 sm:text-sm">
                    {t('govInfoBody')}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10">
                  <Info className="h-4 w-4 text-white" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="flex items-center gap-1.5 font-semibold text-white">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('demoInfoTitle')}
                  </p>
                  <p className="text-xs leading-relaxed text-white/90 sm:text-sm">
                    {t('demoInfoBody')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
