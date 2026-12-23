'use client';

import * as React from 'react';
import Image from 'next/image';
import { Globe } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { usePreferences } from '@/features/accessibility/preferences-provider';
import { cn } from '@/lib/cn';

export function OfficialStrip() {
  const t = useTranslations('officialStrip');
  const tUtility = useTranslations('utilityBar');
  const { locale, setLocale } = usePreferences();

  return (
    <div
      role="region"
      aria-label={t('text')}
      className="no-print bg-brand-dark border-b border-white/15 text-white [html[data-contrast=high]_&]:border-white"
    >
      {/* Subtle 3px national civic hairline */}
      <div className="civic-accent-stripe h-[3px] w-full" aria-hidden="true" />

      <div className="bdris-container">
        <div className="flex min-h-[42px] items-center justify-between gap-2 py-1 text-xs sm:min-h-[46px] sm:gap-3 sm:py-1.5">
          {/* Left: Official Government Seal + Republic & Office Title (challenge.gov.bd style) */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white p-[1px] shadow-[var(--shadow-xs)] sm:h-7 sm:w-7">
              <Image
                src="/brand/bd-gov-seal.webp"
                alt={t('sealAlt')}
                width={26}
                height={26}
                sizes="28px"
                loading="eager"
                className="h-full w-full rounded-full object-contain"
              />
            </span>

            {/* Mobile (< md): concise primary government title */}
            <span className="truncate text-xs leading-snug font-semibold text-white md:hidden">
              {t('mobileText')}
            </span>

            {/* Desktop (>= md): Government · Office & Division */}
            <p className="hidden min-w-0 items-center gap-2 text-xs leading-snug text-white md:flex lg:text-[13px]">
              <span className="shrink-0 font-semibold text-white">{t('govName')}</span>
              <span aria-hidden="true" className="shrink-0 text-white/55">
                ·
              </span>
              <span className="truncate font-normal text-white/90">{t('agencyName')}</span>
            </p>
          </div>

          {/* Right: Refined Segmented Bilingual Switcher (বাংলা | English) */}
          <div className="flex shrink-0 items-center">
            <div
              role="group"
              aria-label={tUtility('languageLabel')}
              className="inline-flex items-center gap-0.5 rounded-full border border-white/25 bg-[#00281F]/85 p-0.5 shadow-inner [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-black"
            >
              <Globe
                className="ml-2 mr-1 hidden h-3.5 w-3.5 shrink-0 text-[#E5C77B] sm:block [html[data-contrast=high]_&]:text-white"
                aria-hidden="true"
              />
              <button
                type="button"
                lang="bn"
                aria-pressed={locale === 'bn'}
                onClick={() => setLocale('bn')}
                className={cn(
                  'inline-flex min-h-[28px] cursor-pointer items-center justify-center rounded-full px-2.5 text-xs transition-all duration-150 sm:min-h-[30px] sm:px-3',
                  locale === 'bn'
                    ? 'bg-white font-bold text-[#003E30] shadow-[0_1px_2px_rgba(0,0,0,0.2)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                    : 'font-medium text-white/85 hover:bg-white/10 hover:text-white',
                )}
              >
                {tUtility('switchToBangla')}
              </button>
              <button
                type="button"
                lang="en"
                aria-pressed={locale === 'en'}
                onClick={() => setLocale('en')}
                className={cn(
                  'inline-flex min-h-[28px] cursor-pointer items-center justify-center rounded-full px-2.5 text-xs transition-all duration-150 sm:min-h-[30px] sm:px-3',
                  locale === 'en'
                    ? 'bg-white font-bold text-[#003E30] shadow-[0_1px_2px_rgba(0,0,0,0.2)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                    : 'font-medium text-white/85 hover:bg-white/10 hover:text-white',
                )}
              >
                <span className="sm:hidden" aria-hidden="true">
                  EN
                </span>
                <span className="sr-only sm:not-sr-only">{tUtility('switchToEnglish')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
