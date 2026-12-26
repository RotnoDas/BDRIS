'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  CircleHelp,
  FileSpreadsheet,
  Receipt,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { FeeDocumentFinder } from '@/components/ui/fee-document-finder';

export function GuidesHubView() {
  const t = useTranslations('guidesHub');
  const tHomeFee = useTranslations('home.feeSection');
  const tCommon = useTranslations('common');

  const cards = [
    {
      href: '/guides/process',
      icon: BookOpenCheck,
      title: t('cardProcessTitle'),
      desc: t('cardProcessDesc'),
    },
    {
      href: '/guides/fees-documents',
      icon: FileSpreadsheet,
      title: t('cardFeesTitle'),
      desc: t('cardFeesDesc'),
    },
    {
      href: '/guides/faq',
      icon: CircleHelp,
      title: t('cardFaqTitle'),
      desc: t('cardFaqDesc'),
    },
    {
      href: '/laws/statistics',
      icon: BarChart3,
      title: t('cardStatsTitle'),
      desc: t('cardStatsDesc'),
    },
  ] as const;

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: t('pageTitle') }]} />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Hero with Overlapping Dock Space */}
      <section className="no-print nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#B8892B]/65 text-white [html[data-contrast=high]_&]:border-white">
        <div className="bdris-container pt-7 pb-14 md:pt-9 md:pb-16">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/95">
                <span aria-hidden="true" className="bg-accent-red h-2 w-2 shrink-0 rounded-full" />
                <span>{tCommon('conceptNote')}</span>
              </div>
              <h1 className="heading-display text-white">{t('pageTitle')}</h1>
              <p className="max-w-[62ch] text-sm leading-relaxed text-white/88 sm:text-base">
                {t('pageLead')}
              </p>
            </div>

            {/* Quick Section Jump Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <a
                href="#guides-fee-finder-heading"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E5C77B]/45 bg-white/10 px-3.5 py-1.5 text-white transition-colors hover:bg-white/20"
              >
                <Receipt className="h-3.5 w-3.5 text-[#E5C77B]" aria-hidden="true" />
                <span>{tHomeFee('title')}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Elevated Workspace */}
      <div className="bdris-container relative z-10 -mt-9 space-y-8">
        {/* 01. Four Elevated Guide & Resource Tiles */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {cards.map(({ href, icon: Icon, title, desc }) => (
            <Link
              key={href}
              href={href}
              className="group border-brand-tint-border/90 bg-surface hover:border-brand-primary relative flex h-full flex-col justify-between overflow-hidden rounded-[16px] border p-5 shadow-[0_12px_32px_-10px_rgba(0,63,50,0.14)] transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-1 hover:shadow-[0_16px_36px_-10px_rgba(0,88,68,0.2)] [html[data-contrast=high]_&]:border-white"
            >
              <div
                aria-hidden="true"
                className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B] opacity-85 transition-opacity group-hover:opacity-100"
              />

              <div className="space-y-3 pt-1">
                <div className="bg-brand-tint text-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand flex h-11 w-11 items-center justify-center rounded-[11px] transition-colors duration-150">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="text-text-primary group-hover:text-brand-primary font-serif text-lg leading-snug font-bold transition-colors [html[data-contrast=high]_&]:group-hover:text-white">
                  {title}
                </h2>
                <p className="text-text-secondary text-sm leading-relaxed">{desc}</p>
              </div>

              <div className="border-border-subtle mt-5 flex items-center justify-between border-t pt-3 text-sm font-bold text-brand-primary [html[data-contrast=high]_&]:text-white">
                <span>{t('openGuide')}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>

        {/* 02. Immersive Sovereign Fee & Document Finder Dossier */}
        <section
          aria-labelledby="guides-fee-finder-heading"
          className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white"
        >
          <div className="nakshi-pattern border-border-subtle bg-[#EFF7F3] border-b px-5 py-4 sm:px-6 sm:py-5 [html[data-contrast=high]_&]:bg-[#101916]">
            <div className="flex items-start gap-3">
              <span className="bg-brand-primary text-on-brand mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] shadow-xs">
                <Receipt className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="max-w-2xl space-y-0.5">
                <h2
                  id="guides-fee-finder-heading"
                  className="text-text-primary scroll-mt-24 font-serif text-xl font-bold sm:text-2xl"
                >
                  {tHomeFee('title')}
                </h2>
                <p className="text-text-secondary text-sm leading-relaxed sm:text-base">
                  {tHomeFee('subtitle')}
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            <FeeDocumentFinder />
          </div>
        </section>
      </div>
    </div>
  );
}
