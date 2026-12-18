'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, BarChart3, BookOpenCheck, CircleHelp, FileSpreadsheet } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FeeDocumentFinder } from '@/components/ui/fee-document-finder';
import { StatusChip } from '@/components/ui/status-chip';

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
      <section className="nakshi-pattern border-border-subtle bg-surface border-b">
        <div className="bdris-container pt-4 pb-8">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: t('pageTitle') }]} />
          <div className="mt-2 max-w-3xl space-y-2">
            <StatusChip variant="demo" />
            <h1 className="heading-display text-brand-dark [[data-contrast=high]_&]:text-white">
              {t('pageTitle')}
            </h1>
            <p className="text-text-secondary max-w-[65ch] text-base">{t('pageLead')}</p>
          </div>
        </div>
      </section>

      <div className="bdris-container mt-10 space-y-12">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ href, icon: Icon, title, desc }) => (
            <Link key={href} href={href} className="group block h-full">
              <Card interactive accentTop className="flex h-full flex-col justify-between">
                <CardHeader className="space-y-3">
                  <div className="bg-brand-tint text-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] transition-colors">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <CardTitle as="h2" className="group-hover:text-brand-primary transition-colors">
                    {title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col justify-between gap-4">
                  <p className="text-text-secondary text-sm leading-relaxed">{desc}</p>
                  <span className="text-brand-primary inline-flex items-center gap-1.5 text-sm font-semibold">
                    <span>{t('openGuide')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <section aria-labelledby="guides-fee-finder-heading" className="space-y-4">
          <div className="max-w-2xl space-y-1">
            <h2 id="guides-fee-finder-heading" className="heading-section text-text-primary">
              {tHomeFee('title')}
            </h2>
            <p className="text-text-secondary text-sm sm:text-base">{tHomeFee('subtitle')}</p>
          </div>
          <FeeDocumentFinder />
        </section>
      </div>
    </div>
  );
}
