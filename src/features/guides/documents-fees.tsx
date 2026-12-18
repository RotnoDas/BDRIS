'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FeeDocumentFinder } from '@/components/ui/fee-document-finder';
import { StatusChip } from '@/components/ui/status-chip';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export function DocumentsFeesView() {
  const t = useTranslations('guidesHub.feesPage');
  const tHomeFee = useTranslations('home.feeSection');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');

  const rows = [
    {
      id: 's1',
      scenario: t('s1Name'),
      docs: t('s1Docs'),
      domestic: tCommon('free'),
      abroad: tCommon('free'),
      auth: t('s1Auth'),
    },
    {
      id: 's2',
      scenario: t('s2Name'),
      docs: t('s2Docs'),
      domestic: t('fee25'),
      abroad: t('usd1'),
      auth: t('s2Auth'),
    },
    {
      id: 's3',
      scenario: t('s3Name'),
      docs: t('s3Docs'),
      domestic: t('fee50'),
      abroad: t('usd1'),
      auth: t('s3Auth'),
    },
    {
      id: 's4',
      scenario: t('s4Name'),
      docs: t('s4Docs'),
      domestic: t('fee100'),
      abroad: t('usd2'),
      auth: t('s4Auth'),
    },
    {
      id: 's5',
      scenario: t('s5Name'),
      docs: t('s5Docs'),
      domestic: t('fee50'),
      abroad: t('usd1'),
      auth: t('s5Auth'),
    },
    {
      id: 's6',
      scenario: t('s6Name'),
      docs: t('s6Docs'),
      domestic: t('fee50'),
      abroad: t('usd1'),
      auth: t('s6Auth'),
    },
  ];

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
                    <TableCell className="text-brand-dark font-bold tabular-nums [[data-contrast=high]_&]:text-white">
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
