'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, CheckCircle2, ClipboardCheck, Globe2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { CivicIllustration, type CivicIllustrationName } from '@/components/ui/civic-illustration';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Locale } from '@/i18n/config';
import { formatNumber } from '@/lib/format';

const STEPS: readonly {
  key: 'apply' | 'otp' | 'office' | 'collect';
  ill: CivicIllustrationName;
}[] = [
  { key: 'apply', ill: 'how-apply' },
  { key: 'otp', ill: 'how-otp' },
  { key: 'office', ill: 'how-office' },
  { key: 'collect', ill: 'how-collect' },
];

export function HowToApplyView() {
  const locale = useLocale() as Locale;
  const t = useTranslations('guidesHub.howToApply');
  const tHome = useTranslations('home.howItWorks');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb
            items={[
              { label: tCommon('home'), href: '/' },
              { label: tNav('guides'), href: '/guides' },
              { label: t('pageTitle') },
            ]}
          />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Hero */}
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

            <div className="flex flex-wrap gap-2.5">
              <Button
                asChild
                size="sm"
                className="min-h-[44px] rounded-full bg-white px-4 text-[#003F32] hover:bg-[#EAF5F0] [html[data-contrast=high]_&]:bg-white [html[data-contrast=high]_&]:text-black"
              >
                <Link href="/services/birth/apply">
                  <span>{t('startBirthBtn')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="min-h-[44px] rounded-full border-white/35 bg-white/10 px-4 text-white hover:bg-white/20 hover:text-white"
              >
                <Link href="/services/death/apply">
                  <span>{t('startDeathBtn')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Elevated 4-Step Illustrated Journey + 12-Col Channel/Packet Grid */}
      <div className="bdris-container relative z-10 -mt-9 space-y-8">
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {STEPS.map(({ key, ill }, idx) => (
            <li
              key={key}
              className="border-brand-tint-border/90 bg-surface relative flex flex-col overflow-hidden rounded-[18px] border p-5 shadow-[0_12px_34px_-10px_rgba(0,63,50,0.14)] [html[data-contrast=high]_&]:border-white"
            >
              <div
                aria-hidden="true"
                className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
              />
              <span className="border-brand-tint-border bg-brand-tint text-brand-primary mb-3.5 inline-flex w-fit items-center rounded-full border px-3 py-1 text-xs font-bold tabular-nums">
                {tHome('stepPrefix')} {formatNumber(idx + 1, locale)}
              </span>
              <div className="bg-[#F2F8F5] mb-4 flex items-center justify-center rounded-[12px] border border-[#DCEAE4] p-4 [html[data-contrast=high]_&]:bg-[#101916]">
                <CivicIllustration name={ill} className="h-20" />
              </div>
              <h2 className="text-text-primary font-serif text-base font-bold sm:text-lg">
                {t(`steps.${key}.title`)}
              </h2>
              <p className="text-text-secondary mt-2 text-sm leading-relaxed">
                {t(`steps.${key}.desc`)}
              </p>
            </li>
          ))}
        </ol>

        {/* Balanced 12-Col Domestic/Abroad Guidance + Office Submission Packet */}
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border p-5 shadow-[0_12px_34px_-10px_rgba(0,63,50,0.12)] sm:p-6 lg:col-span-6 [html[data-contrast=high]_&]:border-white">
            <Tabs defaultValue="domestic">
              <TabsList variant="underline" className="w-full">
                <TabsTrigger value="domestic" variant="underline" className="flex-1">
                  <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('domesticTab')}</span>
                </TabsTrigger>
                <TabsTrigger value="abroad" variant="underline" className="flex-1">
                  <Globe2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('abroadTab')}</span>
                </TabsTrigger>
              </TabsList>
              <TabsContent value="domestic" className="pt-5">
                <p className="text-text-secondary rounded-[12px] border border-[#DCEAE4] bg-[#F6FAF8] p-4 text-sm leading-relaxed sm:text-base [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]">
                  {t('domesticSummary')}
                </p>
              </TabsContent>
              <TabsContent value="abroad" className="pt-5">
                <p className="text-text-secondary rounded-[12px] border border-[#DCEAE4] bg-[#F6FAF8] p-4 text-sm leading-relaxed sm:text-base [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]">
                  {t('abroadSummary')}
                </p>
              </TabsContent>
            </Tabs>
          </div>

          <section className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_34px_-10px_rgba(0,63,50,0.12)] lg:col-span-6 [html[data-contrast=high]_&]:border-white">
            <div className="nakshi-pattern-dark bg-brand-dark flex items-center gap-3 px-5 py-4 text-white sm:px-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#E5C77B]/45 bg-white/10 text-[#E5C77B]">
                <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="font-serif text-lg font-bold text-white sm:text-xl">
                {t('officePacketTitle')}
              </h2>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <ul className="space-y-2.5 text-sm sm:text-base">
                {(['p1', 'p2', 'p3', 'p4'] as const).map((pk) => (
                  <li
                    key={pk}
                    className="flex items-start gap-2.5 rounded-[11px] border border-[#DCEAE4] bg-[#F6FAF8] px-3.5 py-2.5 text-text-primary [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]"
                  >
                    <CheckCircle2
                      className="text-success mt-0.5 h-4.5 w-4.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="leading-snug">{t(pk)}</span>
                  </li>
                ))}
              </ul>

              <div className="border-border-subtle flex flex-wrap gap-2.5 border-t pt-4">
                <Button asChild variant="primary" className="rounded-[11px]">
                  <Link href="/services/birth/apply">
                    <span>{t('startBirthBtn')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="secondary" className="rounded-[11px]">
                  <Link href="/services/death/apply">
                    <span>{t('startDeathBtn')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
