'use client';

import * as React from 'react';
import Link from 'next/link';
import { LayoutDashboard, LogIn } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  DEFAULT_FONT_PX,
  MAX_FONT_PX,
  MIN_FONT_PX,
  usePreferences,
} from '@/features/accessibility/preferences-provider';
import { UniversalAccessIcon } from '@/features/accessibility/universal-access-icon';
import { cn } from '@/lib/cn';
import { useDemoSession } from '@/lib/demo-auth';
import { formatDigits, formatNumber } from '@/lib/format';

export function UtilityBar() {
  const t = useTranslations('utilityBar');
  const session = useDemoSession();
  const {
    locale,
    fontSizePx,
    fontSizePercent,
    decreaseTextScale,
    resetTextScale,
    increaseTextScale,
    activeA11yCount,
    a11yPanelOpen,
    setA11yPanelOpen,
  } = usePreferences();

  return (
    <div
      role="region"
      aria-label={t('regionLabel')}
      className="no-print border-border-subtle bg-surface-subtle text-text-primary border-b"
    >
      <div className="bdris-container flex flex-wrap items-center justify-between gap-2 py-1 text-sm">
        {/* Left (Desktop >= md): Quick Text Size + myGov-style Universal Accessibility Drawer Trigger */}
        <div className="hidden min-w-0 flex-wrap items-center gap-2 md:flex">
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
              disabled={fontSizePx <= MIN_FONT_PX}
              className="border-border-subtle bg-surface text-text-primary hover:border-brand-primary inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-[6px] border px-2 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 [html[data-contrast=high]_&]:border-white/60 [html[data-contrast=high]_&]:disabled:opacity-65"
            >
              <span aria-hidden="true">{t('textDecrease')}</span>
              <span className="sr-only">{t('textDecreaseAria')}</span>
            </button>
            <button
              type="button"
              onClick={resetTextScale}
              aria-pressed={fontSizePx === DEFAULT_FONT_PX}
              className={cn(
                'inline-flex min-h-[34px] min-w-[44px] cursor-pointer items-center justify-center gap-1 rounded-[6px] border px-2 text-xs font-bold tabular-nums transition-colors',
                fontSizePx === DEFAULT_FONT_PX
                  ? 'border-brand-primary bg-brand-tint text-brand-primary'
                  : 'border-brand-primary/45 bg-brand-tint/60 text-brand-primary hover:border-brand-primary',
              )}
            >
              <span aria-hidden="true">
                {fontSizePx === DEFAULT_FONT_PX
                  ? t('textReset')
                  : formatDigits(fontSizePercent, locale)}
              </span>
              <span className="sr-only">{t('textResetAria')}</span>
            </button>
            <button
              type="button"
              onClick={increaseTextScale}
              disabled={fontSizePx >= MAX_FONT_PX}
              aria-pressed={fontSizePx > DEFAULT_FONT_PX}
              className={cn(
                'inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center gap-1 rounded-[6px] border px-2 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                fontSizePx > DEFAULT_FONT_PX
                  ? 'border-brand-primary bg-brand-tint text-brand-primary'
                  : 'border-border-subtle bg-surface text-text-primary hover:border-brand-primary',
              )}
            >
              <span aria-hidden="true">{t('textIncrease')}</span>
              <span className="sr-only">{t('textIncreaseAria')}</span>
            </button>
          </div>

          <span className="bg-border-subtle h-4 w-px" aria-hidden="true" />

          <button
            type="button"
            data-a11y-trigger="utility"
            onClick={() => setA11yPanelOpen(!a11yPanelOpen)}
            aria-expanded={a11yPanelOpen}
            aria-controls="bdris-a11y-ribbon"
            className={cn(
              'inline-flex min-h-[34px] cursor-pointer items-center gap-2 rounded-full border py-1 pr-3 pl-1.5 text-xs font-bold transition-all duration-150',
              a11yPanelOpen
                ? 'border-brand-primary bg-brand-primary text-on-brand shadow-[var(--shadow-xs)]'
                : activeA11yCount > 0
                  ? 'border-brand-primary bg-brand-tint text-brand-primary shadow-[var(--shadow-xs)]'
                  : 'border-brand-primary/35 bg-surface text-brand-primary hover:border-brand-primary hover:bg-brand-tint',
            )}
          >
            <UniversalAccessIcon
              variant={a11yPanelOpen ? 'inverted' : 'filled'}
              className="h-6 w-6"
            />
            <span>{t('accessibilityShort')}</span>
            {activeA11yCount > 0 ? (
              <span
                className={cn(
                  'inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums',
                  a11yPanelOpen
                    ? 'bg-[#E5C77B] text-[#003E30]'
                    : 'bg-brand-primary text-on-brand',
                )}
              >
                {formatNumber(activeA11yCount, locale)}
              </span>
            ) : null}
          </button>
        </div>

        {/* Left (Mobile < md): Direct myGov-style Universal Access pill trigger */}
        <div className="flex min-w-0 items-center md:hidden">
          <button
            type="button"
            data-a11y-trigger="utility"
            onClick={() => setA11yPanelOpen(!a11yPanelOpen)}
            aria-expanded={a11yPanelOpen}
            aria-controls="bdris-a11y-ribbon"
            className={cn(
              'inline-flex min-h-[40px] max-w-full cursor-pointer items-center gap-2 rounded-full border py-1 pr-3 pl-1.5 text-xs font-bold transition-colors',
              a11yPanelOpen
                ? 'border-brand-primary bg-brand-primary text-on-brand'
                : activeA11yCount > 0
                  ? 'border-brand-primary bg-brand-tint text-brand-primary'
                  : 'border-brand-primary/35 bg-surface text-brand-primary hover:border-brand-primary',
            )}
          >
            <UniversalAccessIcon
              variant={a11yPanelOpen ? 'inverted' : 'filled'}
              className="h-6 w-6"
            />
            <span>{t('accessibilityShort')}</span>
            {activeA11yCount > 0 ? (
              <span
                className={cn(
                  'inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums',
                  a11yPanelOpen
                    ? 'bg-[#E5C77B] text-[#003E30]'
                    : 'bg-brand-primary text-on-brand',
                )}
              >
                {formatNumber(activeA11yCount, locale)}
              </span>
            ) : null}
          </button>
        </div>

        {/* Right: Account link */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          {session ? (
            <Link
              href="/dashboard"
              className="border-brand-primary/35 bg-brand-tint text-brand-primary hover:border-brand-primary inline-flex min-h-[40px] max-w-full items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-bold transition-colors md:min-h-[34px]"
            >
              <LayoutDashboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="break-words">{t('myApplications')}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="border-border-subtle bg-surface text-text-primary hover:border-brand-primary hover:text-brand-primary inline-flex min-h-[40px] max-w-full items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-semibold transition-colors md:min-h-[34px]"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="break-words">{t('login')}</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
