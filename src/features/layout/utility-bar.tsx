'use client';

import * as React from 'react';
import Link from 'next/link';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Contrast, Globe, LayoutDashboard, LogIn, SlidersHorizontal, Type } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { usePreferences } from '@/features/accessibility/preferences-provider';
import { cn } from '@/lib/cn';
import { useDemoSession } from '@/lib/demo-auth';
import { formatDigits } from '@/lib/format';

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

  const hasCustomDisplay = contrast === 'high' || textScale !== 'md';

  return (
    <div
      role="region"
      aria-label={t('regionLabel')}
      className="no-print border-border-subtle bg-surface-subtle text-text-primary border-b"
    >
      <div className="bdris-container flex items-center justify-between gap-2 py-1 text-sm">
        {/* Left: Desktop inline A11y controls */}
        <div className="hidden items-center gap-3 md:flex">
          <div
            className="inline-flex items-center gap-1"
            role="group"
            aria-label={t('textSizeLabel')}
          >
            <span className="text-text-secondary mr-1 text-xs font-medium">
              {t('textSizeLabel')}:
            </span>
            <button
              type="button"
              onClick={decreaseTextScale}
              disabled={textScale === 'md'}
              className="border-border-subtle bg-surface text-text-primary hover:border-brand-primary inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-[6px] border px-2 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 [html[data-contrast=high]_&]:border-white/60 [html[data-contrast=high]_&]:disabled:opacity-65"
            >
              <span aria-hidden="true">{t('textDecrease')}</span>
              <span className="sr-only">{t('textDecreaseAria')}</span>
            </button>
            <button
              type="button"
              onClick={resetTextScale}
              aria-pressed={textScale === 'md'}
              className={cn(
                'inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-[6px] border px-2 text-xs font-bold transition-colors',
                textScale === 'md'
                  ? 'border-brand-primary bg-brand-tint text-brand-primary'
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
              aria-pressed={textScale !== 'md'}
              className={cn(
                'inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center gap-1 rounded-[6px] border px-2 text-xs font-bold transition-colors disabled:cursor-not-allowed',
                textScale !== 'md'
                  ? 'border-brand-primary bg-brand-tint text-brand-primary disabled:opacity-90'
                  : 'border-border-subtle bg-surface text-text-primary hover:border-brand-primary',
              )}
            >
              <span aria-hidden="true">
                {t('textIncrease')}
                {textScale === 'lg'
                  ? ` · ${formatDigits('112%', locale)}`
                  : textScale === 'xl'
                    ? ` · ${formatDigits('125%', locale)}`
                    : ''}
              </span>
              <span className="sr-only">{t('textIncreaseAria')}</span>
            </button>
          </div>

          <span className="bg-border-subtle h-4 w-px" aria-hidden="true" />

          <button
            type="button"
            onClick={toggleContrast}
            aria-pressed={contrast === 'high'}
            className={cn(
              'inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-semibold transition-colors',
              contrast === 'high'
                ? 'border-brand-primary bg-brand-primary text-on-brand'
                : 'border-border-subtle bg-surface text-text-primary hover:border-brand-primary',
            )}
          >
            <Contrast className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{contrast === 'high' ? t('contrastStandard') : t('contrastLabel')}</span>
          </button>
        </div>

        {/* Left (Mobile < 768px): Single compact Accessibility Popover saving ~60px above the fold */}
        <div className="flex items-center md:hidden">
          <PopoverPrimitive.Root>
            <PopoverPrimitive.Trigger asChild>
              <button
                type="button"
                aria-label={t('accessibilityAria')}
                className={cn(
                  'inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-semibold transition-colors',
                  hasCustomDisplay
                    ? 'border-brand-primary bg-brand-tint text-brand-primary'
                    : 'border-border-subtle bg-surface text-text-primary hover:border-brand-primary',
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('accessibilityLabel')}</span>
              </button>
            </PopoverPrimitive.Trigger>
            <PopoverPrimitive.Portal>
              <PopoverPrimitive.Content
                align="start"
                sideOffset={6}
                className="border-border-subtle bg-surface text-text-primary z-50 w-[272px] rounded-[var(--radius-md)] border p-4 shadow-[var(--shadow-md)]"
              >
                <p className="text-text-primary mb-3 text-xs font-bold tracking-wider uppercase">
                  {t('accessibilityTitle')}
                </p>

                <div className="space-y-3">
                  <div>
                    <p className="text-text-secondary mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                      <Type className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('textSizeLabel')}
                    </p>
                    <div
                      className="grid grid-cols-3 gap-1.5"
                      role="group"
                      aria-label={t('textSizeLabel')}
                    >
                      <button
                        type="button"
                        onClick={decreaseTextScale}
                        disabled={textScale === 'md'}
                        className="border-border-subtle bg-canvas text-text-primary hover:border-brand-primary inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[6px] border text-sm font-bold disabled:opacity-45"
                      >
                        <span aria-hidden="true">{t('textDecrease')}</span>
                        <span className="sr-only">{t('textDecreaseAria')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={resetTextScale}
                        aria-pressed={textScale === 'md'}
                        className={cn(
                          'inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[6px] border text-sm font-bold',
                          textScale === 'md'
                            ? 'border-brand-primary bg-brand-tint text-brand-primary'
                            : 'border-border-subtle bg-canvas text-text-primary',
                        )}
                      >
                        <span aria-hidden="true">{t('textReset')}</span>
                        <span className="sr-only">{t('textResetAria')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={increaseTextScale}
                        disabled={textScale === 'xl'}
                        className="border-border-subtle bg-canvas text-text-primary hover:border-brand-primary inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[6px] border text-sm font-bold disabled:opacity-45"
                      >
                        <span aria-hidden="true">{t('textIncrease')}</span>
                        <span className="sr-only">{t('textIncreaseAria')}</span>
                      </button>
                    </div>
                  </div>

                  <div className="border-border-subtle border-t pt-3">
                    <button
                      type="button"
                      onClick={toggleContrast}
                      aria-pressed={contrast === 'high'}
                      className={cn(
                        'inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-[6px] border px-3 text-sm font-semibold transition-colors',
                        contrast === 'high'
                          ? 'border-brand-primary bg-brand-primary text-on-brand'
                          : 'border-border-strong bg-surface text-text-primary hover:border-brand-primary',
                      )}
                    >
                      <Contrast className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {contrast === 'high' ? t('contrastStandard') : t('contrastLabel')}
                      </span>
                    </button>
                  </div>
                </div>
              </PopoverPrimitive.Content>
            </PopoverPrimitive.Portal>
          </PopoverPrimitive.Root>
        </div>

        {/* Right: Language switcher + Account link */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={toggleLocale}
            className="border-brand-primary/35 bg-surface text-brand-primary hover:border-brand-primary hover:bg-brand-tint inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-bold transition-colors md:min-h-[34px] md:px-3"
          >
            <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{locale === 'bn' ? t('switchToEnglish') : t('switchToBangla')}</span>
            <span className="sr-only"> — {t('languageLabel')}</span>
          </button>

          {session ? (
            <Link
              href="/dashboard"
              className="border-brand-primary/35 bg-brand-tint text-brand-primary hover:border-brand-primary inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-bold transition-colors md:min-h-[34px]"
            >
              <LayoutDashboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('myApplications')}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="border-border-subtle bg-surface text-text-primary hover:border-brand-primary hover:text-brand-primary inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-semibold transition-colors md:min-h-[34px]"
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
