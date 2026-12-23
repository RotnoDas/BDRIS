'use client';

import * as React from 'react';
import Image from 'next/image';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { formatDigits } from '@/lib/format';

/**
 * Original Bangladesh-inspired civic visual anchor for the Homepage Hero.
 * Pairs a bespoke geometric architectural/Jamdani SVG backdrop with a crisp
 * live-styled bilingual Birth Certificate preview featuring the official BDRIS logo.
 * Lightweight, zero stock photos, High-Contrast AAA adaptive, instant SSR paint.
 */
export function HeroBangladeshIllustration() {
  const locale = useLocale() as Locale;
  const t = useTranslations('home.hero.visual');

  return (
    <div className="relative mx-auto w-full max-w-[448px] pt-14" aria-hidden="true">
      {/* Bespoke Bangladesh Civic Skyline & Jamdani Architectural Crown (clearly visible crowning the specimen) */}
      <svg
        viewBox="0 0 448 84"
        fill="none"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 w-full"
      >
        {/* Subtle heritage-gold Jamdani corner brackets */}
        <path
          d="M16 20H56M16 20V60M432 20H392M432 20V60"
          stroke="#E5C77B"
          strokeOpacity="0.65"
          strokeWidth="1.5"
        />
        {/* Rising crimson national sun-disc behind minimalist Jatiya Sangsad silhouette */}
        <circle cx="348" cy="36" r="24" fill="#C82035" fillOpacity="0.55" />
        <circle
          cx="348"
          cy="36"
          r="31"
          stroke="#E5C77B"
          strokeOpacity="0.45"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        {/* Minimalist Bangladesh Jatiya Sangsad geometric facade */}
        <path
          d="M64 76V48L90 36V76M108 76V28H154V76M170 76V14H278V76M294 76V28H340V76M356 76V36L382 48V76"
          stroke="#E5C77B"
          strokeOpacity="0.65"
          strokeWidth="1.5"
        />
        <polygon points="131,40 122,55 140,55" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1.2" />
        <circle cx="224" cy="40" r="10" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1.2" />
        <polygon points="317,40 308,55 326,55" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1.2" />
        {/* Jamdani woven diamond accent */}
        <path d="M84 12L91 19L84 26L77 19Z" stroke="#E5C77B" strokeOpacity="0.7" strokeWidth="1.2" />
      </svg>

      {/* Crisp Bilingual Sovereign Certificate Specimen Card */}
      <div className="bg-surface text-text-primary relative rounded-[var(--radius-xl)] border-2 border-[#B8892B]/65 p-3 shadow-[var(--shadow-dock)] [html[data-contrast=high]_&]:border-white">
        {/* Double heritage-gold inner certificate border */}
        <div className="rounded-[var(--radius-md)] border border-[#B8892B]/45 p-4 [html[data-contrast=high]_&]:border-white/70">
          {/* Certificate Header with subtle Jamdani surface tint */}
          <div className="nakshi-pattern border-border-subtle -mx-4 -mt-4 mb-3.5 flex items-start gap-3 rounded-t-[var(--radius-md)] border-b bg-[#F4F9F6] px-4 py-3.5 [html[data-contrast=high]_&]:bg-[#192622]">
            <span className="border-border-subtle flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-white p-0.5 shadow-[var(--shadow-xs)]">
              <Image
                src="/brand/bdris-logo.png"
                alt=""
                width={44}
                height={44}
                className="h-full w-full object-contain"
              />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-brand-primary font-serif text-sm leading-snug font-bold [html[data-contrast=high]_&]:text-white">
                {t('certHeader')}
              </p>
              <p className="text-text-secondary mt-0.5 text-[11px] leading-snug font-medium">
                {t('certSubheader')}
              </p>
            </div>
            <span className="bg-success-bg text-success border-success-border inline-flex shrink-0 items-center gap-1 rounded-[6px] border px-2 py-1 text-[11px] font-bold">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{t('verifiedBadge')}</span>
            </span>
          </div>

          {/* Segmented 17-Digit Registration Number */}
          <div>
            <p className="text-text-secondary text-[11px] font-semibold tracking-wider uppercase">
              {t('ubrnLabel')}
            </p>
            <div className="mt-1.5 grid grid-cols-4 gap-1.5 font-mono text-xs font-bold tabular-nums sm:text-sm">
              {['2001', '2691', '0432', '01181'].map((part) => (
                <div
                  key={part}
                  className="border-border-subtle bg-canvas text-text-primary rounded-[6px] border py-1.5 text-center"
                >
                  {formatDigits(part, locale)}
                </div>
              ))}
            </div>
          </div>

          {/* Sample Bilingual Identity Preview Rows */}
          <div className="border-border-subtle mt-3.5 grid grid-cols-2 gap-3 border-t pt-3.5 text-xs">
            <div>
              <p className="text-text-secondary text-[11px]">{t('nameLabel')}</p>
              <p className="text-text-primary mt-0.5 font-semibold">{t('sampleName')}</p>
            </div>
            <div>
              <p className="text-text-secondary text-[11px]">{t('dobLabel')}</p>
              <p className="text-text-primary mt-0.5 font-semibold tabular-nums">
                {t('sampleDob')}
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-text-secondary text-[11px]">{t('officeLabel')}</p>
              <p className="text-text-primary mt-0.5 font-medium">{t('sampleOffice')}</p>
            </div>
          </div>

          {/* Footer authenticity bar */}
          <div className="border-brand-tint-border bg-brand-tint/80 mt-4 flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-[11px] sm:text-xs">
            <span className="text-brand-primary inline-flex items-center gap-1.5 font-semibold whitespace-nowrap">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>{t('bilingualNote')}</span>
            </span>
            <span className="text-text-secondary shrink-0 font-medium whitespace-nowrap">
              {t('sampleTag')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
