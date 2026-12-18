'use client';

import * as React from 'react';
import Link from 'next/link';
import { Contrast, Globe, LayoutDashboard, LogIn } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { usePreferences } from '@/features/accessibility/preferences-provider';
import { cn } from '@/lib/cn';
import { useDemoSession } from '@/lib/demo-auth';

export function UtilityBar() {
  const t = useTranslations('utilityBar');
  const session = useDemoSession();
  const {
    locale,
    toggleLocale,
    contrast,
    toggleContrast,
    textScale,
    decreaseTextScale,
    resetTextScale,
    increaseTextScale,
  } = usePreferences();

  return (
    <div
      role="region"
      aria-label={t('regionLabel')}
      className="no-print border-border-subtle bg-surface-subtle text-text-primary border-b"
    >
      <div className="bdris-container flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-1.5 text-sm">
        {/* Left: Text scale + High contrast */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div
            className="inline-flex items-center gap-1"
            role="group"
            aria-label={t('textSizeLabel')}
          >
            <span className="text-text-secondary mr-1 hidden text-xs font-medium md:inline">
              {t('textSizeLabel')}:
            </span>
            <button
              type="button"
              onClick={decreaseTextScale}
              disabled={textScale === 'md'}
              className={cn(
                'border-border-subtle bg-surface text-text-primary hover:border-brand-primary inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-[6px] border px-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-45',
              )}
            >
              <span aria-hidden="true">{t('textDecrease')}</span>
              <span className="sr-only">{t('textDecreaseAria')}</span>
            </button>
            <button
              type="button"
              onClick={resetTextScale}
              aria-pressed={textScale === 'md'}
              className={cn(
                'inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-[6px] border px-2 text-xs font-bold',
                textScale === 'md'
                  ? 'border-brand-primary bg-brand-tint text-brand-dark [[data-contrast=high]_&]:text-brand-primary'
                  : 'border-border-subtle bg-surface text-text-primary hover:border-brand-primary',
              )}
            >
              <span aria-hidden="true">{t('textReset')}</span>
              <span className="sr-only">{t('textResetAria')}</span>
            </button>
            <button
              type="button"
              onClick={increaseTextScale}
              disabled={textScale === 'xl'}
              className={cn(
                'border-border-subtle bg-surface text-text-primary hover:border-brand-primary inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-[6px] border px-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-45',
              )}
            >
              <span aria-hidden="true">{t('textIncrease')}</span>
              <span className="sr-only">{t('textIncreaseAria')}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={toggleContrast}
            aria-pressed={contrast === 'high'}
            className={cn(
              'inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-semibold transition-colors',
              contrast === 'high'
                ? 'border-brand-primary bg-brand-primary text-on-brand'
                : 'border-border-subtle bg-surface text-text-primary hover:border-brand-primary',
            )}
          >
            <Contrast className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{contrast === 'high' ? t('contrastStandard') : t('contrastLabel')}</span>
          </button>
        </div>

        {/* Right: Language toggle + Registrar Login */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleLocale}
            className="border-brand-primary/40 bg-surface text-brand-dark hover:bg-brand-tint [[data-contrast=high]_&]:border-brand-primary [[data-contrast=high]_&]:text-brand-primary inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-3 text-xs font-bold"
          >
            <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{locale === 'bn' ? t('switchToEnglish') : t('switchToBangla')}</span>
            <span className="sr-only"> — {t('languageLabel')}</span>
          </button>

          {session ? (
            <Link
              href="/dashboard"
              className="border-brand-primary/40 bg-brand-tint text-brand-dark hover:border-brand-primary [[data-contrast=high]_&]:text-brand-primary inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-bold"
            >
              <LayoutDashboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('myApplications')}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="border-border-subtle bg-surface text-text-secondary hover:border-brand-primary hover:text-brand-primary inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-semibold"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('login')}</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
