'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CivicIllustration, type CivicIllustrationName } from '@/components/ui/civic-illustration';
import { StatusChip } from '@/components/ui/status-chip';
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
      <section className="nakshi-pattern border-border-subtle bg-surface border-b">
        <div className="bdris-container pt-4 pb-8">
          <Breadcrumb
            items={[
              { label: tCommon('home'), href: '/' },
              { label: tNav('guides'), href: '/guides' },
              { label: t('pageTitle') },
            ]}
          />
          <div className="mt-2 max-w-3xl space-y-2">
            <StatusChip variant="demo" />
            <h1 className="heading-display text-brand-dark [[data-contrast=high]_&]:text-white">
              {t('pageTitle')}
            </h1>
            <p className="text-text-secondary max-w-[65ch] text-base">{t('pageLead')}</p>
          </div>
        </div>
      </section>

      <div className="bdris-container mt-10 space-y-10">
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ key, ill }, idx) => (
            <li
              key={key}
              className="border-border-subtle bg-surface flex flex-col rounded-[var(--radius-lg)] border p-5 shadow-[var(--shadow-xs)]"
            >
              <span className="border-brand-tint-border bg-brand-tint text-brand-dark [[data-contrast=high]_&]:text-brand-primary mb-4 inline-flex w-fit items-center rounded-full border px-3 py-1 text-xs font-bold tabular-nums">
                {tHome('stepPrefix')} {formatNumber(idx + 1, locale)}
              </span>
              <div className="bg-canvas mb-4 flex items-center justify-center rounded-[var(--radius-md)] p-4">
                <CivicIllustration name={ill} className="h-20" />
              </div>
              <h2 className="text-text-primary text-base font-bold sm:text-lg">
                {tHome(`steps.${key}.title`)}
              </h2>
              <p className="text-text-secondary mt-2 text-sm leading-relaxed">
                {tHome(`steps.${key}.desc`)}
              </p>
            </li>
          ))}
        </ol>

        <Card>
          <CardContent className="p-6">
            <Tabs defaultValue="domestic">
              <TabsList>
                <TabsTrigger value="domestic">{t('domesticTab')}</TabsTrigger>
                <TabsTrigger value="abroad">{t('abroadTab')}</TabsTrigger>
              </TabsList>
              <TabsContent value="domestic" className="pt-4">
                <p className="text-text-secondary text-base leading-relaxed">
                  {t('domesticSummary')}
                </p>
              </TabsContent>
              <TabsContent value="abroad" className="pt-4">
                <p className="text-text-secondary text-base leading-relaxed">
                  {t('abroadSummary')}
                </p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <Card accentTop>
          <CardHeader>
            <CardTitle as="h2">{t('officePacketTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <ul className="text-text-primary space-y-3 text-sm sm:text-base">
              {(['p1', 'p2', 'p3', 'p4'] as const).map((pk) => (
                <li key={pk} className="flex items-start gap-2.5">
                  <CheckCircle2 className="text-success mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t(pk)}</span>
                </li>
              ))}
            </ul>

            <div className="border-border-subtle flex flex-wrap gap-3 border-t pt-4">
              <Button asChild variant="primary">
                <Link href="/services/birth/apply">
                  <span>{t('startBirthBtn')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/services/death/apply">
                  <span>{t('startDeathBtn')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
