'use client';

import * as React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FeeDocumentFinder } from '@/components/ui/fee-document-finder';
import { PageHeader } from '@/components/ui/page-header';
import { StatusChip } from '@/components/ui/status-chip';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Locale } from '@/i18n/config';
import { formatFeeBDT, formatNumber } from '@/lib/format';
import { FEE_SCHEDULE_SCENARIOS } from '@/lib/registration-rules';

export function DocumentsFeesView() {
  const locale = useLocale() as Locale;
  const t = useTranslations('guidesHub.feesPage');
  const tHomeFee = useTranslations('home.feeSection');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');

  const rows = FEE_SCHEDULE_SCENARIOS.map((s) => ({
    id: s.id,
    scenario: t(`${s.id}Name`),
    docs: t(`${s.id}Docs`),
    domestic: s.isVerifiedFree
      ? tCommon('free')
      : formatFeeBDT(s.domesticFeeBdt, locale, tCommon('free')),
    abroad: s.isVerifiedFree
      ? tCommon('free')
      : locale === 'bn'
        ? `${formatNumber(s.abroadFeeUsd, 'bn')} মার্কিন ডলার`
        : `US $${s.abroadFeeUsd}`,
    auth: t(`${s.id}Auth`),
  }));

  return (
    <div className="pb-16">
      <PageHeader
        breadcrumbs={[
          { label: tCommon('home'), href: '/' },
          { label: tNav('guides'), href: '/guides' },
          { label: t('pageTitle') },
        ]}
        title={t('pageTitle')}
        lead={t('pageLead')}
      />

      <div className="bdris-container mt-10 space-y-10">
        <section aria-labelledby="fees-interactive-heading" className="space-y-4">
          <h2 id="fees-interactive-heading" className="heading-section text-text-primary">
            {tHomeFee('title')}
          </h2>
          <FeeDocumentFinder />
        </section>

        <Card accentTop>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <CardTitle as="h2">{t('tableTitle')}</CardTitle>
            <StatusChip variant="demo" />
          </CardHeader>
          <CardContent className="p-0 sm:p-6 sm:pt-0">
            <Table caption={t('tableCaption')}>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('colScenario')}</TableHead>
                  <TableHead>{t('colDocs')}</TableHead>
                  <TableHead>{t('colDomestic')}</TableHead>
                  <TableHead>{t('colAbroad')}</TableHead>
                  <TableHead>{t('colAuthority')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="text-text-primary font-semibold">{r.scenario}</TableCell>
                    <TableCell className="text-text-secondary text-sm">{r.docs}</TableCell>
                    <TableCell className="text-brand-primary font-bold tabular-nums [html[data-contrast=high]_&]:text-white">
                      {r.domestic}
                    </TableCell>
                    <TableCell className="text-text-primary font-semibold tabular-nums">
                      {r.abroad}
                    </TableCell>
                    <TableCell className="text-text-secondary text-sm">{r.auth}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
