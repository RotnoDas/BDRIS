'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Baby,
  Bell,
  FileCheck2,
  FilePenLine,
  FileSearch,
  HeartHandshake,
  Phone,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CivicIllustration, type CivicIllustrationName } from '@/components/ui/civic-illustration';
import { CountUpStat } from '@/components/ui/count-up-stat';
import { FeeDocumentFinder } from '@/components/ui/fee-document-finder';
import { StatusChip, type StatusChipVariant } from '@/components/ui/status-chip';
import type { Locale } from '@/i18n/config';
import { formatDate, formatNumber } from '@/lib/format';
import { QuickVerifyWidget } from './quick-verify-widget';

interface TaskCardConfig {
  key: 'birthApply' | 'deathApply' | 'track' | 'verify' | 'correction' | 'reprint';
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: StatusChipVariant;
}

const HERO_TASKS: readonly TaskCardConfig[] = [
  { key: 'birthApply', href: '/services/birth/apply', icon: Baby, badge: 'online' },
  { key: 'deathApply', href: '/services/death/apply', icon: HeartHandshake, badge: 'online' },
  { key: 'track', href: '/track', icon: FileSearch, badge: 'online' },
  { key: 'verify', href: '/verify', icon: ShieldCheck, badge: 'online' },
  { key: 'correction', href: '/services/birth/correction', icon: FilePenLine, badge: 'online' },
  { key: 'reprint', href: '/services/birth/reprint', icon: Printer, badge: 'officeAssisted' },
] as const;

interface JourneyStepConfig {
  key: 'apply' | 'otp' | 'office' | 'collect';
  illustration: CivicIllustrationName;
}

const JOURNEY_STEPS: readonly JourneyStepConfig[] = [
  { key: 'apply', illustration: 'how-apply' },
  { key: 'otp', illustration: 'how-otp' },
  { key: 'office', illustration: 'how-office' },
  { key: 'collect', illustration: 'how-collect' },
] as const;

const NOTICES = [
  { key: 'n1', iso: '2026-12-12' },
  { key: 'n2', iso: '2026-12-05' },
  { key: 'n3', iso: '2026-11-28' },
] as const;

const BUILT_ROUTES = new Set([
  '/',
  '/track',
  '/verify',
  '/design-system',
  '/services/birth/apply',
  '/services/death/apply',
  '/pay',
]);

export function HomeLanding() {
  const locale = useLocale() as Locale;
  const t = useTranslations('home');

  return (
    <div className="pb-12">
      {/* 1. HERO SECTION — Immediate SSR paint for high Mobile Lighthouse LCP */}
      <section className="nakshi-pattern border-border-subtle bg-surface border-b">
        <div className="bdris-container py-10 md:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <StatusChip variant="online" label={t('hero.badge')} />
                <StatusChip variant="demo" />
              </div>
              <h1 className="heading-display text-brand-dark [[data-contrast=high]_&]:text-white">
                {t('hero.title')}
              </h1>
              <p className="text-text-secondary max-w-[65ch] text-base md:text-lg">
                {t('hero.subtitle')}
              </p>
              <p className="text-brand-dark [[data-contrast=high]_&]:text-brand-primary flex items-center gap-2 pt-1 text-sm font-medium">
                <FileCheck2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('hero.trustNote')}</span>
              </p>
            </div>

            <div className="hidden lg:col-span-4 lg:block">
              <CivicIllustration name="hero-registry" className="mx-auto max-w-[340px]" />
            </div>
          </div>

          {/* "What would you like to do?" 6-Tile Task Selector */}
          <div className="mt-8 space-y-4">
            <h2 className="text-text-primary text-lg font-bold sm:text-xl">
              {t('hero.taskHeading')}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {HERO_TASKS.map(({ key, href, icon: Icon, badge }) => (
                <Link
                  key={key}
                  href={href}
                  prefetch={BUILT_ROUTES.has(href) ? undefined : false}
                  className="group border-border-subtle bg-surface hover:border-brand-primary flex flex-col justify-between gap-4 rounded-[var(--radius-lg)] border p-5 shadow-[var(--shadow-xs)] transition-all duration-150 hover:shadow-[var(--shadow-sm)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="bg-brand-tint text-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] transition-colors duration-150">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <StatusChip variant={badge} className="px-2.5 py-0.5 text-xs" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-text-primary group-hover:text-brand-primary flex items-center justify-between gap-2 text-base font-bold sm:text-lg">
                      <span>{t(`hero.tasks.${key}.title`)}</span>
                      <ArrowRight
                        className="text-brand-primary h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </h3>
                    <p className="text-text-secondary text-sm">{t(`hero.tasks.${key}.desc`)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. INLINE QUICK-VERIFY WIDGET */}
      <QuickVerifyWidget />

      {/* 3. HOW IT WORKS — 4-Step Illustrated Journey */}
      <section
        aria-labelledby="how-it-works-heading"
        className="border-border-subtle bg-surface border-y py-12 md:py-16"
      >
        <div className="bdris-container space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 id="how-it-works-heading" className="heading-section text-text-primary">
              {t('howItWorks.title')}
            </h2>
            <p className="text-text-secondary">{t('howItWorks.subtitle')}</p>
          </div>

          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {JOURNEY_STEPS.map(({ key, illustration }, index) => (
              <li
                key={key}
                className="border-border-subtle bg-canvas flex flex-col rounded-[var(--radius-lg)] border p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="border-brand-tint-border bg-brand-tint text-brand-dark [[data-contrast=high]_&]:text-brand-primary inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold tabular-nums">
                    {t('howItWorks.stepPrefix')} {formatNumber(index + 1, locale)}
                  </span>
                </div>
                <div className="bg-surface mb-4 flex items-center justify-center rounded-[var(--radius-md)] p-4">
                  <CivicIllustration name={illustration} className="h-20" />
                </div>
                <h3 className="text-text-primary text-base font-bold sm:text-lg">
                  {t(`howItWorks.steps.${key}.title`)}
                </h3>
                <p className="text-text-secondary mt-1.5 text-sm leading-relaxed">
                  {t(`howItWorks.steps.${key}.desc`)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. DOCUMENTS AND FEE FINDER */}
      <section aria-labelledby="fee-finder-heading" className="bdris-container py-12 md:py-16">
        <div className="mb-6 max-w-2xl space-y-2">
          <h2 id="fee-finder-heading" className="heading-section text-text-primary">
            {t('feeSection.title')}
          </h2>
          <p className="text-text-secondary">{t('feeSection.subtitle')}</p>
        </div>
        <FeeDocumentFinder />
      </section>

      {/* 5. NOTICE BOARD */}
      <section
        aria-labelledby="notices-heading"
        className="border-border-subtle bg-surface border-t py-12 md:py-16"
      >
        <div className="bdris-container space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-1.5">
              <div className="flex items-center gap-2">
                <Bell className="text-brand-primary h-5 w-5" aria-hidden="true" />
                <StatusChip variant="demo" />
              </div>
              <h2 id="notices-heading" className="heading-section text-text-primary">
                {t('notices.title')}
              </h2>
              <p className="text-text-secondary">{t('notices.subtitle')}</p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/laws" prefetch={false}>
                <span>{t('notices.viewAll')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {NOTICES.map(({ key, iso }) => {
              const [y, m, d] = iso.split('-').map(Number);
              const dateObj = new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1);
              return (
                <Card key={key} accentTop className="flex flex-col justify-between">
                  <CardHeader>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="bg-brand-tint text-brand-dark [[data-contrast=high]_&]:text-brand-primary rounded px-2.5 py-0.5 text-xs font-bold">
                        {t(`notices.items.${key}.tag`)}
                      </span>
                      <time
                        dateTime={iso}
                        className="text-text-muted text-xs font-medium tabular-nums"
                      >
                        {formatDate(dateObj, locale)}
                      </time>
                    </div>
                    <CardTitle>{t(`notices.items.${key}.title`)}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-text-secondary text-sm leading-relaxed">
                      {t(`notices.items.${key}.desc`)}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. STATISTICS STRIP WITH COUNT-UP (SAMPLE DATA) */}
      <section
        aria-labelledby="stats-heading"
        className="border-border-subtle bg-brand-tint/60 border-y py-12"
      >
        <div className="bdris-container space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <StatusChip variant="demo" />
              </div>
              <h2 id="stats-heading" className="heading-section text-text-primary">
                {t('stats.title')}
              </h2>
              <p className="text-text-secondary text-sm sm:text-base">{t('stats.subtitle')}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <CountUpStat
              value={locale === 'bn' ? 21.4 : 214}
              suffix={t('stats.birthTotalSuffix')}
              label={t('stats.birthTotalLabel')}
              sublabel={t('stats.birthTotalSub')}
            />
            <CountUpStat
              value={locale === 'bn' ? 38.6 : 3.9}
              suffix={t('stats.deathTotalSuffix')}
              label={t('stats.deathTotalLabel')}
              sublabel={t('stats.deathTotalSub')}
            />
            <CountUpStat
              value={5528}
              suffix={t('stats.officesSuffix')}
              label={t('stats.officesLabel')}
              sublabel={t('stats.officesSub')}
            />
            <CountUpStat
              value={locale === 'bn' ? 14.2 : 1.4}
              suffix={t('stats.verificationsSuffix')}
              label={t('stats.verificationsLabel')}
              sublabel={t('stats.verificationsSub')}
            />
          </div>
        </div>
      </section>

      {/* 7. FAQ PREVIEW WITH HELP CONTACT */}
      <section aria-labelledby="faq-heading" className="bdris-container py-12 md:py-16">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="space-y-1.5">
              <h2 id="faq-heading" className="heading-section text-text-primary">
                {t('faq.title')}
              </h2>
              <p className="text-text-secondary">{t('faq.subtitle')}</p>
            </div>

            <Card>
              <CardContent className="p-6">
                <Accordion type="single" collapsible defaultValue="q1">
                  {(['1', '2', '3', '4'] as const).map((n) => (
                    <AccordionItem key={n} value={`q${n}`}>
                      <AccordionTrigger>{t(`faq.q${n}`)}</AccordionTrigger>
                      <AccordionContent>{t(`faq.a${n}`)}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </div>

          {/* Help & Helpline Contact Card */}
          <div className="lg:col-span-5">
            <Card accentTop className="bg-surface">
              <CardHeader>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="bg-brand-tint text-brand-primary flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)]">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <StatusChip variant="demo" />
                </div>
                <CardTitle>{t('faq.helpCardTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <p className="text-text-secondary text-sm leading-relaxed">
                  {t('faq.helpCardBody')}
                </p>

                <div className="border-brand-tint-border bg-brand-tint rounded-[var(--radius-md)] border p-4">
                  <p className="text-brand-dark [[data-contrast=high]_&]:text-brand-primary font-serif text-3xl font-bold tabular-nums">
                    {t('faq.helplineNumber')}
                  </p>
                  <p className="text-text-secondary mt-1 text-xs font-medium sm:text-sm">
                    {t('faq.helplineHours')}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button asChild size="sm">
                    <Link href="/help" prefetch={false}>
                      <span>{t('faq.helpCta')}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/laws" prefetch={false}>
                      {t('notices.viewAll')}
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
