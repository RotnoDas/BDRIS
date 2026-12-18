'use client';

import * as React from 'react';
import { ChevronDown, Info, Lock, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

export function OfficialStrip() {
  const t = useTranslations('officialStrip');
  const [expanded, setExpanded] = React.useState(false);
  const panelId = React.useId();

  return (
    <div className="no-print bg-brand-dark border-b border-white/15 text-white [html[data-contrast=high]_&]:border-white">
      <div className="bdris-container">
        <div className="flex min-h-[40px] flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1.5 text-xs sm:text-sm">
          <div className="flex min-w-0 items-center gap-2">
            <span aria-hidden="true" className="bg-accent-red h-3.5 w-1 shrink-0 rounded-full" />
            <span className="leading-snug font-medium text-white">{t('text')}</span>
            <span className="hidden rounded border border-white/30 bg-white/10 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-white sm:inline-block">
              {t('conceptTag')}
            </span>
          </div>

          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded px-2 py-1 text-xs font-semibold text-white underline decoration-white/60 underline-offset-4 hover:bg-white/10 sm:text-sm"
          >
            <span>{t('toggleLabel')}</span>
            <ChevronDown
              className={cn('h-4 w-4 transition-transform duration-150', expanded && 'rotate-180')}
              aria-hidden="true"
            />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {expanded ? (
            <motion.div
              id={panelId}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              className="overflow-hidden"
            >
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
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
