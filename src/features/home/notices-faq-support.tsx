'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  FileText,
  Headphones,
  HelpCircle,
  Phone,
  Receipt,
  Scale,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { Locale } from '@/i18n/config';
import { formatDate } from '@/lib/format';

const RECENT_NOTICES = [
  { key: 'n1', iso: '2026-12-12', href: '/laws' },
  { key: 'n2', iso: '2026-12-05', href: '/laws' },
  { key: 'n4', iso: '2026-11-15', href: '/guides/fees-documents' },
] as const;

const IMPORTANT_RESOURCES = [
  { key: 'fees', href: '/guides/fees-documents', icon: Receipt },
  { key: 'documents', href: '/services/birth', icon: FileText },
  { key: 'laws', href: '/laws', icon: Scale },
  { key: 'process', href: '/guides/process', icon: BookOpen },
  { key: 'offices', href: '/help', icon: Building2 },
] as const;

const HOME_FAQ_ITEMS = [
  { key: 'q1', href: '/services/birth' },
  { key: 'q2', href: '/guides/fees-documents' },
  { key: 'q3', href: '/services/birth/correction' },
  { key: 'q4', href: '/services/birth/reprint' },
  { key: 'q5', href: '/track' },
] as const;

export function NoticesAndResourcesSection() {
  const locale = useLocale() as Locale;
  const tNotices = useTranslations('home.notices');
  const tRes = useTranslations('home.importantResources');

  return (
    <section
      aria-labelledby="notices-heading"
      className="bdris-container py-8 md:py-10"
    >
      <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Column (~60% / 7 cols): Latest Notices */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-brand-secondary inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
                  <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tNotices('eyebrow')}</span>
                </span>
                <span className="border-border-subtle bg-surface-subtle text-text-secondary rounded-full border px-2 py-0.5 text-[11px] font-semibold">
                  {tNotices('sampleBadge')}
                </span>
              </div>
              <h2
                id="notices-heading"
                className="text-text-primary font-serif text-[24px] leading-[1.35] font-bold md:text-[30px] md:leading-[1.32]"
              >
                {tNotices('latestTitle')}
              </h2>
            </div>

            <Link
              href="/laws"
              className="text-brand-primary hover:text-brand-secondary inline-flex min-h-[44px] items-center gap-1 text-sm font-bold underline-offset-4 hover:underline"
            >
              <span>{tNotices('viewAllShort')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="border-border-subtle bg-surface divide-border-subtle divide-y overflow-hidden rounded-[14px] border shadow-[var(--shadow-xs)]">
            {RECENT_NOTICES.map(({ key, iso, href }) => {
              const [y, m, d] = iso.split('-').map(Number);
              const dateObj = new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1);
              return (
                <Link
                  key={key}
                  href={href}
                  className="group hover:bg-brand-tint/35 flex items-start justify-between gap-4 px-4 py-3.5 transition-colors sm:px-5"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="border-brand-tint-border bg-brand-tint text-brand-primary rounded-[6px] border px-2 py-0.5 text-[11px] font-bold">
                        {tNotices(`items.${key}.tag`)}
                      </span>
                      <time
                        dateTime={iso}
                        className="text-text-secondary text-xs font-medium tabular-nums"
                      >
                        {formatDate(dateObj, locale)}
                      </time>
                    </div>
                    <h3 className="text-text-primary group-hover:text-brand-primary text-[15px] leading-snug font-bold transition-colors sm:text-base">
                      {tNotices(`items.${key}.title`)}
                    </h3>
                  </div>

                  <ArrowRight
                    className="text-brand-primary mt-1.5 h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right Column (~40% / 5 cols): Important Information & Guides */}
        <div className="space-y-4 lg:col-span-5">
          <div className="space-y-1">
            <span className="text-brand-secondary inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tRes('eyebrow')}</span>
            </span>
            <h2 className="text-text-primary font-serif text-[24px] leading-[1.35] font-bold md:text-[30px] md:leading-[1.32]">
              {tRes('title')}
            </h2>
          </div>

          <div className="border-border-subtle bg-surface divide-border-subtle divide-y overflow-hidden rounded-[14px] border shadow-[var(--shadow-xs)]">
            {IMPORTANT_RESOURCES.map(({ key, href, icon: Icon }) => (
              <Link
                key={key}
                href={href}
                className="group hover:bg-brand-tint/35 flex min-h-[54px] items-center gap-3.5 px-4 py-2.5 transition-colors sm:px-5"
              >
                <span className="border-brand-tint-border bg-brand-tint/70 text-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border transition-colors">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="text-text-primary group-hover:text-brand-primary block text-sm font-bold transition-colors sm:text-[15px]">
                    {tRes(`items.${key}.title`)}
                  </span>
                  <span className="text-text-secondary line-clamp-1 block text-xs">
                    {tRes(`items.${key}.desc`)}
                  </span>
                </div>
                <ArrowRight
                  className="text-brand-primary h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqAndSupportSection() {
  const tFaq = useTranslations('home.faq5');
  const tSupport = useTranslations('home.supportBanner');

  return (
    <section
      aria-labelledby="faq-heading"
      className="border-border-subtle bg-surface border-t py-8 md:py-10"
    >
      <div className="bdris-container space-y-7">
        {/* 3. FREQUENTLY ASKED QUESTIONS (Max 5 Useful Questions) */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <span className="text-brand-secondary inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tFaq('eyebrow')}</span>
              </span>
              <h2
                id="faq-heading"
                className="text-text-primary font-serif text-[24px] leading-[1.38] font-bold md:text-[30px] md:leading-[1.34]"
              >
                {tFaq('title')}
              </h2>
            </div>

            <Link
              href="/guides/faq"
              className="text-brand-primary hover:text-brand-secondary inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold underline-offset-4 hover:underline"
            >
              <span>{tFaq('moreHelpLink')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="border-border-subtle bg-canvas/50 rounded-[14px] border px-5 py-2 sm:px-6">
            <Accordion type="single" collapsible defaultValue="q1">
              {HOME_FAQ_ITEMS.map(({ key, href }) => (
                <AccordionItem key={key} value={key}>
                  <AccordionTrigger className="py-3.5 text-left text-[15px] font-bold sm:text-base">
                    {tFaq(`items.${key}.q`)}
                  </AccordionTrigger>
                  <AccordionContent className="pb-3.5">
                    <div className="space-y-2.5 text-sm leading-relaxed">
                      <p className="text-text-secondary">{tFaq(`items.${key}.a`)}</p>
                      <Link
                        href={href}
                        className="text-brand-primary hover:text-brand-secondary inline-flex items-center gap-1 text-xs font-bold underline-offset-4 hover:underline"
                      >
                        <span>{tFaq(`items.${key}.linkLabel`)}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>

        {/* 4. COMPACT DARK EMERALD CITIZEN SUPPORT BANNER */}
        <div
          aria-labelledby="citizen-support-heading"
          className="nakshi-pattern-dark bg-brand-dark rounded-[16px] border border-[#E5C77B]/35 px-5 py-6 text-white shadow-[var(--shadow-sm)] sm:px-7 sm:py-7 [html[data-contrast=high]_&]:border-2 [html[data-contrast=high]_&]:border-white"
        >
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="space-y-1.5 lg:col-span-4">
              <h2
                id="citizen-support-heading"
                className="font-serif text-2xl leading-snug font-bold text-white sm:text-[28px]"
              >
                {tSupport('title')}
              </h2>
              <p className="text-sm leading-relaxed text-white/85 sm:text-[15px]">
                {tSupport('subtitle')}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:col-span-8">
              {[
                { key: 'helpline', href: '/help', icon: Phone },
                { key: 'contact', href: '/help', icon: Headphones },
                { key: 'offices', href: '/services/birth', icon: Building2 },
              ].map(({ key, href, icon: Icon }) => (
                <Link
                  key={key}
                  href={href}
                  className="group flex min-h-[70px] items-center gap-3 rounded-[12px] border border-white/20 bg-[#002E23]/75 px-3.5 py-3 transition-all duration-150 hover:border-[#E5C77B]/80 hover:bg-[#00281E]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-[#E5C77B]/40 bg-white/10 text-[#E5C77B]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block text-sm leading-snug font-bold text-white">
                      {tSupport(`options.${key}.title`)}
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-white/80">
                      {tSupport(`options.${key}.meta`)}
                    </span>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#E5C77B] transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
